'use client'
import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeftIcon, BellIcon, PackageIcon, ShoppingBagIcon, TriangleAlertIcon } from "lucide-react"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import StatCards from "@/components/dashboard/StatCards"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"

const salesColumns = [
    { label: 'Date' },
    { label: 'Order ID' },
    { label: 'Customer' },
    { label: 'Quantity' },
    { label: 'Price' },
    { label: 'Status' },
]
const stockColumns = [
    { label: 'Date' },
    { label: 'Type' },
    { label: 'Change' },
    { label: 'Stock after' },
    { label: 'Order ID' },
]
const movementLabels = {
    ADJUSTMENT: 'Manual adjustment',
    SALE: 'Sale',
    CANCEL_RESTOCK: 'Cancelled order',
}

const formatDate = (value) => new Date(value).toLocaleString()

export default function StoreInventoryProduct() {

    const { productId } = useParams()
    const [data, setData] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api(`/api/vendor/inventory/${productId}`).then(setData).catch((error) => setFailed(error.message))
    }, [productId])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!data) return <Loading />

    const { product, lowStockAlert, sales, movements } = data
    // sales is null for staff who may not see orders.
    const unitsSold = sales?.reduce((sum, sale) => sale.status === 'CANCELLED' ? sum : sum + sale.quantity, 0)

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

            <div className="flex flex-col gap-5 rounded-xl border border-slate-100 p-5 text-sm sm:flex-row">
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
                </div>
            </div>

            <StatCards cards={[
                { title: 'Current Stock', value: product.quantity, icon: PackageIcon },
                { title: 'Low Stock Level', value: product.lowStockThreshold, icon: BellIcon },
                ...(sales ? [{ title: 'Units Sold', value: unitsSold, icon: ShoppingBagIcon }] : []),
            ]} />

            {sales && <section>
                <h2 className="mb-3 text-base font-medium text-slate-800">Sales history</h2>
                <TableCard
                    items={sales}
                    noun={sales.length === 1 ? 'order' : 'orders'}
                    columns={salesColumns}
                    empty="No sales found"
                    searchText={(sale) => [sale.orderId, sale.customer, sale.status.replaceAll('_', ' ')].join(' ')}
                    renderRow={(sale) => (
                        <tr key={sale.orderId} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-4 py-3">{formatDate(sale.createdAt)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">{sale.orderId}</td>
                            <td className="px-4 py-3 font-medium text-slate-800">{sale.customer}</td>
                            <td className="px-4 py-3 text-slate-800">{sale.quantity}</td>
                            <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(sale.price, sale.currency)}</td>
                            <td className="px-4 py-3"><StatusPill value={sale.status} /></td>
                        </tr>
                    )}
                />
            </section>}

            <section>
                <h2 className="mb-3 text-base font-medium text-slate-800">Stock history</h2>
                <TableCard
                    items={movements}
                    noun={movements.length === 1 ? 'change' : 'changes'}
                    columns={stockColumns}
                    empty="No stock changes recorded yet"
                    searchText={(movement) => [movementLabels[movement.type], movement.orderId].join(' ')}
                    renderRow={(movement) => (
                        <tr key={movement.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-4 py-3">{formatDate(movement.createdAt)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-800">{movementLabels[movement.type]}</td>
                            <td className={`px-4 py-3 font-medium ${movement.change > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>{movement.change > 0 ? `+${movement.change}` : movement.change}</td>
                            <td className="px-4 py-3 text-slate-800">{movement.quantityAfter}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">{movement.orderId || '—'}</td>
                        </tr>
                    )}
                />
            </section>
        </div>
    )
}
