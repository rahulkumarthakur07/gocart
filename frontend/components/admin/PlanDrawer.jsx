'use client'
import { useState } from "react"
import Required from "@/components/Required"
import Drawer, { drawerField } from "@/components/dashboard/Drawer"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

const extras = [
    ['inventoryAlerts', 'Low stock alerts'],
    ['salesReports', 'Sales reports'],
    ['advancedReports', 'Advanced reports'],
    ['priorityListing', 'Priority listing in the shop'],
    ['shareLinkStats', 'Clicks and people on tracked links'],
]
const blank = { name: '', description: '', price: '', maxProducts: '', maxActiveOffers: '', maxShareLinks: '', shareLinkStats: true, maxStaff: 1, integrationKeys: [], templateIds: [], isActive: true, isFeatured: false, mcpReadsPerMonth: 2000, mcpWritesPerMonth: 300, mcpCallsPerMinute: 30, mcpConnections: 2 }

const Check = ({ checked, onChange, note, children }) => (
    <label className="mt-2 flex items-center gap-2 text-slate-700">
        <input type="checkbox" checked={checked} onChange={onChange} className="accent-green-600" /> {children}
        {note && <span className="text-xs text-slate-400">({note})</span>}
    </label>
)

// Creates a plan, or edits one. plan is {} for a new one.
const PlanDrawer = ({ plan, currency, integrations, templates, onClose }) => {
    const [form, setForm] = useState(() => Object.fromEntries(
        [...Object.keys(blank), ...extras.map(([name]) => name)].map((name) => {
            const value = (plan.id ? plan : blank)[name]
            return [name, value === undefined ? (blank[name] ?? false) : value]
        }),
    ))
    const [dirty, setDirty] = useState(false)
    const [saving, setSaving] = useState(false)

    const set = (change) => {
        setForm((current) => ({ ...current, ...change }))
        setDirty(true)
    }
    const text = (name) => ({ name, value: form[name], onChange: (e) => set({ [name]: e.target.value }), className: drawerField })
    const flip = (name) => ({ checked: form[name], onChange: () => set({ [name]: !form[name] }) })
    const pick = (name, id) => ({
        checked: form[name].includes(id),
        onChange: () => set({ [name]: form[name].includes(id) ? form[name].filter((item) => item !== id) : [...form[name], id] }),
    })

    const save = async () => {
        setSaving(true)
        const saved = await notify(
            api(plan.id ? `/api/admin/plans/${plan.id}` : '/api/admin/plans', { method: plan.id ? 'PATCH' : 'POST', body: form }),
            'Saving plan...', plan.id ? 'Plan saved' : 'Plan created',
        )
        setSaving(false)
        if (saved) onClose()
    }

    return (
        <Drawer
            wide
            title={plan.id ? `Edit ${plan.name}` : 'Create plan'}
            text={plan.stores > 0 ? `Changes count at once for the ${plan.stores} ${plan.stores === 1 ? 'store' : 'stores'} on it.` : undefined}
            submitLabel={plan.id ? 'Save' : 'Create plan'}
            onClose={onClose}
            onSubmit={save}
            saving={saving}
            dirty={dirty}
        >
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <label>Name<Required /><input {...text('name')} maxLength={40} placeholder="Growth" required /></label>
                    <label>Price per month ({currency.symbol}){!plan.isStarter && <Required />}
                        <input {...text('price')} type="number" min={plan.isStarter ? 0 : 1 / 10 ** currency.decimalPlaces} step={1 / 10 ** currency.decimalPlaces} disabled={plan.isStarter} required />
                        {plan.isStarter && <span className="mt-1 block text-xs text-slate-400">Every store starts here, so it stays free.</span>}
                    </label>
                    <label className="sm:col-span-2">Description<Required /><input {...text('description')} maxLength={120} placeholder="For stores with a growing catalog." required /></label>
                </div>

                <fieldset>
                    <legend className="font-medium text-slate-800">Limits</legend>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                        <label>Products<input {...text('maxProducts')} type="number" min="0" placeholder="Unlimited" /></label>
                        <label>Active offers<input {...text('maxActiveOffers')} type="number" min="0" placeholder="Unlimited" /></label>
                        <label>Tracked links<input {...text('maxShareLinks')} type="number" min="0" placeholder="Unlimited" /></label>
                        <label>Staff members<Required /><input {...text('maxStaff')} type="number" min="0" max="1000" required /></label>
                    </div>
                    <p className="mt-2 text-xs text-slate-400">Leave products, offers or links empty for no limit. A store over a new limit keeps what it has, but cannot add more.</p>
                </fieldset>

                <div className="grid gap-6 sm:grid-cols-2">
                    <fieldset>
                        <legend className="font-medium text-slate-800">Features</legend>
                        {extras.map(([name, label]) => <Check key={name} {...flip(name)}>{label}</Check>)}
                    </fieldset>
                    <fieldset>
                        <legend className="font-medium text-slate-800">Integrations</legend>
                        {integrations.map((item) => <Check key={item.key} {...pick('integrationKeys', item.key)} note={!item.enabled && 'turned off'}>{item.name}</Check>)}
                    </fieldset>
                    {form.integrationKeys.includes('mcp') && (
                        <fieldset className="sm:col-span-2">
                            <legend className="font-medium text-slate-800">AI assistant</legend>
                            <p className="mt-2 text-xs text-slate-400">Stores can connect Claude, ChatGPT and other AI apps. The calls are for the whole store and start again on the 1st of each month. Leave reads or writes empty for no limit.</p>
                            <div className="mt-3 grid gap-4 sm:grid-cols-4">
                                <label>Reads per month<input {...text('mcpReadsPerMonth')} type="number" min="0" placeholder="Unlimited" /></label>
                                <label>Writes per month<input {...text('mcpWritesPerMonth')} type="number" min="0" placeholder="Unlimited" /></label>
                                <label>Calls per minute<input {...text('mcpCallsPerMinute')} type="number" min="1" required /></label>
                                <label>AI apps<input {...text('mcpConnections')} type="number" min="1" required /></label>
                            </div>
                        </fieldset>
                    )}
                    {templates.length > 0 && (
                        <fieldset>
                            <legend className="font-medium text-slate-800">Templates</legend>
                            {templates.map((item) => <Check key={item.id} {...pick('templateIds', item.id)} note={!item.isPublished && 'draft'}>{item.name}</Check>)}
                        </fieldset>
                    )}
                    <fieldset>
                        <legend className="font-medium text-slate-800">Pricing page</legend>
                        {!plan.isStarter && <Check {...flip('isActive')}>On offer</Check>}
                        <Check {...flip('isFeatured')}>Highlight this plan</Check>
                    </fieldset>
                </div>
            </div>
        </Drawer>
    )
}

export default PlanDrawer
