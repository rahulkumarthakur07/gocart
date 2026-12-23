'use client'
import { useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import ProductForm from "@/components/store/ProductForm"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"

const columns = [
    { label: 'Product' },
    { label: 'Category', className: 'hidden md:table-cell' },
    { label: 'MRP', className: 'hidden md:table-cell' },
    { label: 'Price' },
    { label: 'Quantity' },
    { label: 'Stock' },
]
const editColumns = [{ label: 'Published' }, { label: 'Action' }]

export default function StoreManageProducts() {

    const [products, setProducts] = useState(null)
    const [editing, setEditing] = useState(null)

    useEffect(() => {
        api('/api/vendor/products').then(setProducts).catch((error) => { toast.error(error.message); setProducts([]) })
    }, [])

    const replace = (saved) => setProducts((current) => current.map((item) => item.id === saved.id ? saved : item))

    const togglePublished = async (product) => {
        const saved = await notify(
            api(`/api/vendor/products/${product.id}`, { method: 'PATCH', body: { published: !product.published } }),
            'Updating data...', product.published ? 'Hidden from your store' : 'Published',
        )
        if (saved) replace(saved)
    }

    const deleteProduct = async (product) => {
        if (!confirm(`Delete ${product.name}?`)) return
        const done = await notify(api(`/api/vendor/products/${product.id}`, { method: 'DELETE' }), 'Deleting product...', 'Product deleted')
        if (done) setProducts((current) => current.filter((item) => item.id !== product.id))
    }

    if (!products) return <Loading />

    const canEdit = can('products.write')

    if (editing) return (
        <ProductForm key={editing.id} product={editing} onCancel={() => setEditing(null)} onSaved={(saved) => { replace(saved); setEditing(null) }} />
    )

    return (
        <TableCard
            items={products}
            noun="products"
            columns={canEdit ? [...columns, ...editColumns] : columns}
            empty="No products found"
            action={canEdit && <Link href="/store/add-product" className="whitespace-nowrap rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Add Product</Link>}
            searchText={(product) => [product.name, product.category, product.description, product.sku].join(' ')}
            renderRow={(product) => (
                <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50/70">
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
                    {canEdit && <td className="px-4 py-3">
                        <Toggle checked={product.published} onChange={() => togglePublished(product)} label={`Publish ${product.name}`} />
                    </td>}
                    {canEdit && <td className="px-4 py-3">
                        <div className="flex gap-2">
                            <button onClick={() => setEditing(product)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">Edit</button>
                            <button onClick={() => deleteProduct(product)} className="px-2 py-1.5 text-xs font-medium text-red-500 hover:text-red-800">Delete</button>
                        </div>
                    </td>}
                </tr>
            )}
        />
    )
}
