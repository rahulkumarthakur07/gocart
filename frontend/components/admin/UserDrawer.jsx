'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import Drawer, { Fact } from "@/components/dashboard/Drawer"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { notify } from "@/lib/notify"

const of = (user) => ({ isPlus: user.isPlus, admin: user.role === 'ADMIN', suspended: Boolean(user.suspendedAt) })

// What one account may do. The role of a vendor follows from their store.
const UserDrawer = ({ user, onClose }) => {
    const start = of(user)
    const [form, setForm] = useState(start)
    const [saving, setSaving] = useState(false)
    const isMe = getStoredUser()?.id === user.id
    const changed = Object.fromEntries(Object.entries(form).filter(([key, value]) => value !== start[key]))
    const dirty = Object.keys(changed).length > 0

    const save = async () => {
        if (!dirty) return onClose()
        const questions = [
            changed.admin && `Give ${user.name} admin access? They can then change everything on the platform, and give access to others.`,
            changed.admin === false && `Take the admin access of ${user.name} away?`,
            changed.suspended && `Suspend ${user.name}? They are signed out and cannot sign in.${user.store ? ' Their store stays online. You can turn it off under Vendors.' : ''}`,
        ].filter(Boolean)
        if (!questions.every((question) => confirm(question))) return
        setSaving(true)
        const saved = await notify(api(`/api/admin/users/${user.id}`, { method: 'PATCH', body: changed }), 'Saving user...', 'User saved')
        setSaving(false)
        if (saved) onClose()
    }

    const row = (name, label, hint, disabled) => (
        <div className={`flex items-start justify-between gap-4 ${disabled ? 'opacity-50' : ''}`}>
            <div><p className="text-slate-800">{label}</p><p className="text-xs text-slate-400">{hint}</p></div>
            <Toggle checked={form[name]} onChange={() => !disabled && !saving && setForm({ ...form, [name]: !form[name] })} label={label} />
        </div>
    )

    return (
        <Drawer title={user.name} text={user.email} onClose={onClose} onSubmit={save} saving={saving} dirty={dirty}>
            <div className="flex items-center gap-4">
                <Avatar src={user.image} name={user.name} size={48} />
                <dl className="grid flex-1 grid-cols-2 gap-4">
                    <Fact label="Email">{user.emailVerified ? 'Verified' : 'Not verified'}</Fact>
                    <Fact label="Orders">{user.orders}</Fact>
                    {user.store && <Fact label="Owns">{user.store.name} ({user.store.isActive ? user.store.status : 'off'})</Fact>}
                    {user.staff && <Fact label="Works for">{user.staff.store.name}</Fact>}
                </dl>
            </div>
            <div className="mt-6 space-y-5 border-t border-slate-100 pt-5">
                {row('isPlus', 'Plus membership', 'Opens the coupons that are for members.')}
                {row('admin', 'Admin access', isMe ? 'You cannot take away your own access.' : !user.emailVerified && !start.admin ? 'They have to verify their email address first.' : 'Everything in this dashboard. Without it they are a customer, or a vendor if their store is approved.', isMe || (!start.admin && (!user.emailVerified || start.suspended)))}
                {row('suspended', 'Suspended', isMe ? 'You cannot suspend yourself.' : start.admin ? 'Take away the admin access first.' : 'They are signed out at once and cannot sign in. Nothing is deleted.', isMe || start.admin)}
            </div>
        </Drawer>
    )
}

export default UserDrawer
