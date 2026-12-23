'use client'
import { useState } from "react"
import Link from "@/components/Link"
import { CheckIcon } from "lucide-react"
import { drawerField } from "@/components/dashboard/Drawer"
import ProductImage from "@/components/ProductImage"
import { formatMoney } from "@/lib/money"
import { pickedProducts, searchProducts } from "@/lib/site"

// Picks products of the store, in the order they are clicked.
const ProductPicker = ({ label, store, value, max, onChange }) => {
    const [query, setQuery] = useState('')
    // Without those that were deleted or unpublished since.
    const ids = pickedProducts(store, value).map(({ id }) => id)
    const toggle = (id) => onChange(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id])

    if (!store.products.length) return <p>{label}: you have no published products yet. <Link href="/store/add-product" className="text-green-700 hover:underline">Add one</Link></p>

    return (
        <fieldset>
            <legend className="flex w-full justify-between gap-3">{label} <span className="text-slate-400">{ids.length} of {max}</span></legend>
            {store.products.length > 8 && <input type="search" aria-label="Search your products" placeholder="Search your products" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} className={drawerField} />}
            <div className="mt-2 max-h-80 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-1">
                {searchProducts(store.products, query).map((product) => {
                    const position = ids.indexOf(product.id) + 1
                    return (
                        <label key={product.id} className={`flex items-center gap-3 rounded-lg p-2 focus-within:ring-2 focus-within:ring-green-400 ${position ? 'bg-green-50' : 'hover:bg-slate-50'} ${!position && ids.length >= max ? 'opacity-50' : 'cursor-pointer'}`}>
                            <input type="checkbox" name="products" checked={position > 0} disabled={!position && ids.length >= max} onChange={() => toggle(product.id)} className="sr-only" />
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100"><ProductImage src={product.images[0]} width={40} height={40} className="max-h-8 w-auto" /></span>
                            <span className="min-w-0 flex-1"><span className="block truncate text-slate-800">{product.name}</span><span className="block text-xs text-slate-400">{formatMoney(product.price, product.currency)}</span></span>
                            {position > 0 && <CheckIcon size={16} className="shrink-0 text-green-600" />}
                        </label>
                    )
                })}
            </div>
        </fieldset>
    )
}

export default ProductPicker
