'use client'
import { useEffect, useState } from "react"
import { LinkIcon, PencilIcon, Trash2Icon } from "lucide-react"
import ProductImage from "@/components/ProductImage"
import CategoryDrawer from "@/components/store/CategoryDrawer"
import LinkDrawer from "@/components/store/LinkDrawer"
import ProductDrawer from "@/components/store/ProductDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { categoryFilter, stockFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { can, isStaff } from "@/lib/permissions"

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

// The store's products, or those of one category.
const ProductsTable = ({ category }) => {

    const list = useList(`/api/vendor/products${category ? `?category=${encodeURIComponent(category)}` : ''}`, { sort: 'created', dir: 'desc' })
    // The product in the sidebar: one of the list, 'new', or null.
    const [open, setOpen] = useState(null)
    const [addingCategory, setAddingCategory] = useState(false)
    // The product to make a tracked link for.
    const [linking, setLinking] = useState(null)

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
    const owner = !isStaff(getStoredUser())
    const shown = category ? columns.filter((column) => column.label !== 'Category') : columns

    return (
        <>
            <TableCard
                fill={!category}
                list={list}
                filters={[{ ...stockFilter, pills: 'All' }, ...(category ? [] : [categoryFilter(list.data?.categories)]), publishedFilter]}
                noun="products"
                columns={canEdit ? [...shown, ...editColumns] : shown}
                empty={category ? 'No products in this category yet' : 'No products found'}
                action={canEdit && (
                    <div className="flex flex-wrap gap-2">
                        {!category && <button onClick={() => setAddingCategory(true)} className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Add Category</button>}
                        <button data-tour="add-product" onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Add Product</button>
                    </div>
                )}
                renderRow={(product) => (
                    <tr key={product.id} onClick={canEdit ? () => setOpen(product) : undefined} className={`border-t border-slate-100 hover:bg-slate-50/70 ${canEdit ? 'cursor-pointer' : ''}`}>
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <ProductImage width={28} height={28} className='size-9 rounded-lg object-cover' src={product.images[0]} />
                                <span className="font-medium text-slate-800">{product.name}</span>
                            </div>
                        </td>
                        {!category && <td className="px-4 py-3 text-slate-600 hidden md:table-cell">{product.category}</td>}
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
                                {owner && <IconButton icon={LinkIcon} label={product.published ? `Create tracked link for ${product.name}` : 'Publish it first to create a tracked link'} disabled={!product.published} onClick={() => setLinking(product)} />}
                                <IconButton icon={Trash2Icon} label={`Delete ${product.name}`} danger onClick={() => deleteProduct(product)} />
                            </div>
                        </td>}
                    </tr>
                )}
            />
            {open && canEdit && <ProductDrawer product={open === 'new' ? null : open} category={category} onClose={() => setOpen(null)} onSaved={() => setOpen(null)} />}
            {linking && <LinkDrawer start={{ kind: 'PRODUCT', productId: linking.id }} onClose={() => setLinking(null)} />}
            {addingCategory && <CategoryDrawer onClose={() => setAddingCategory(false)} onSaved={() => setAddingCategory(false)} />}
        </>
    )
}

export default ProductsTable
