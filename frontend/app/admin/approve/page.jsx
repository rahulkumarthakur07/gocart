'use client'
import Avatar from "@/components/Avatar"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import DashboardPagination, { paginate } from "@/components/dashboard/DashboardPagination"
import StatusPill from "@/components/dashboard/StatusPill"
import AdminTabs from "@/components/admin/AdminTabs"
import Loading from "@/components/Loading"
import { Search, ShieldCheckIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import toast from "react-hot-toast"

export default function AdminApprove() {

    const [stores, setStores] = useState([])
    const [loading, setLoading] = useState(true)
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)


    const fetchStores = async () => {
        try {
            setStores(await api('/api/admin/stores/pending'))
        } catch (error) {
            toast.error(error.message)
        }
        setLoading(false)
    }

    const handleApprove = async ({ storeId, status }) => {
        const saved = await notify(
            api(`/api/admin/stores/${storeId}/status`, { method: 'PATCH', body: { status } }),
            status === 'approved' ? 'approving' : 'rejecting', status === 'approved' ? 'Store approved' : 'Store rejected',
        )
        if (saved) setStores((current) => current.filter((store) => store.id !== storeId))
    }

    useEffect(() => {
            fetchStores()
    }, [])

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase()
        if (!term) return stores
        return stores.filter((store) =>
            [store.name, store.username, store.email, store.user?.name].some((value) => String(value || '').toLowerCase().includes(term))
        )
    }, [stores, query])

    const paged = paginate(filtered, page, 8)

    return !loading ? (
        <div className="text-slate-500">
            <AdminTabs group="Vendors" />
            {stores.length ? (
                <div className="overflow-hidden rounded-xl border border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                        <p className="text-sm text-slate-500">{filtered.length} applications</p>
                        <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-400">
                            <Search size={16} />
                            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Search" className="bg-transparent text-slate-700 outline-none" />
                        </label>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-slate-50/80 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium"><span className="inline-flex items-center gap-2"><ShieldCheckIcon size={14} /> Store</span></th>
                                    <th className="px-4 py-3 text-left font-medium">Status</th>
                                    <th className="px-4 py-3 text-left font-medium">Contact person</th>
                                    <th className="hidden px-4 py-3 text-left font-medium xl:table-cell">Email</th>
                                    <th className="hidden px-4 py-3 text-left font-medium lg:table-cell">Applied</th>
                                    <th className="px-4 py-3 text-left font-medium">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paged.items.map((store) => (
                                    <tr key={store.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar src={store.logo} name={store.name} className="rounded-md" />
                                                <div>
                                                    <p className="font-medium text-slate-800">{store.name}</p>
                                                    <p className="text-xs text-slate-400">@{store.username}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3"><StatusPill value={store.status} /></td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <Avatar src={store.user.image} name={store.user.name} size={24} />
                                                <span className="text-slate-700">{store.user.name}</span>
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-600 xl:table-cell">{store.email}</td>
                                        <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{new Date(store.createdAt).toLocaleDateString()}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <button onClick={() => handleApprove({ storeId: store.id, status: 'approved' })} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">
                                                    Approve
                                                </button>
                                                <button onClick={() => handleApprove({ storeId: store.id, status: 'rejected' })} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200">
                                                    Reject
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
                </div>
            ) : (
                <div className="flex items-center justify-center h-80">
                    <h1 className="text-3xl text-slate-400 font-medium">No Application Pending</h1>
                </div>
            )}
        </div>
    ) : <Loading />
}
