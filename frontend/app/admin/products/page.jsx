'use client'
import { EyeOffIcon } from "lucide-react"
import Link from "@/components/Link"
import ProductImage from "@/components/ProductImage"
import AdminTabs from "@/components/admin/AdminTabs"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { categoryFilter, stockFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Product', sort: 'name' },
    { label: 'Store', sort: 'store' },
    { label: 'Category', sort: 'category', className: 'hidden md:table-cell' },
    { label: 'Price', sort: 'price' },
    { label: 'Quantity', sort: 'quantity', className: 'hidden md:table-cell' },
    { label: 'Stock', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]
const statusFilter = { name: 'status', label: 'Any status', options: [{ value: 'live', label: 'Live' }, { value: 'offline', label: 'Store not live' }, { value: 'unpublished', label: 'Unpublished' }] }

const productStatus = (product) => {
    if (product.isLive) return 'Live'
    return product.published ? 'Store not live' : 'Unpublished'
}

export default function AdminProducts() {

    const list = useList('/api/admin/products', { sort: 'created', dir: 'desc' })

    const takeDown = (product) => {
        if (confirm(`Take ${product.name} down? Shoppers do not see it any more. ${product.store.name} can publish it again.`)) notify(api(`/api/admin/products/${product.id}/unpublish`, { method: 'POST' }), 'Taking down...', 'Product taken down')
    }

    return (
        <>
            <AdminTabs group="Products" />
            <TableCard
                list={list}
                noun="products"
                columns={columns}
                filters={[statusFilter, stockFilter, categoryFilter(list.data?.categories)]}
                empty="No products yet"
                renderRow={(product) => (
                    <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <ProductImage width={28} height={28} className="h-7 w-7 rounded-md object-cover" src={product.images[0]} />
                                {product.isLive
                                    ? <Link href={`/product/${product.id}`} className="font-medium text-slate-800 hover:text-green-700">{product.name}</Link>
                                    : <span className="font-medium text-slate-800">{product.name}</span>}
                            </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{product.store.name}</td>
                        <td className="hidden md:table-cell px-4 py-3 text-slate-600">{product.category}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(product.price, product.currency)}</td>
                        <td className="hidden md:table-cell px-4 py-3 text-slate-800">{product.quantity}</td>
                        <td className="hidden md:table-cell px-4 py-3"><StatusPill value={product.quantity === 0 ? 'Out of stock' : product.lowStock ? 'Low stock' : 'In stock'} /></td>
                        <td className="px-4 py-3"><StatusPill value={productStatus(product)} tone={product.isLive ? 'active' : 'inactive'} /></td>
                        <td className="px-4 py-3">{product.published && <IconButton icon={EyeOffIcon} label={`Take ${product.name} down`} onClick={() => takeDown(product)} />}</td>
                    </tr>
                )}
            />
        </>
    )
}
