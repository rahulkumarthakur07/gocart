'use client'
import { useState } from "react"
import { SquarePenIcon, Trash2Icon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import PlanDrawer from "@/components/admin/PlanDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { useLoaded } from "@/lib/loaded"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Plan', sort: (plan) => plan.name },
    { label: 'Price / month', sort: (plan) => plan.price },
    { label: 'Limits', className: 'hidden md:table-cell' },
    { label: 'Integrations', className: 'hidden xl:table-cell' },
    { label: 'Stores', sort: (plan) => plan.stores, desc: true, className: 'hidden sm:table-cell' },
    { label: 'On offer' },
    { label: 'Action' },
]
const filters = [{ label: 'On offer or hidden', options: [{ label: 'On offer', test: (plan) => plan.isActive }, { label: 'Hidden', test: (plan) => !plan.isActive }] }]
const upTo = (value) => value ?? 'Unlimited'

export default function AdminPlans() {

    const currency = useDefaultCurrency()
    const { data, failed } = useLoaded('/api/admin/plans')
    // The plan in the sidebar, {} for a new one, or null.
    const [open, setOpen] = useState(null)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const toggle = (plan) => {
        if (plan.isActive && !confirm(`Hide ${plan.name}? Stores cannot choose it any more. ${plan.stores ? 'Stores that are on it keep it.' : ''}`)) return
        notify(api(`/api/admin/plans/${plan.id}`, { method: 'PATCH', body: { isActive: !plan.isActive } }), 'Saving...', `${plan.name} is ${plan.isActive ? 'hidden' : 'on offer'}`)
    }
    const remove = (plan) => {
        if (confirm(`Delete ${plan.name}?`)) notify(api(`/api/admin/plans/${plan.id}`, { method: 'DELETE' }), 'Deleting plan...', 'Plan deleted')
    }

    return (
        <>
            <p className="mb-5 text-sm text-slate-500">Stores see these on the <Link href="/pricing" className="font-medium text-green-700 hover:underline">pricing page</Link> and in their billing, the cheapest first. To move a store to another plan, open <Link href="/admin/subscriptions" className="font-medium text-green-700 hover:underline">Subscriptions</Link>.</p>
            <TableCard
                items={data.plans}
                noun={data.plans.length === 1 ? 'plan' : 'plans'}
                columns={columns}
                filters={filters}
                empty="No plans yet"
                searchText={(plan) => `${plan.name} ${plan.description}`}
                action={<button onClick={() => setOpen({})} className="rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Create plan</button>}
                renderRow={(plan) => (
                    <tr key={plan.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <p className="flex flex-wrap items-center gap-2 font-medium text-slate-800">{plan.name}{plan.isFeatured && <StatusPill value="Highlighted" tone="on" />}</p>
                            <p className="mt-0.5 hidden max-w-xs text-xs text-slate-400 sm:block">{plan.description}</p>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">{plan.price ? formatMoney(plan.price, currency) : 'Free'}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                            <p>{upTo(plan.maxProducts)} {plan.maxProducts === 1 ? 'product' : 'products'}</p>
                            <p>{upTo(plan.maxActiveOffers)} active {plan.maxActiveOffers === 1 ? 'offer' : 'offers'}</p>
                            <p>{upTo(plan.maxShareLinks)} tracked {plan.maxShareLinks === 1 ? 'link' : 'links'}</p>
                            <p>{plan.maxStaff} staff</p>
                        </td>
                        <td className="hidden max-w-52 px-4 py-3 text-slate-600 xl:table-cell">{data.integrations.filter((item) => plan.integrationKeys.includes(item.key)).map((item) => item.name).join(', ') || 'Cash on delivery only'}</td>
                        <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{plan.stores}</td>
                        <td className="px-4 py-3">
                            {plan.isStarter ? <StatusPill value="Always on" tone="on" /> : <Toggle checked={plan.isActive} onChange={() => toggle(plan)} label={`Offer ${plan.name}`} />}
                        </td>
                        <td className="px-4 py-3">
                            <div className="flex">
                                <IconButton icon={SquarePenIcon} label={`Edit ${plan.name}`} onClick={() => setOpen(plan)} />
                                {!plan.isStarter && plan.stores === 0 && plan.requests === 0 && <IconButton icon={Trash2Icon} label={`Delete ${plan.name}`} danger onClick={() => remove(plan)} />}
                            </div>
                        </td>
                    </tr>
                )}
            />
            {open && currency && <PlanDrawer key={open.id || 'new'} plan={open} currency={currency} integrations={data.integrations} templates={data.templates} onClose={() => setOpen(null)} />}
        </>
    )
}
