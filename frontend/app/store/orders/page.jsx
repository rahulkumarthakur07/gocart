'use client'
import { useEffect, useState } from "react"
import OrderPanel from "@/components/store/OrderPanel"
import StatusPill from "@/components/dashboard/StatusPill"
import Pills from "@/components/dashboard/Pills"
import Loading from "@/components/Loading"
import { api } from "@/lib/api"
import DateFilter from "@/components/dashboard/DateFilter"
import { paymentFilter, statusFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { Search } from "lucide-react"

const control = "h-[42px] rounded-[10px] border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none"

export default function StoreOrders() {
    const list = useList('/api/vendor/orders', { sort: 'created', dir: 'desc' })
    const { data, failed, query, choose, fresh } = list
    const [openId, setOpenId] = useState(null)
    const [detail, setDetail] = useState(null)
    const [mobileOpen, setMobileOpen] = useState(false)

    const selected = data?.items.find((order) => order.id === openId) || data?.items[0]
    const order = detail?.id === selected?.id ? detail : selected

    useEffect(() => {
        if (!selected) return setDetail(null)
        let live = true
        api(`/api/vendor/orders/${selected.id}`).then((row) => live && setDetail(row)).catch(() => live && setDetail(selected))
        return () => { live = false }
    }, [selected?.id])

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const counts = data.counts || {}
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
    const pills = [{ label: 'All', value: '', count: total }, ...statusFilter.options.map((option) => ({ ...option, count: counts[option.value] || 0 }))]

    return (
        <div className={`flex h-full min-h-0 flex-col ${fresh ? '' : 'opacity-60'}`}>
            <div className="mb-3.5 flex shrink-0 flex-wrap items-center gap-2.5">
                <Pills label="Status" value={query.status || ''} onChange={(status) => choose({ status })} options={pills} />
                <select aria-label={paymentFilter.label} value={query.payment || ''} onChange={(e) => choose({ payment: e.target.value })} className={control}>
                    <option value="">{paymentFilter.label}</option>
                    {paymentFilter.options.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
                </select>
                <DateFilter after={query.after || ''} before={query.before || ''} onChange={choose} />
                <label className="relative min-w-0 flex-1 sm:ml-auto sm:max-w-[300px]">
                    <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-500" />
                    <input defaultValue={query.q || ''} onBlur={(e) => choose({ q: e.target.value.trim() })} onKeyDown={(e) => e.key === 'Enter' && choose({ q: e.target.value.trim() })} placeholder="Name, phone or order number" aria-label="Name, phone or order number" className="h-[42px] w-full rounded-[10px] border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm text-slate-800 outline-none" />
                </label>
            </div>

            {!data.items.length ? (
                <div className="rounded-[14px] border border-slate-200 bg-white px-5 py-12 text-center text-slate-500">
                    <b className="block text-[17px] text-slate-800">{query.q || query.status || query.payment || query.after || query.before ? 'No orders match these filters' : 'No orders yet'}</b>
                    {(query.q || query.status || query.payment || query.after || query.before) && <button type="button" onClick={() => choose({ status: '', payment: '', after: '', before: '', q: '' })} className="mt-3 rounded-[10px] border border-slate-200 px-4 py-2 text-sm">Clear filters</button>}
                </div>
            ) : (
                <div className={`grid min-h-0 flex-1 items-stretch gap-4 md:grid-cols-[340px_minmax(0,1fr)] ${mobileOpen ? 'max-md:[&>.olist]:hidden' : 'max-md:[&>.odetail]:hidden'}`}>
                    <section className="olist flex min-h-0 flex-col overflow-hidden rounded-[14px] border border-slate-200 bg-white" aria-label="Order list">
                        <ul className="min-h-0 flex-1 overflow-y-auto">
                            {data.items.map((row) => (
                                <li key={row.id}>
                                    <button
                                        type="button"
                                        onClick={() => { setOpenId(row.id); setMobileOpen(true) }}
                                        aria-current={row.id === selected.id ? 'true' : undefined}
                                        className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-0.5 border-b border-slate-200 px-4 py-3 text-left hover:bg-slate-50 ${row.id === selected.id ? 'bg-green-50 shadow-[inset_3px_0_#00a63e]' : ''}`}
                                    >
                                        <b className="truncate text-slate-800">{row.user?.name || row.address?.name}</b>
                                        <b className="justify-self-end tabular-nums text-slate-800">{row.total != null ? formatMoney(row.total, row.currency) : ''}</b>
                                        <small className="tabular-nums text-slate-500">#{String(row.id).slice(-6)}, {new Date(row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small>
                                        <span className="justify-self-end"><StatusPill value={row.status} /></span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        {data.pageCount > 1 && (
                            <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-4 py-2 text-sm">
                                <button type="button" disabled={data.page <= 1} onClick={() => choose({ page: String(data.page - 1) })} className="rounded-[10px] border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button>
                                <span>{data.page} / {data.pageCount}</span>
                                <button type="button" disabled={data.page >= data.pageCount} onClick={() => choose({ page: String(data.page + 1) })} className="rounded-[10px] border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button>
                            </div>
                        )}
                    </section>
                    <div className="odetail min-h-0 overflow-y-auto">
                        {order && <OrderPanel key={order.id} order={order} onChange={setDetail} onBack={() => setMobileOpen(false)} />}
                    </div>
                </div>
            )}
        </div>
    )
}
