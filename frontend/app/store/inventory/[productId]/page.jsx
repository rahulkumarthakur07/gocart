'use client'
import { useState } from "react"
import Link from "@/components/Link"
import { useParams } from "next/navigation"
import { ArrowLeftIcon, BellIcon, PackageIcon, PencilIcon, PrinterIcon, ShoppingBagIcon, TriangleAlertIcon } from "lucide-react"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import InventoryDrawer from "@/components/store/InventoryDrawer"
import IconButton from "@/components/dashboard/IconButton"
import RowMenu from "@/components/dashboard/RowMenu"
import StatCards from "@/components/dashboard/StatCards"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { dateFilter, statusFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { useLoaded } from "@/lib/loaded"
import { formatMoney } from "@/lib/money"
import { can } from "@/lib/permissions"
import { printOrder } from "@/lib/print-order"
import { stockRows } from "@/components/store/StockFields"
import toast from "react-hot-toast"

const salesColumns = [
    { label: 'Date', sort: 'created', desc: true },
    { label: 'Order ID' },
    { label: 'Customer', sort: 'customer' },
    { label: 'Quantity', sort: 'quantity', desc: true },
    { label: 'Price', sort: 'price', desc: true },
    { label: 'Status', sort: 'status' },
    { label: 'Action' },
]
const stockColumns = [
    { label: 'Date', sort: 'created', desc: true },
    { label: 'Type' },
    { label: 'Change', sort: 'change' },
    { label: 'Stock after' },
    { label: 'Order ID' },
    { label: 'Action' },
]
const movementLabels = {
    ADJUSTMENT: 'Manual adjustment',
    SALE: 'Sale',
    CANCEL_RESTOCK: 'Cancelled order',
    RETURN_RESTOCK: 'Returned items',
}

const salesFilters = [statusFilter, dateFilter]
const stockFilters = [{ name: 'type', label: 'Any type', options: Object.entries(movementLabels).map(([value, label]) => ({ value, label })) }, dateFilter]

const formatDate = (value) => new Date(value).toLocaleString()

export default function StoreInventoryProduct() {

    const { productId } = useParams()
    const path = `/api/vendor/inventory/${productId}`
    const { data, failed } = useLoaded(`${path}?brief=1`)
    const seesOrders = can('orders.read')
    // Someone who may not see orders has only the stock history, without tabs.
    const [tab, setTab] = useState(seesOrders ? 'Sales history' : 'Stock history')
    const showsSales = tab === 'Sales history'
    // Only the open tab loads. The other keeps its search, filters and page.
    const sales = useList(showsSales && `${path}/sales`, { sort: 'created', dir: 'desc' }, { inAddress: false })
    const movements = useList(!showsSales && `${path}/movements`, { sort: 'created', dir: 'desc' }, { inAddress: false })

    const [editing, setEditing] = useState(false)

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!data) return <Loading />

    const { product, lowStockAlert, unitsSold } = data

    const canEdit = can('inventory.write')
    const adjustStock = canEdit && { label: 'Adjust stock', icon: PencilIcon, onClick: () => setEditing(true) }
    const print = async (orderId) => {
        try {
            const user = getStoredUser()
            printOrder(await api(`/api/vendor/orders/${orderId}`), (user?.store || user?.staff?.store)?.name)
        } catch (error) {
            toast.error(error.message)
        }
    }
    // The summary has prices, so it is for people who may see orders.
    const printSale = (orderId) => Boolean(orderId && seesOrders) && { label: 'Print order', icon: PrinterIcon, onClick: () => print(orderId) }

    return (
        <div className="flex flex-col gap-6 text-slate-500">
            <Link href="/store/inventory" className="flex w-fit items-center gap-2 text-sm text-slate-600 hover:text-slate-800">
                <ArrowLeftIcon size={16} /> Back to inventory
            </Link>

            {lowStockAlert && (
                <p className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-600">
                    <TriangleAlertIcon size={16} className="shrink-0" />
                    {product.quantity === 0 ? 'This product is out of stock.' : `Only ${product.quantity} left. Your low stock level is ${product.lowStockThreshold}.`}
                </p>
            )}

            <div className="flex flex-col gap-5 rounded-xl bg-white border border-slate-100 p-5 text-sm sm:flex-row">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                    <ProductImage width={112} height={112} className="h-28 w-28 rounded-lg object-contain" src={product.images[0]} alt={product.name} />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-medium text-slate-800">{product.name}</h2>
                        <StatusPill value={product.published ? 'Published' : 'Unpublished'} tone={product.published ? 'active' : 'inactive'} />
                        <StatusPill value={product.quantity === 0 ? 'Out of stock' : product.lowStock ? 'Low stock' : 'In stock'} />
                    </div>
                    <p className="mt-2 max-w-2xl whitespace-pre-line">{product.description}</p>
                    <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
                        {[
                            ['SKU', product.sku || '—'],
                            ['Category', product.category],
                            ['Price', formatMoney(product.price, product.currency)],
                            ['MRP', formatMoney(product.mrp, product.currency)],
                        ].map(([label, value]) => (
                            <div key={label}>
                                <dt className="text-xs text-slate-400">{label}</dt>
                                <dd className="mt-0.5 text-slate-800">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {product.variants.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-2">
                            {stockRows(product).map((row) => <li key={row.key} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{row.label}: <span className="font-medium text-slate-800">{row.was}</span></li>)}
                        </ul>
                    )}
                </div>
                {canEdit && <div className="shrink-0"><IconButton icon={PencilIcon} label="Adjust stock" onClick={() => setEditing(true)} /></div>}
            </div>

            <StatCards cards={[
                { title: 'Current Stock', value: product.quantity, icon: PackageIcon },
                { title: 'Low Stock Level', value: product.lowStockThreshold, icon: BellIcon },
                ...(seesOrders ? [{ title: 'Units Sold', value: unitsSold, icon: ShoppingBagIcon }] : []),
            ]} />

            <section>
                {seesOrders ? (
                    <div role="tablist" aria-label="History" className="mb-4 flex gap-2">
                        {['Sales history', 'Stock history'].map((name) => (
                            <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={`rounded-lg px-3 py-2 text-sm transition ${tab === name ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}>{name}</button>
                        ))}
                    </div>
                ) : <h2 className="mb-3 text-base font-medium text-slate-800">Stock history</h2>}
                {showsSales ? <TableCard
                    key="sales"
                    list={sales}
                    noun={sales.data?.total === 1 ? 'order' : 'orders'}
                    columns={salesColumns}
                    empty="No sales found"
                    filters={salesFilters}
                    renderRow={(sale) => (
                        <tr key={sale.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-4 py-3">{formatDate(sale.createdAt)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">{sale.orderId}</td>
                            <td className="px-4 py-3 font-medium text-slate-800">{sale.customer}</td>
                            <td className="px-4 py-3 text-slate-800">{sale.quantity}{sale.variant && <p className="text-xs text-slate-400">{sale.variant}</p>}</td>
                            <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(sale.price, sale.currency)}</td>
                            <td className="px-4 py-3"><StatusPill value={sale.status} /></td>
                            <td className="px-4 py-3"><RowMenu label={`Actions for order ${sale.orderId}`} items={[printSale(sale.orderId), adjustStock]} /></td>
                        </tr>
                    )}
                /> : <TableCard
                    key="stock"
                    list={movements}
                    noun={movements.data?.total === 1 ? 'change' : 'changes'}
                    columns={stockColumns}
                    empty="No stock changes recorded yet"
                    filters={stockFilters}
                    renderRow={(movement) => (
                        <tr key={movement.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-4 py-3">{formatDate(movement.createdAt)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-800">{movementLabels[movement.type]}{movement.variant && <p className="text-xs text-slate-400">{movement.variant}</p>}</td>
                            <td className={`px-4 py-3 font-medium ${movement.change > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>{movement.change > 0 ? `+${movement.change}` : movement.change}</td>
                            <td className="px-4 py-3 text-slate-800">{movement.quantityAfter}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">{movement.orderId || '—'}</td>
                            <td className="px-4 py-3"><RowMenu label="Actions for this change" items={[adjustStock, printSale(movement.orderId)]} /></td>
                        </tr>
                    )}
                />}
            </section>

            {editing && <InventoryDrawer product={product} onClose={() => setEditing(false)} onSaved={() => setEditing(false)} />}
        </div>
    )
}
