'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { PencilIcon, Trash2Icon } from "lucide-react"
import { toast } from "react-hot-toast"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import StaffDrawer from "@/components/store/StaffDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import { permissionNames, roleNames } from "@/lib/permissions"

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
    // The person in the sidebar: a member, 'new', or null.
    const [open, setOpen] = useState(null)

    useEffect(() => {
        api('/api/vendor/staff')
            .then(setData)
            .catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!data) return <Loading />

    const { members, maxStaff, permissions, roles } = data
    const full = members.length >= maxStaff
    const setMembers = (change) => setData((current) => ({ ...current, members: change(current.members) }))

    const onSaved = (saved) => {
        if (open === 'new') {
            setMembers((current) => [...current, saved])
            if (!saved.emailSent) toast('No email was sent. Share the invite link with them.', { duration: 6000 })
        } else {
            setMembers((current) => current.map((member) => member.id === saved.id ? saved : member))
        }
        setOpen(null)
    }

    const remove = async (member) => {
        if (!confirm(member.joinedAt ? `Remove ${member.user.name}? They lose access straight away.` : `Cancel the invite for ${member.email}?`)) return
        const done = await notify(api(`/api/vendor/staff/${member.id}`, { method: 'DELETE' }), 'Removing...', member.joinedAt ? 'Staff member removed' : 'Invite cancelled')
        if (done) setMembers((current) => current.filter((item) => item.id !== member.id))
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
            {full && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-5">
                    <p>Your plan includes {maxStaff} staff {maxStaff === 1 ? 'member' : 'members'}, counting open invites. Upgrade to invite more people.</p>
                    <Link href="/store/billing" className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">See plans</Link>
                </div>
            )}

            <p className="mb-4">
                {members.length} of {maxStaff} staff places used. Invited people sign in with their invited email address and accept at the invite link.{' '}
                <button onClick={copyLink} className="font-medium text-green-700 hover:underline">Copy invite link</button>
            </p>

            <TableCard
                items={members}
                noun="people"
                columns={columns}
                empty="No staff yet"
                action={<button disabled={full} onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400">Create staff</button>}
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
                        <td className="px-4 py-3 text-slate-800">{roleNames[member.role] || 'Custom'}</td>
                        <td className="hidden max-w-xs px-4 py-3 text-xs text-slate-600 lg:table-cell">{member.permissions.map((name) => permissionNames[name]).join(', ')}</td>
                        <td className="hidden px-4 py-3 md:table-cell"><StatusPill value={member.joinedAt ? 'Active' : 'Invited'} tone={member.joinedAt ? 'active' : 'pending'} /></td>
                        <td className="px-4 py-3">
                            <div className="flex">
                                <IconButton icon={PencilIcon} label={`Edit access of ${member.user?.name || member.email}`} onClick={() => setOpen(member)} />
                                <IconButton icon={Trash2Icon} label={member.joinedAt ? `Remove ${member.user.name}` : `Cancel the invite for ${member.email}`} danger onClick={() => remove(member)} />
                            </div>
                        </td>
                    </tr>
                )}
            />
            {open && <StaffDrawer member={open === 'new' ? null : open} permissions={permissions} roles={roles} onClose={() => setOpen(null)} onSaved={onSaved} />}
        </div>
    )
}
