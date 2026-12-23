'use client'
import { useEffect, useMemo, useState } from "react"
import { format } from "date-fns"
import toast from "react-hot-toast"
import { DeleteIcon, Search, TicketPercentIcon } from "lucide-react"
import { api } from "@/lib/api"
import DashboardPagination, { paginate } from "@/components/dashboard/DashboardPagination"
import StatusPill from "@/components/dashboard/StatusPill"

export default function AdminCoupons() {

    const [coupons, setCoupons] = useState([])
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    const [newCoupon, setNewCoupon] = useState({
        code: '',
        description: '',
        discount: '',
        forNewUser: false,
        forMember: false,
        isPublic: true,
        expiresAt: new Date()
    })

    const fetchCoupons = async () => {
        try {
            setCoupons(await api('/api/admin/coupons'))
        } catch (error) {
            toast.error(error.message)
        }
    }

    const handleAddCoupon = async (e) => {
        e.preventDefault()
        // Valid until the end of the chosen day
        const expiresAt = new Date(`${format(newCoupon.expiresAt, 'yyyy-MM-dd')}T23:59:59`).toISOString()
        const saved = await api('/api/admin/coupons', { method: 'POST', body: { ...newCoupon, expiresAt } })
        setCoupons((current) => [saved, ...current])
        setNewCoupon({ ...newCoupon, code: '', description: '', discount: '' })
    }

    const handleChange = (e) => {
        setNewCoupon({ ...newCoupon, [e.target.name]: e.target.value })
    }

    const deleteCoupon = async (code) => {
        await api(`/api/admin/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' })
        setCoupons((current) => current.filter((coupon) => coupon.code !== code))
    }

    useEffect(() => {
        fetchCoupons();
    }, [])

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase()
        if (!term) return coupons
        return coupons.filter((coupon) =>
            [coupon.code, coupon.description].some((value) => String(value || '').toLowerCase().includes(term))
        )
    }, [coupons, query])

    const paged = paginate(filtered, page, 8)

    return (
        <div className="text-slate-500">

            {/* Add Coupon */}
            <form onSubmit={(e) => toast.promise(handleAddCoupon(e), { loading: "Adding coupon...", success: "Coupon added", error: (error) => error.message })} className="rounded-xl border border-slate-100 p-5 text-sm">
                <h2 className="text-base font-medium text-slate-800">Add Coupons</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <input type="text" placeholder="Coupon Code" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-400"
                        name="code" value={newCoupon.code} onChange={handleChange} required
                    />
                    <input type="number" placeholder="Coupon Discount (%)" min={1} max={100} className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-400"
                        name="discount" value={newCoupon.discount} onChange={handleChange} required
                    />
                </div>
                <input type="text" placeholder="Coupon Description" className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-400"
                    name="description" value={newCoupon.description} onChange={handleChange} required
                />

                <label>
                    <p className="mt-3">Coupon Expiry Date</p>
                    <input type="date" placeholder="Coupon Expires At" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-400"
                        name="expiresAt" value={format(newCoupon.expiresAt, 'yyyy-MM-dd')} onChange={handleChange}
                    />
                </label>

                <div className="mt-5">
                    <div className="flex gap-2 mt-3">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                            <input type="checkbox" className="sr-only peer"
                                name="forNewUser" checked={newCoupon.forNewUser}
                                onChange={(e) => setNewCoupon({ ...newCoupon, forNewUser: e.target.checked })}
                            />
                            <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                            <span className="dot absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                        </label>
                        <p>For New User</p>
                    </div>
                    <div className="flex gap-2 mt-3">
                        <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                            <input type="checkbox" className="sr-only peer"
                                name="forMember" checked={newCoupon.forMember}
                                onChange={(e) => setNewCoupon({ ...newCoupon, forMember: e.target.checked })}
                            />
                            <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                            <span className="dot absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                        </label>
                        <p>For Member</p>
                    </div>
                </div>
                <button className="mt-4 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Add Coupon</button>
            </form>

            {/* List Coupons */}
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-medium text-slate-800">List Coupons</p>
                    <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-400">
                        <Search size={16} />
                        <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Search" className="bg-transparent text-slate-700 outline-none" />
                    </label>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50/80 text-slate-500">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium"><span className="inline-flex items-center gap-2"><TicketPercentIcon size={14} /> Code</span></th>
                                <th className="hidden px-4 py-3 text-left font-medium md:table-cell">Description</th>
                                <th className="px-4 py-3 text-left font-medium">Discount</th>
                                <th className="hidden px-4 py-3 text-left font-medium lg:table-cell">Expires At</th>
                                <th className="hidden px-4 py-3 text-left font-medium xl:table-cell">New User</th>
                                <th className="hidden px-4 py-3 text-left font-medium xl:table-cell">For Member</th>
                                <th className="px-4 py-3 text-left font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paged.items.map((coupon) => (
                                <tr key={coupon.code} className="border-t border-slate-100 hover:bg-slate-50/70">
                                    <td className="px-4 py-3 font-medium text-slate-800">{coupon.code}</td>
                                    <td className="hidden px-4 py-3 text-slate-700 md:table-cell">{coupon.description}</td>
                                    <td className="px-4 py-3">
                                        <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-600">{coupon.discount}%</span>
                                    </td>
                                    <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{format(coupon.expiresAt, 'yyyy-MM-dd')}</td>
                                    <td className="hidden px-4 py-3 xl:table-cell"><StatusPill value={coupon.forNewUser ? 'Yes' : 'No'} /></td>
                                    <td className="hidden px-4 py-3 xl:table-cell"><StatusPill value={coupon.forMember ? 'Yes' : 'No'} /></td>
                                    <td className="px-4 py-3">
                                        <DeleteIcon onClick={() => toast.promise(deleteCoupon(coupon.code), { loading: "Deleting coupon...", success: "Coupon deleted", error: (error) => error.message })} className="w-5 h-5 text-red-500 hover:text-red-800 cursor-pointer" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
            </div>
        </div>
    )
}
