'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Store' },
    { label: 'Plan' },
    { label: 'Status' },
    { label: 'Products', className: 'hidden md:table-cell' },
    { label: 'Period ends', className: 'hidden lg:table-cell' },
    { label: 'Request' },
]
const select = "rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600"

export default function AdminSubscriptions() {

    const currency = useDefaultCurrency()
    const [data, setData] = useState(null)

    useEffect(() => {
        api('/api/admin/subscriptions').then(setData).catch((error) => { toast.error(error.message); setData({ plans: [], stores: [] }) })
    }, [])

    if (!data) return <Loading />

    const update = async (store, body, success) => {
        const saved = await notify(api(`/api/admin/subscriptions/${store.id}`, { method: 'PATCH', body }), 'Updating plan...', success)
        if (!saved) return
        const { lapsed, ...subscription } = saved
        setData((current) => ({
            ...current,
            stores: current.stores.map((item) => item.id === store.id ? { ...item, lapsed, subscription } : item),
        }))
    }

    const changePlan = (store, planId) => {
        const plan = data.plans.find((item) => item.id === planId)
        if (confirm(`Move ${store.name} to ${plan.name}?`)) update(store, { planId }, `${store.name} is now on ${plan.name}`)
    }

    return (
        <div className="text-slate-500">
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                {data.plans.map((plan) => (
                    <div key={plan.id} className="rounded-xl border border-slate-100 p-5">
                        <p className="text-sm">{plan.name} ({plan.price ? `${formatMoney(plan.price, currency)} / month` : 'Free'})</p>
                        <b className="mt-2 block text-2xl font-semibold text-slate-800">{data.stores.filter((store) => store.subscription?.planId === plan.id).length} stores</b>
                    </div>
                ))}
            </div>
            <TableCard
                items={[...data.stores].sort((a, b) => Boolean(b.subscription?.requestedPlan) - Boolean(a.subscription?.requestedPlan))}
                noun="stores"
                columns={columns}
                empty="No stores found"
                searchText={(store) => [store.name, store.username, store.subscription?.plan.name].join(' ')}
                renderRow={(store) => {
                    const { subscription } = store
                    return (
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
                            <td className="px-4 py-3">
                                <select value={subscription?.planId || ''} onChange={(e) => changePlan(store, e.target.value)} aria-label={`Plan of ${store.name}`} className={select}>
                                    {!subscription && <option value="">None</option>}
                                    {data.plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}
                                </select>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <StatusPill value={store.lapsed ? 'Expired' : subscription?.status || 'none'} />
                                    {subscription?.plan.price > 0 && (
                                        <select value={subscription.status} onChange={(e) => update(store, { status: e.target.value }, 'Status updated')} aria-label={`Status of ${store.name}`} className={select}>
                                            {['trialing', 'active', 'past_due', 'canceled'].map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}
                                        </select>
                                    )}
                                </div>
                            </td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{store.productCount} / {subscription?.plan.maxProducts ?? 'Unlimited'}</td>
                            <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">
                                {subscription?.currentPeriodEnd ? (
                                    <div className="flex items-center gap-3">
                                        {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                                        <button onClick={() => update(store, { action: 'renew' }, 'Renewed for 30 days')} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">Renew</button>
                                    </div>
                                ) : '—'}
                            </td>
                            <td className="px-4 py-3">
                                {subscription?.requestedPlan ? (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium text-slate-800">{subscription.requestedPlan.name}</span>
                                        <button onClick={() => update(store, { action: 'approve', expectedPlanId: subscription.requestedPlanId }, 'Upgrade approved')} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">Approve</button>
                                        <button onClick={() => update(store, { action: 'decline' }, 'Request declined')} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200">Decline</button>
                                    </div>
                                ) : '—'}
                            </td>
                        </tr>
                    )
                }}
            />
        </div>
    )
}
