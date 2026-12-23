'use client'
import { useState } from "react"
import Drawer, { drawerField as field } from "@/components/dashboard/Drawer"
import Required from "@/components/Required"

// How many AI calls one store gets, whatever its plan. onSave gets { readLimit, writeLimit } and
// answers whether it worked.
const AiGrantDrawer = ({ store, grant, submitLabel, onSave, onClose }) => {
    const [initial] = useState({ readLimit: grant?.readLimit ?? 2000, writeLimit: grant?.writeLimit ?? 300 })
    const [form, setForm] = useState(initial)
    const [saving, setSaving] = useState(false)

    const save = async () => {
        setSaving(true)
        const saved = await onSave({ readLimit: Number(form.readLimit), writeLimit: Number(form.writeLimit) })
        setSaving(false)
        if (saved) onClose()
    }
    const number = (name, label, min, hint) => (
        <label className="block">{label}<Required />
            <input type="number" min={min} step={1} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} className={field} required />
            <span className="mt-1 block text-xs text-slate-400">{hint}</span>
        </label>
    )

    return (
        <Drawer title={`AI access for ${store.name}`} onClose={onClose} onSubmit={save} submitLabel={submitLabel} saving={saving} dirty={form.readLimit !== initial.readLimit || form.writeLimit !== initial.writeLimit}>
            <p>This store can use the AI assistant on any plan. If its plan includes more, the plan counts.</p>
            <div className="mt-5 space-y-5">
                {number('readLimit', 'Reads per month', 1, 'Looking something up')}
                {number('writeLimit', 'Writes per month', 0, 'Each change. 0 is read only')}
            </div>
        </Drawer>
    )
}

export default AiGrantDrawer
