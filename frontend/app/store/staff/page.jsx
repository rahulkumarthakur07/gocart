'use client'
import { useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "react-hot-toast"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import { permissionNames, roleNames } from "@/lib/permissions"

const field = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"
const columns = [
    { label: 'Person' },
    { label: 'Role' },
    { label: 'Can', className: 'hidden lg:table-cell' },
    { label: 'Status', className: 'hidden md:table-cell' },
    { label: 'Action' },
]

export default function StoreStaff() {

    const [data, setData] = useState(null)
    const [failed, setFailed] = useState('')
    // editing: the member whose access is being changed, or null while inviting someone new.
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState(null)
    const [saving, setSaving] = useState(false)

    const blank = (roles) => ({ email: '', role: 'ORDERS', permissions: roles.ORDERS })

    useEffect(() => {
        api('/api/vendor/staff')
            .then((loaded) => { setData(loaded); setForm(blank(loaded.roles)) })
            .catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!data) return <Loading />

    const { members, maxStaff, permissions, roles } = data
    const full = members.length >= maxStaff
    const setMembers = (change) => setData((current) => ({ ...current, members: change(current.members) }))

    const reset = () => {
        setEditing(null)
        setForm(blank(roles))
    }

    const startEditing = (member) => {
        setEditing(member)
        setForm({ email: member.email, role: member.role, permissions: member.permissions })
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const togglePermission = (name) => setForm({
        ...form,
        permissions: form.permissions.includes(name) ? form.permissions.filter((item) => item !== name) : [...form.permissions, name],
    })

    const onSubmit = async (e) => {
        e.preventDefault()
        if (!form.permissions.length) return toast.error('Choose at least one permission')
        const { email, role, permissions } = form
        setSaving(true)
        const saved = editing
            ? await notify(api(`/api/vendor/staff/${editing.id}`, { method: 'PATCH', body: { role, permissions } }), 'Saving access...', 'Access saved')
            : await notify(api('/api/vendor/staff', { method: 'POST', body: { email, role, permissions } }), 'Inviting...', 'Invite created')
        setSaving(false)
        if (!saved) return
        if (editing) {
            setMembers((current) => current.map((member) => member.id === saved.id ? saved : member))
        } else {
            setMembers((current) => [...current, saved])
            if (!saved.emailSent) toast('No email was sent. Share the invite link with them.', { duration: 6000 })
        }
        reset()
    }

    const remove = async (member) => {
        if (!confirm(member.joinedAt ? `Remove ${member.user.name}? They lose access straight away.` : `Cancel the invite for ${member.email}?`)) return
        const done = await notify(api(`/api/vendor/staff/${member.id}`, { method: 'DELETE' }), 'Removing...', member.joinedAt ? 'Staff member removed' : 'Invite cancelled')
        if (!done) return
        setMembers((current) => current.filter((item) => item.id !== member.id))
        if (editing?.id === member.id) reset()
    }

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/staff-invite`)
            toast.success('Link copied')
        } catch {
            toast.error('Could not copy the link')
        }
    }

    return (
        <div className="text-sm text-slate-500">
            {!editing && full ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-5">
                    <p>Your plan includes {maxStaff} staff {maxStaff === 1 ? 'member' : 'members'}, counting open invites. Upgrade to invite more people.</p>
                    <Link href="/store/billing" className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">See plans</Link>
                </div>
            ) : (
                <form onSubmit={onSubmit} className="rounded-xl border border-slate-100 p-5">
                    <h2 className="text-base font-medium text-slate-800">{editing ? `Access for ${editing.user?.name || editing.email}` : 'Invite Staff'}</h2>
                    <p className="mt-1">Staff cannot see earnings, or change the subscription, offers, store settings or this page.</p>
                    <div className="mt-4 grid max-w-2xl gap-3 sm:grid-cols-2">
                        <label>Email<input type="email" value={form.email} disabled={Boolean(editing)} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="person@example.com" className={field} required /></label>
                        <label>Role
                            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value, permissions: roles[e.target.value] })} className={field}>
                                {Object.keys(roles).map((role) => <option key={role} value={role}>{roleNames[role]}</option>)}
                            </select>
                        </label>
                    </div>
                    <fieldset className="mt-4">
                        <legend>Permissions</legend>
                        <div className="mt-2 grid max-w-2xl gap-2 sm:grid-cols-2">
                            {permissions.map((name) => (
                                <label key={name} className="flex cursor-pointer items-center gap-2 text-slate-700">
                                    <input type="checkbox" checked={form.permissions.includes(name)} onChange={() => togglePermission(name)} className="accent-green-600" />
                                    {permissionNames[name]}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <div className="mt-5 flex gap-3">
                        <button disabled={saving} className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800 disabled:opacity-60">{editing ? 'Save Access' : 'Send Invite'}</button>
                        {editing && <button type="button" onClick={reset} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Cancel</button>}
                    </div>
                </form>
            )}

            <p className="my-6">
                {members.length} of {maxStaff} staff places used. Invited people sign in with their invited email address and accept at the invite link.{' '}
                <button onClick={copyLink} className="font-medium text-green-700 hover:underline">Copy invite link</button>
            </p>

            <TableCard
                items={members}
                noun="people"
                columns={columns}
                empty="No staff found"
                searchText={(member) => [member.user?.name, member.email, roleNames[member.role]].join(' ')}
                renderRow={(member) => (
                    <tr key={member.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={member.user?.image} name={member.user?.name || member.email} size={28} />
                                <div>
                                    <p className="font-medium text-slate-800">{member.user?.name || 'Not joined yet'}</p>
                                    <p className="break-all text-xs text-slate-400">{member.email}</p>
                                </div>
                            </div>
                        </td>
                        <td className="px-4 py-3 text-slate-800">{roleNames[member.role]}</td>
                        <td className="hidden max-w-xs px-4 py-3 text-xs text-slate-600 lg:table-cell">{member.permissions.map((name) => permissionNames[name]).join(', ')}</td>
                        <td className="hidden px-4 py-3 md:table-cell"><StatusPill value={member.joinedAt ? 'Active' : 'Invited'} tone={member.joinedAt ? 'active' : 'pending'} /></td>
                        <td className="px-4 py-3">
                            <div className="flex gap-2">
                                <button onClick={() => startEditing(member)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">Edit</button>
                                <button onClick={() => remove(member)} className="px-2 py-1.5 text-xs font-medium text-red-500 hover:text-red-800">Remove</button>
                            </div>
                        </td>
                    </tr>
                )}
            />
        </div>
    )
}
