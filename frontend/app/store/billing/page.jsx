'use client'
import { useEffect, useState } from "react"
import { CheckIcon } from "lucide-react"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import { api } from "@/lib/api"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { planFeatures } from "@/lib/plans"

const Usage = ({ label, used, cap }) => (
    <div>
        <div className="flex justify-between text-sm">
            <p>{label}</p>
            <p className="font-medium text-slate-800">{used} / {cap ?? 'Unlimited'}</p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${cap != null && used >= cap ? 'bg-amber-500' : 'bg-green-600'}`} style={{ width: cap == null ? '0%' : `${Math.min(100, used / cap * 100)}%` }} />
        </div>
    </div>
)

export default function StoreBilling() {

    const currency = useDefaultCurrency()
    const [billing, setBilling] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api('/api/vendor/billing').then(setBilling).catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!billing) return <Loading />

    const { plan, effectivePlan, usage, requestedPlan, lapsed } = billing
    const isUpgrade = (target) => lapsed ? target.price > 0 : target.price > plan.price

    const choosePlan = async (target) => {
        const upgrade = isUpgrade(target)
        if (!upgrade && !confirm(`Move to ${target.name} now? Lower limits apply straight away. Your existing products stay in your store.`)) return
        const saved = await notify(
            api('/api/vendor/billing/plan', { method: 'POST', body: { planId: target.id } }),
            'Updating plan...', upgrade ? 'Upgrade requested' : `You are now on ${target.name}`,
        )
        if (saved) setBilling(saved)
    }

    const cancelRequest = async () => {
        const saved = await notify(api('/api/vendor/billing/request', { method: 'DELETE' }), 'Cancelling request...', 'Request cancelled')
        if (saved) setBilling(saved)
    }

    return (
        <div className="text-sm text-slate-500">
            <div className="rounded-xl bg-white border border-slate-100 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p>Current plan</p>
                        <div className="mt-1 flex items-center gap-3">
                            <b className="text-2xl font-semibold text-slate-800">{plan.name}</b>
                            <StatusPill value={lapsed ? 'Expired' : billing.status} />
                        </div>
                    </div>
                    <div className="sm:text-right">
                        <p className="font-medium text-slate-800">{plan.price ? `${formatMoney(plan.price, currency)} / month` : 'Free'}</p>
                        {billing.currentPeriodEnd && <p className="mt-1">{lapsed ? 'Ended' : 'Current period ends'} {new Date(billing.currentPeriodEnd).toLocaleDateString()}</p>}
                    </div>
                </div>
                {lapsed && <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">Your {plan.name} period has ended, so {effectivePlan.name} limits apply. Request your plan again to renew it.</p>}
                {requestedPlan && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-green-50 px-3 py-2 text-green-700">
                        <p>You asked for {requestedPlan.name}. It starts once our team approves it.</p>
                        <button onClick={cancelRequest} className="font-medium hover:underline">Cancel request</button>
                    </div>
                )}
                <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                    <Usage label="Products" used={usage.products} cap={effectivePlan.maxProducts} />
                    <Usage label="Active offers" used={usage.activeOffers} cap={effectivePlan.maxActiveOffers} />
                    <Usage label="Tracked links" used={usage.shareLinks} cap={effectivePlan.maxShareLinks} />
                    <Usage label="Staff" used={usage.staff} cap={effectivePlan.maxStaff} />
                </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                {billing.plans.map((item) => {
                    const current = item.id === plan.id && !lapsed
                    const requested = requestedPlan?.id === item.id
                    return (
                        <div key={item.id} className={`flex flex-col rounded-xl bg-white border p-5 ${current ? 'border-green-600' : 'border-slate-100'}`}>
                            <h2 className="text-base font-medium text-slate-800">{item.name}</h2>
                            <p className="mt-1">{item.description}</p>
                            <p className="mt-3 text-2xl font-semibold text-slate-800">{item.price ? formatMoney(item.price, currency) : 'Free'}{item.price > 0 && <span className="text-sm font-normal text-slate-500"> / month</span>}</p>
                            <ul className="my-4 flex-1 space-y-2">
                                {planFeatures(item).map((feature) => (
                                    <li key={feature} className="flex items-center gap-2"><CheckIcon size={16} className="shrink-0 text-green-600" /> {feature}</li>
                                ))}
                            </ul>
                            <button disabled={current || requested} onClick={() => choosePlan(item)} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:bg-slate-100 disabled:text-slate-400">
                                {current ? 'Current plan' : requested ? 'Requested' : isUpgrade(item) ? `Request ${item.name}` : `Move to ${item.name}`}
                            </button>
                        </div>
                    )
                })}
            </div>
            <p className="mt-4 text-slate-400">Card payment is not available yet. Our team contacts you about payment before approving a paid plan.</p>
        </div>
    )
}
