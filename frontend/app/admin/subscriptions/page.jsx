'use client'
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { useList } from "@/lib/list"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Store', sort: 'name' },
    { label: 'Plan', sort: 'plan' },
    { label: 'Status' },
    { label: 'Products', sort: 'products', desc: true, className: 'hidden md:table-cell' },
    { label: 'Period ends', sort: 'ends', className: 'hidden lg:table-cell' },
    { label: 'Request', sort: 'request', desc: true },
]
const filters = (plans) => [
    { name: 'plan', label: 'Any plan', options: plans.map((plan) => ({ value: plan.id, label: plan.name })) },
    { name: 'status', label: 'Any status', options: [['active', 'Active'], ['trialing', 'Trialing'], ['past_due', 'Past due'], ['canceled', 'Canceled'], ['expired', 'Expired']].map(([value, label]) => ({ value, label })) },
    { name: 'request', label: 'Request or not', options: [{ value: 'yes', label: 'Has a request' }, { value: 'no', label: 'No request' }] },
]
const select = "rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600"

export default function AdminSubscriptions() {

    const currency = useDefaultCurrency()
    // Open plan requests come first.
    const list = useList('/api/admin/subscriptions', { sort: 'request', dir: 'desc' })
    const { data, failed } = list

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const update = (store, body, success) => notify(api(`/api/admin/subscriptions/${store.id}`, { method: 'PATCH', body }), 'Updating plan...', success)

    const changePlan = (store, planId) => {
        const plan = data.plans.find((item) => item.id === planId)
        if (confirm(`Move ${store.name} to ${plan.name}?`)) update(store, { planId }, `${store.name} is now on ${plan.name}`)
    }

    return (
        <div className="text-slate-500">
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                {data.plans.map((plan) => (
                    <div key={plan.id} className="rounded-xl bg-white border border-slate-100 p-5">
                        <p className="text-sm">{plan.name} ({plan.price ? `${formatMoney(plan.price, currency)} / month` : 'Free'})</p>
                        <b className="mt-2 block text-2xl font-semibold text-slate-800">{plan.stores} stores</b>
                    </div>
                ))}
            </div>
            <TableCard
                list={list}
                filters={filters(data.plans)}
                noun="stores"
                columns={columns}
                empty="No stores found"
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
