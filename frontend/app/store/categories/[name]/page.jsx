'use client'
import { useState } from "react"
import { useParams } from "next/navigation"
import { ChevronLeftIcon, PencilIcon, Trash2Icon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import CategoryDrawer from "@/components/store/CategoryDrawer"
import ProductsTable from "@/components/store/ProductsTable"
import { deleteCategory, storeCategoryHref } from "@/lib/categories"
import { useLoaded } from "@/lib/loaded"
import { useNavigate } from "@/lib/navigation"
import { can } from "@/lib/permissions"

const softButton = "inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"

export default function StoreCategory() {

    const name = decodeURIComponent(useParams().name)
    const navigate = useNavigate()
    const { data, failed } = useLoaded('/api/vendor/categories')
    const [editing, setEditing] = useState(false)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const category = data.categories.find((item) => item.name === name)
    const canEdit = can('products.write')

    // The name is in the address.
    const onSaved = (saved) => {
        setEditing(false)
        if (saved.name !== name) navigate(storeCategoryHref(saved.name), { replace: true })
    }
    const remove = async () => {
        if (await deleteCategory(category)) navigate('/store/categories', { replace: true })
    }

    return (
        <div className="text-sm text-slate-500">
            <Link href="/store/categories" className="mb-4 inline-flex items-center gap-1 hover:text-slate-800"><ChevronLeftIcon size={16} /> All categories</Link>
            {category ? (
                <>
                    <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl bg-white border border-slate-100 p-5">
                        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                            <ProductImage src={category.image || category.productImage} width={64} height={64} className={category.image ? 'size-full object-cover' : 'size-full object-contain p-2'} />
                        </div>
                        <div className="min-w-0 flex-1 basis-40">
                            <h2 className="truncate text-lg font-medium text-slate-800">{category.name}</h2>
                            <p>{category.products} {category.products === 1 ? 'product' : 'products'}</p>
                        </div>
                        {canEdit && (
                            <div className="flex flex-wrap gap-2">
                                <button onClick={() => setEditing(true)} className={softButton}><PencilIcon size={16} /> Edit</button>
                                {category.products === 0 && <button onClick={remove} className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-red-500 hover:bg-red-50"><Trash2Icon size={16} /> Delete</button>}
                            </div>
                        )}
                    </div>
                    <ProductsTable category={name} />
                </>
            ) : <p className="py-20 text-center text-slate-400">This category is no longer in your store</p>}
            {editing && category && <CategoryDrawer category={category} onClose={() => setEditing(false)} onSaved={onSaved} />}
        </div>
    )
}
