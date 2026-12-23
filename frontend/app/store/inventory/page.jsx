'use client'
import { useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"

const columns = [
    { label: 'Product' },
    { label: 'SKU', className: 'hidden md:table-cell' },
    { label: 'Stock' },
    { label: 'Quantity' },
    { label: 'Low stock level' },
]
const field = "w-24 rounded-lg border border-slate-200 px-3 py-1.5 outline-none focus:border-green-400"

const InventoryRow = ({ product, onSaved }) => {
    const [quantity, setQuantity] = useState(product.quantity)
    const [threshold, setThreshold] = useState(product.lowStockThreshold)
    const canEdit = can('inventory.write')
    const changed = Number(quantity) !== product.quantity || Number(threshold) !== product.lowStockThreshold

    const save = async () => {
        if (quantity === '' || threshold === '') return toast.error('Enter a number')
        // Send the difference, so stock sold since this page loaded is not put back.
        const saved = await notify(
            api(`/api/vendor/inventory/${product.id}`, {
                method: 'PATCH',
                body: { adjust: Number(quantity) - product.quantity, lowStockThreshold: threshold },
            }),
            'Updating stock...', 'Stock updated',
        )
        if (saved) onSaved(saved)
    }

    return (
        <tr className="border-t border-slate-100 hover:bg-slate-50/70">
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                    <ProductImage width={28} height={28} className="h-7 w-7 rounded-md object-cover" src={product.images[0]} />
                    <Link href={`/store/inventory/${product.id}`} className="font-medium text-slate-800 hover:text-green-700">{product.name}</Link>
                </div>
            </td>
            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{product.sku || '—'}</td>
            <td className="px-4 py-3"><StatusPill value={product.quantity === 0 ? 'Out of stock' : product.lowStock ? 'Low stock' : 'In stock'} /></td>
            <td className="px-4 py-3"><input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} disabled={!canEdit} aria-label={`Quantity of ${product.name}`} className={field} /></td>
            <td className="px-4 py-3"><input type="number" min="0" value={threshold} onChange={(e) => setThreshold(e.target.value)} disabled={!canEdit} aria-label={`Low stock level of ${product.name}`} className={field} /></td>
            {canEdit && <td className="px-4 py-3">
                <button disabled={!changed} onClick={save} className="rounded-lg bg-black px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400">Save</button>
            </td>}
        </tr>
    )
}

export default function StoreInventory() {

    const [products, setProducts] = useState(null)

    useEffect(() => {
        api('/api/vendor/inventory')
            .then((items) => setProducts(items.sort((a, b) => a.quantity - b.quantity)))
            .catch((error) => { toast.error(error.message); setProducts([]) })
    }, [])

    if (!products) return <Loading />

    return (
        <TableCard
            items={products}
            noun="products"
            columns={can('inventory.write') ? [...columns, { label: 'Action' }] : columns}
            empty="No products found"
            searchText={(product) => [product.name, product.sku].join(' ')}
            renderRow={(product) => (
                <InventoryRow
                    key={`${product.id}-${product.updatedAt}`}
                    product={product}
                    onSaved={(saved) => setProducts((current) => current.map((item) => item.id === saved.id ? saved : item))}
                />
            )}
        />
    )
}
