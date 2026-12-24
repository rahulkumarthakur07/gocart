'use client'
import { useState } from "react"
import Link from "@/components/Link"
import { HistoryIcon, PencilIcon } from "lucide-react"
import ProductImage from "@/components/ProductImage"
import InventoryDrawer from "@/components/store/InventoryDrawer"
import QuickStock from "@/components/store/QuickStock"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { categoryFilter, stockFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { can } from "@/lib/permissions"

const columns = [
    { label: 'Product', sort: 'name' },
    { label: 'SKU', sort: 'sku', className: 'hidden md:table-cell' },
    { label: 'Stock' },
    { label: 'Quantity', sort: 'quantity' },
    { label: 'Low stock level', sort: 'lowStockThreshold', className: 'hidden md:table-cell' },
    { label: 'Action' },
]

export default function StoreInventory() {

    // What runs out first is on top.
    const list = useList('/api/vendor/inventory', { sort: 'quantity', dir: 'asc' })
    const [editing, setEditing] = useState(null)

    const canEdit = can('inventory.write')

    return (
        <>
            <TableCard
                fill
                list={list}
                filters={[{ ...stockFilter, pills: 'All' }, categoryFilter(list.data?.categories)]}
                noun="products"
                columns={columns}
                empty="No products found"
                renderRow={(product) => (
                    <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <ProductImage width={28} height={28} className="size-9 rounded-lg object-cover" src={product.images[0]} />
                                <div>
                                    <Link href={`/store/inventory/${product.id}`} className="font-medium text-slate-800 hover:text-green-700">{product.name}</Link>
                                    {product.variants.length > 0 && <p className="text-xs text-slate-400">{product.variants.length} {product.variants.length === 1 ? 'option' : 'options'}</p>}
                                </div>
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{product.sku || '—'}</td>
                        <td className="px-4 py-3"><StatusPill value={product.quantity === 0 ? 'Out of stock' : product.lowStock ? 'Low stock' : 'In stock'} /></td>
                        <td className="px-4 py-3 text-slate-800">
                            {canEdit && !product.variants.length ? <QuickStock key={product.quantity} product={product} /> : product.quantity}
                        </td>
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
            {editing && <InventoryDrawer product={editing} onClose={() => setEditing(null)} onSaved={() => setEditing(null)} />}
        </>
    )
}
