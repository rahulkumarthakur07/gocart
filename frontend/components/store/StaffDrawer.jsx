'use client'
import { useState } from "react"
import { toast } from "react-hot-toast"
import Drawer, { drawerField as field } from "@/components/dashboard/Drawer"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import { permissionNames, roleNames } from "@/lib/permissions"
import Required from "@/components/Required"

// Invites someone, or changes the access of the member passed in. A role ticks its usual
// permissions, which can then be changed one by one; it can also be left out.
const StaffDrawer = ({ member, permissions, roles, onClose, onSaved }) => {

    const [initial] = useState({ email: member?.email || '', role: member?.role || '', permissions: member?.permissions || [] })
    const [form, setForm] = useState(initial)
    const [saving, setSaving] = useState(false)

    const chosen = permissions.filter((name) => form.permissions.includes(name))
    const dirty = form.email !== initial.email || form.role !== initial.role || chosen.join() !== permissions.filter((name) => initial.permissions.includes(name)).join()

    const setRole = (role) => setForm({ ...form, role, permissions: role ? roles[role] : form.permissions })
    const togglePermission = (name) => setForm({
        ...form,
        permissions: form.permissions.includes(name) ? form.permissions.filter((item) => item !== name) : [...form.permissions, name],
    })

    const save = async () => {
        if (!chosen.length) return toast.error('Choose at least one permission')
        const access = { role: form.role, permissions: chosen }
        setSaving(true)
        const saved = member
            ? await notify(api(`/api/vendor/staff/${member.id}`, { method: 'PATCH', body: access }), 'Saving access...', 'Access saved')
            : await notify(api('/api/vendor/staff', { method: 'POST', body: { email: form.email, ...access } }), 'Inviting...', 'Invite created')
        setSaving(false)
        if (saved) onSaved(saved)
    }

    return (
        <Drawer
            title={member ? `Access for ${member.user?.name || member.email}` : 'Create staff'}
            onClose={onClose}
            onSubmit={save}
            submitLabel={member ? 'Save Access' : 'Send Invite'}
            saving={saving}
            dirty={dirty}
        >
            <p>Staff cannot see earnings, or change the subscription, offers, store settings or staff.</p>
            <div className="mt-5 space-y-5">
                <label className="block">Email{!member && <Required />}<input type="email" value={form.email} disabled={Boolean(member)} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="person@example.com" className={field} required /></label>
                <label className="block">Role (optional)
                    <select value={form.role} onChange={(e) => setRole(e.target.value)} className={field}>
                        <option value="">No preset</option>
                        {Object.keys(roles).map((role) => <option key={role} value={role}>{roleNames[role]}</option>)}
                    </select>
                </label>
                <fieldset>
                    <legend>Permissions</legend>
                    <div className="mt-2 space-y-2">
                        {permissions.map((name) => (
                            <label key={name} className="flex cursor-pointer items-center gap-2 text-slate-700">
                                <input type="checkbox" checked={form.permissions.includes(name)} onChange={() => togglePermission(name)} className="accent-green-600" />
                                {permissionNames[name]}
                            </label>
                        ))}
                    </div>
                </fieldset>
            </div>
        </Drawer>
    )
}

export default StaffDrawer
