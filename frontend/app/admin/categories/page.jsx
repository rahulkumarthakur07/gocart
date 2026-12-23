'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

const field = "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"
const columns = [{ label: 'Category' }, { label: 'Products' }, { label: 'Action' }]
const byName = (a, b) => a.name.localeCompare(b.name)

export default function AdminCategories() {

    const [categories, setCategories] = useState(null)
    const [name, setName] = useState('')
    // The category being renamed: { id, name }, or null.
    const [editing, setEditing] = useState(null)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        api('/api/admin/categories').then(setCategories).catch((error) => { toast.error(error.message); setCategories([]) })
    }, [])

    const addCategory = async (e) => {
        e.preventDefault()
        setSaving(true)
        const saved = await notify(api('/api/admin/categories', { method: 'POST', body: { name } }), 'Adding category...', 'Category added')
        setSaving(false)
        if (!saved) return
        setCategories((current) => [...current, saved])
        setName('')
    }

    const renameCategory = async (e) => {
        e.preventDefault()
        setSaving(true)
        const saved = await notify(api(`/api/admin/categories/${editing.id}`, { method: 'PATCH', body: { name: editing.name } }), 'Saving category...', 'Category saved')
        setSaving(false)
        if (!saved) return
        setCategories((current) => current.map((category) => category.id === saved.id ? saved : category))
        setEditing(null)
    }

    const deleteCategory = async (category) => {
        if (!confirm(`Delete ${category.name}?`)) return
        const done = await notify(api(`/api/admin/categories/${category.id}`, { method: 'DELETE' }), 'Deleting category...', 'Category deleted')
        if (done) setCategories((current) => current.filter((item) => item.id !== category.id))
    }

    if (!categories) return <Loading />

    return (
        <div className="text-sm text-slate-500">
            <form onSubmit={addCategory} className="mb-6 rounded-xl border border-slate-100 p-5">
                <h2 className="text-base font-medium text-slate-800">Add Category</h2>
                <p className="mt-1">Vendors pick one of these for each product. Shoppers see a category once it has a live product.</p>
                <div className="mt-4 flex max-w-xl gap-3">
                    <input aria-label="Category name" placeholder="Category name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={field} required />
                    <button disabled={saving} className="shrink-0 rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800 disabled:opacity-60">Add Category</button>
                </div>
            </form>

            <TableCard
                items={[...categories].sort(byName)}
                noun="categories"
                columns={columns}
                empty="No categories yet"
                searchText={(category) => category.name}
                renderRow={(category) => editing?.id === category.id ? (
                    <tr key={category.id} className="border-t border-slate-100">
                        <td colSpan={columns.length} className="px-4 py-2">
                            <form onSubmit={renameCategory} className="flex max-w-xl flex-wrap items-center gap-3 sm:flex-nowrap">
                                <input aria-label="New name" autoFocus maxLength={60} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={field} required />
                                <button disabled={saving} className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800 disabled:opacity-60">Save</button>
                                <button type="button" onClick={() => setEditing(null)} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Cancel</button>
                            </form>
                        </td>
                    </tr>
                ) : (
                    <tr key={category.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-800">{category.name}</td>
                        <td className="px-4 py-3 text-slate-600">{category.products}</td>
                        <td className="px-4 py-3">
                            <div className="flex gap-2">
                                <button onClick={() => setEditing({ id: category.id, name: category.name })} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">Rename</button>
                                {category.products === 0 && <button onClick={() => deleteCategory(category)} className="px-2 py-1.5 text-xs font-medium text-red-500 hover:text-red-800">Delete</button>}
                            </div>
                        </td>
                    </tr>
                )}
            />
        </div>
    )
}
