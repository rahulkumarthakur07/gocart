'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { HistoryIcon, PencilIcon } from "lucide-react"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import InventoryDrawer from "@/components/store/InventoryDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { can } from "@/lib/permissions"

const columns = [
    { label: 'Product' },
    { label: 'SKU', className: 'hidden md:table-cell' },
    { label: 'Stock' },
    { label: 'Quantity' },
    { label: 'Low stock level', className: 'hidden md:table-cell' },
    { label: 'Action' },
]
export default function StoreInventory() {

    const [products, setProducts] = useState(null)
    const [editing, setEditing] = useState(null)

    useEffect(() => {
        api('/api/vendor/inventory')
            .then((items) => setProducts(items.sort((a, b) => a.quantity - b.quantity)))
            .catch((error) => { toast.error(error.message); setProducts([]) })
    }, [])

    if (!products) return <Loading />

    const canEdit = can('inventory.write')

    const onSaved = (saved) => {
        setProducts((current) => current.map((item) => item.id === saved.id ? saved : item))
        setEditing(null)
    }

    return (
        <>
            <TableCard
                items={products}
                noun="products"
                columns={columns}
                empty="No products found"
                searchText={(product) => [product.name, product.sku].join(' ')}
                renderRow={(product) => (
                    <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <ProductImage width={28} height={28} className="h-7 w-7 rounded-md object-cover" src={product.images[0]} />
                                <div>
                                    <Link href={`/store/inventory/${product.id}`} className="font-medium text-slate-800 hover:text-green-700">{product.name}</Link>
                                    {product.variants.length > 0 && <p className="text-xs text-slate-400">{product.variants.length} {product.variants.length === 1 ? 'option' : 'options'}</p>}
                                </div>
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{product.sku || '—'}</td>
                        <td className="px-4 py-3"><StatusPill value={product.quantity === 0 ? 'Out of stock' : product.lowStock ? 'Low stock' : 'In stock'} /></td>
                        <td className="px-4 py-3 text-slate-800">{product.quantity}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{product.lowStockThreshold}</td>
                        <td className="px-4 py-3">
                            <div className="flex">
                                {canEdit && <IconButton icon={PencilIcon} label={`Edit stock of ${product.name}`} onClick={() => setEditing(product)} />}
                                <IconButton icon={HistoryIcon} label={`History of ${product.name}`} href={`/store/inventory/${product.id}`} />
                            </div>
                        </td>
                    </tr>
                )}
            />
            {editing && <InventoryDrawer product={editing} onClose={() => setEditing(null)} onSaved={onSaved} />}
        </>
    )
}
