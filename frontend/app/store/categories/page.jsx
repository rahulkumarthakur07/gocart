'use client'
import { useState } from "react"
import { PencilIcon, Search, Trash2Icon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import IconButton from "@/components/dashboard/IconButton"
import CategoryDrawer from "@/components/store/CategoryDrawer"
import { deleteCategory, storeCategoryHref } from "@/lib/categories"
import { useLoaded } from "@/lib/loaded"
import { can } from "@/lib/permissions"

export default function StoreCategories() {

    const { data, failed } = useLoaded('/api/vendor/categories')
    const [term, setTerm] = useState('')
    // The category in the sidebar: one of the list, 'new', or null.
    const [open, setOpen] = useState(null)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const { categories } = data
    const canEdit = can('products.write')
    const shown = categories.filter(({ name }) => name.toLowerCase().includes(term.trim().toLowerCase()))

    return (
        <div className="text-sm text-slate-500">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p>{categories.length} {categories.length === 1 ? 'category' : 'categories'}</p>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-slate-400">
                        <Search size={16} />
                        <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search categories" className="w-full bg-transparent text-slate-700 outline-none" />
                    </label>
                    {canEdit && <button onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">Add Category</button>}
                </div>
            </div>

            {shown.length ? (
                <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
                    {shown.map((category) => (
                        <li key={category.name} className="group overflow-hidden rounded-xl border border-slate-100 transition hover:border-slate-200 hover:shadow-sm">
                            <Link href={storeCategoryHref(category.name)} className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-50" tabIndex={-1} aria-hidden>
                                <ProductImage src={category.image || category.productImage} width={320} height={240} className={category.image ? 'size-full object-cover' : 'size-full object-contain p-6'} />
                            </Link>
                            <div className="flex items-center justify-between gap-1 py-3 pl-4 pr-2">
                                <Link href={storeCategoryHref(category.name)} className="min-w-0 flex-1">
                                    <span className="block truncate font-medium text-slate-800 group-hover:text-green-700">{category.name}</span>
                                    <span className="text-xs text-slate-400">{category.products} {category.products === 1 ? 'product' : 'products'}</span>
                                </Link>
                                {canEdit && (
                                    <div className="flex shrink-0">
                                        <IconButton icon={PencilIcon} label={`Edit ${category.name}`} onClick={() => setOpen(category)} />
                                        {category.products === 0 && <IconButton icon={Trash2Icon} label={`Delete ${category.name}`} danger onClick={() => deleteCategory(category)} />}
                                    </div>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            ) : <p className="rounded-xl border border-slate-100 py-16 text-center text-slate-400">{term.trim() ? 'No categories match your search' : 'No categories yet'}</p>}

            {open && <CategoryDrawer category={open === 'new' ? null : open} onClose={() => setOpen(null)} onSaved={() => setOpen(null)} />}
        </div>
    )
}
