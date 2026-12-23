'use client'
import { useEffect, useState } from "react"
import { PencilIcon, Trash2Icon } from "lucide-react"
import ProductImage from "@/components/ProductImage"
import ProductDrawer from "@/components/store/ProductDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { categoryFilter, stockFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"

const columns = [
    { label: 'Product', sort: 'name' },
    { label: 'Category', sort: 'category', className: 'hidden md:table-cell' },
    { label: 'MRP', sort: 'mrp', className: 'hidden md:table-cell' },
    { label: 'Price', sort: 'price' },
    { label: 'Quantity', sort: 'quantity' },
    { label: 'Stock' },
    { label: 'Added', className: 'hidden xl:table-cell', sort: 'created', desc: true },
]
const publishedFilter = { name: 'published', label: 'Published or not', options: [{ value: 'yes', label: 'Published' }, { value: 'no', label: 'Unpublished' }] }
const editColumns = [{ label: 'Published', className: 'hidden sm:table-cell' }, { label: 'Action' }]

export default function StoreManageProducts() {

    const list = useList('/api/vendor/products', { sort: 'created', dir: 'desc' })
    // The product in the sidebar: one of the list, 'new', or null.
    const [open, setOpen] = useState(null)

    useEffect(() => {
        // /store/add-product leads here.
        if (new URLSearchParams(window.location.search).has('add')) {
            setOpen('new')
            window.history.replaceState(null, '', window.location.pathname)
        }
    }, [])

    const togglePublished = async (product) => {
        await notify(
            api(`/api/vendor/products/${product.id}`, { method: 'PATCH', body: { published: !product.published } }),
            'Updating data...', product.published ? 'Hidden from your store' : 'Published',
        )
    }

    const deleteProduct = async (product) => {
        if (!confirm(`Delete ${product.name}?`)) return
        await notify(api(`/api/vendor/products/${product.id}`, { method: 'DELETE' }), 'Deleting product...', 'Product deleted')
    }

    const canEdit = can('products.write')

    return (
        <>
            <TableCard
                list={list}
                filters={[stockFilter, categoryFilter(list.data?.categories), publishedFilter]}
                noun="products"
                columns={canEdit ? [...columns, ...editColumns] : columns}
                empty="No products found"
                action={canEdit && <button onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Add Product</button>}
                renderRow={(product) => (
                    <tr key={product.id} onClick={canEdit ? () => setOpen(product) : undefined} className={`border-t border-slate-100 hover:bg-slate-50/70 ${canEdit ? 'cursor-pointer' : ''}`}>
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <ProductImage width={28} height={28} className='h-7 w-7 rounded-md object-cover' src={product.images[0]} />
                                <span className="font-medium text-slate-800">{product.name}</span>
                            </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 hidden md:table-cell">{product.category}</td>
                        <td className="px-4 py-3 hidden md:table-cell text-slate-600">{formatMoney(product.mrp, product.currency)}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(product.price, product.currency)}</td>
                        <td className="px-4 py-3 text-slate-800">{product.quantity}</td>
                        <td className="px-4 py-3">
                            <StatusPill value={product.quantity === 0 ? 'Out of stock' : product.lowStock ? 'Low stock' : 'In stock'} />
                        </td>
                        <td className="hidden whitespace-nowrap px-4 py-3 xl:table-cell">{new Date(product.createdAt).toLocaleDateString()}</td>
                        {canEdit && <td className="hidden px-4 py-3 sm:table-cell" onClick={(e) => e.stopPropagation()}>
                            <Toggle checked={product.published} onChange={() => togglePublished(product)} label={`Publish ${product.name}`} />
                        </td>}
                        {canEdit && <td className="px-4 py-3">
                            <div className="flex">
                                <IconButton icon={PencilIcon} label={`Edit ${product.name}`} onClick={() => setOpen(product)} />
                                <IconButton icon={Trash2Icon} label={`Delete ${product.name}`} danger onClick={() => deleteProduct(product)} />
                            </div>
                        </td>}
                    </tr>
                )}
            />
            {open && canEdit && <ProductDrawer product={open === 'new' ? null : open} onClose={() => setOpen(null)} onSaved={() => setOpen(null)} />}
        </>
    )
}
