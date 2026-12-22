'use client'
import { storesDummyData } from "@/assets/assets"
import DashboardPagination, { paginate } from "@/components/dashboard/DashboardPagination"
import StatusPill from "@/components/dashboard/StatusPill"
import Loading from "@/components/Loading"
import { Search, StoreIcon } from "lucide-react"
import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import toast from "react-hot-toast"

export default function AdminStores() {

    const [stores, setStores] = useState([])
    const [loading, setLoading] = useState(true)
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    const fetchStores = async () => {
        setStores(storesDummyData)
        setLoading(false)
    }

    const toggleIsActive = async (storeId) => {
        // Logic to toggle the status of a store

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
            {stores.length ? (
                <div className="overflow-hidden rounded-xl border border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                        <p className="text-sm text-slate-500">{filtered.length} stores</p>
                        <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-400">
                            <Search size={16} />
                            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Search" className="bg-transparent text-slate-700 outline-none" />
                        </label>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-slate-50/80 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium"><span className="inline-flex items-center gap-2"><StoreIcon size={14} /> Store</span></th>
                                    <th className="hidden px-4 py-3 text-left font-medium lg:table-cell">Username</th>
                                    <th className="px-4 py-3 text-left font-medium">Status</th>
                                    <th className="px-4 py-3 text-left font-medium">Contact person</th>
                                    <th className="hidden px-4 py-3 text-left font-medium xl:table-cell">Email</th>
                                    <th className="px-4 py-3 text-left font-medium">Active</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paged.items.map((store) => (
                                    <tr key={store.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <Image src={store.logo} alt="" width={32} height={32} className="h-8 w-8 rounded-md bg-slate-50 object-cover" />
                                                <div>
                                                    <p className="font-medium text-slate-800">{store.name}</p>
                                                    <p className="text-xs text-slate-400 lg:hidden">@{store.username}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">@{store.username}</td>
                                        <td className="px-4 py-3"><StatusPill value={store.status} /></td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <Image src={store.user.image} alt="" width={24} height={24} className="h-6 w-6 rounded-full object-cover" />
                                                <span className="text-slate-700">{store.user.name}</span>
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-600 xl:table-cell">{store.email}</td>
                                        <td className="px-4 py-3">
                                            <label className="relative inline-flex items-center cursor-pointer text-gray-900">
                                                <input type="checkbox" className="sr-only peer" onChange={() => toast.promise(toggleIsActive(store.id), { loading: "Updating data..." })} checked={store.isActive} />
                                                <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                                <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                                            </label>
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
                    <h1 className="text-3xl text-slate-400 font-medium">No stores Available</h1>
                </div>
            )
            }
        </div>
    ) : <Loading />
}
