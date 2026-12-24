'use client'
import { useState } from "react"
import { PencilIcon, Trash2Icon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import IconButton from "@/components/dashboard/IconButton"
import TableCard from "@/components/dashboard/TableCard"
import CategoryDrawer from "@/components/store/CategoryDrawer"
import { deleteCategory, storeCategoryHref } from "@/lib/categories"
import { useLoaded } from "@/lib/loaded"
import { useNavigate } from "@/lib/navigation"
import { can } from "@/lib/permissions"

const columns = [{ label: 'Category', sort: (category) => category.name }, { label: 'Products', sort: (category) => category.products, desc: true }]
const filters = [{ label: 'Used or not', options: [{ label: 'With products', test: (category) => category.products > 0 }, { label: 'Without products', test: (category) => !category.products }] }]

export default function StoreCategories() {

    const navigate = useNavigate()
    const { data, failed } = useLoaded('/api/vendor/categories')
    // The category in the sidebar: one of the list, 'new', or null.
    const [open, setOpen] = useState(null)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const canEdit = can('products.write')

    return (
        <>
            <TableCard
                items={data.categories}
                noun="categories"
                columns={canEdit ? [...columns, { label: 'Action' }] : columns}
                filters={filters}
                empty="No categories yet"
                searchText={(category) => category.name}
                action={canEdit && <button data-tour="add-category" onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Add Category</button>}
                renderRow={(category) => (
                    <tr key={category.name} onClick={() => navigate(storeCategoryHref(category.name))} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <Link href={storeCategoryHref(category.name)} onClick={(e) => e.stopPropagation()} className="flex w-fit items-center gap-3 font-medium text-slate-800 hover:text-green-700">
                                <ProductImage src={category.image || category.productImage} width={28} height={28} className="h-7 w-7 rounded-md object-cover" />
                                {category.name}
                            </Link>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{category.products}</td>
                        {canEdit && <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                            <div className="flex">
                                <IconButton icon={PencilIcon} label={`Edit ${category.name}`} onClick={() => setOpen(category)} />
                                {category.products === 0 && <IconButton icon={Trash2Icon} label={`Delete ${category.name}`} danger onClick={() => deleteCategory(category)} />}
                            </div>
                        </td>}
                    </tr>
                )}
            />
            {open && <CategoryDrawer category={open === 'new' ? null : open} onClose={() => setOpen(null)} onSaved={() => setOpen(null)} />}
        </>
    )
}
