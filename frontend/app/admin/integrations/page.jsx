'use client'
import { useState } from "react"
import { Mail, SquarePenIcon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import Drawer from "@/components/dashboard/Drawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import Toggle from "@/components/dashboard/Toggle"
import { integrationIcons } from "@/components/integrations/icons"
import { api } from "@/lib/api"
import { useLoaded } from "@/lib/loaded"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Integration', sort: (item) => item.name },
    { label: 'Plans', className: 'hidden md:table-cell' },
    { label: 'Used by', sort: (item) => item.stores, desc: true, className: 'hidden lg:table-cell' },
    { label: 'On' },
    { label: 'Action' },
]
const filters = [{ label: 'On or off', options: [{ label: 'On', test: (item) => item.enabled }, { label: 'Off', test: (item) => !item.enabled }] }]
const stores = (count) => `${count} ${count === 1 ? 'store' : 'stores'}`

export default function AdminIntegrations() {

    const { data, failed } = useLoaded('/api/admin/integrations')
    // The integration whose plans are being chosen: { key, name, planIds, dirty }, or null.
    const [editing, setEditing] = useState(null)
    const [saving, setSaving] = useState(false)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const planNames = (item) => data.plans.filter((plan) => item.planIds.includes(plan.id)).map((plan) => plan.name).join(', ')

    const toggle = (item) => {
        if (item.enabled && item.stores > 0 && !confirm(`Turn ${item.name} off? It stops working for ${stores(item.stores)} right away. Their settings are kept for when you turn it on again.`)) return
        notify(api(`/api/admin/integrations/${item.key}`, { method: 'PUT', body: { enabled: !item.enabled } }), 'Saving...', `${item.name} is ${item.enabled ? 'off' : 'on'}`)
    }

    const togglePlan = (id) => setEditing({ ...editing, dirty: true, planIds: editing.planIds.includes(id) ? editing.planIds.filter((item) => item !== id) : [...editing.planIds, id] })

    const savePlans = async () => {
        setSaving(true)
        const saved = await notify(api(`/api/admin/integrations/${editing.key}`, { method: 'PUT', body: { planIds: editing.planIds } }), 'Saving...', 'Plans saved')
        setSaving(false)
        if (saved) setEditing(null)
    }

    return (
        <>
            <AdminTabs group="Integrations" />
            <p className="mb-5 text-sm text-slate-500">Turn an integration off to hide it from stores and from the pricing page. The mail server of the marketplace itself is under <Link href="/admin/settings" className="font-medium text-green-700 hover:underline">Settings</Link>.</p>
            <TableCard
                items={data.integrations}
                noun="integrations"
                columns={columns}
                filters={filters}
                searchText={(item) => `${item.name} ${item.description}`}
                empty="No integrations"
                renderRow={(item) => {
                    const Icon = integrationIcons[item.key] || Mail
                    return (
                        <tr key={item.key} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                                <div className="flex items-start gap-3">
                                    <Icon size={18} className="h-10 w-10 shrink-0 rounded-lg bg-green-50 p-2.5 text-green-600" />
                                    <div>
                                        <p className="font-medium text-slate-800">{item.name}</p>
                                        <p className="mt-0.5 hidden max-w-md text-xs text-slate-400 sm:block">{item.description}</p>
                                        {!item.configurable && !item.always && <p className="mt-0.5 max-w-md text-xs text-amber-600">Not built yet. The switch only decides whether stores and shoppers see it mentioned.</p>}
                                    </div>
                                </div>
                            </td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{item.always ? 'Every plan' : planNames(item) || 'None'}</td>
                            <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{item.configurable ? stores(item.stores) : '—'}</td>
                            <td className="px-4 py-3">
                                {item.always ? <StatusPill value="Always on" tone="on" /> : <Toggle checked={item.enabled} onChange={() => toggle(item)} label={`${item.name} for all stores`} />}
                            </td>
                            <td className="px-4 py-3">
                                {!item.always && <IconButton icon={SquarePenIcon} label={`Choose plans for ${item.name}`} onClick={() => setEditing({ key: item.key, name: item.name, planIds: item.planIds })} />}
                            </td>
                        </tr>
                    )
                }}
            />

            {editing && (
                <Drawer title={editing.name} text="Plans that include it" onClose={() => setEditing(null)} onSubmit={savePlans} saving={saving} dirty={editing.dirty}>
                    {data.plans.map((plan) => (
                        <label key={plan.id} className="mb-3 flex items-center gap-2 text-slate-700">
                            <input type="checkbox" checked={editing.planIds.includes(plan.id)} onChange={() => togglePlan(plan.id)} className="accent-green-600" /> {plan.name}
                            {!plan.isActive && <span className="text-xs text-slate-400">(hidden)</span>}
                        </label>
                    ))}
                    <p className="mt-4 text-slate-400">A store on another plan can still ask for it. You answer under Store access.</p>
                </Drawer>
            )}
        </>
    )
}
