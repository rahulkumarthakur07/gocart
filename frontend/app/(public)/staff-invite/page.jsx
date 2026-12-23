'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { useNavigate } from "@/lib/navigation"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import { api } from "@/lib/api"
import { fetchCurrentUser } from "@/lib/auth-client"
import { notify } from "@/lib/notify"
import { permissionNames, roleNames } from "@/lib/permissions"

export default function StaffInvite() {

    const navigate = useNavigate()
    const [user, setUser] = useState(undefined)
    const [invites, setInvites] = useState([])
    const [failed, setFailed] = useState(false)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        const load = async () => {
            const current = await fetchCurrentUser()
            if (current) setInvites(await api('/api/staff-invites'))
            setUser(current)
        }
        load().catch(() => setFailed(true))
    }, [])

    const accept = async (invite) => {
        setSaving(true)
        const done = await notify(api(`/api/staff-invites/${invite.id}/accept`, { method: 'POST' }), 'Joining...', `You joined ${invite.store.name}`)
        if (done) {
            await fetchCurrentUser().catch(() => {})
            window.dispatchEvent(new Event('gocart-auth'))
            navigate('/store', { replace: true })
        }
        setSaving(false)
    }

    const decline = async (invite) => {
        if (!confirm(`Decline the invite from ${invite.store.name}?`)) return
        setSaving(true)
        const done = await notify(api(`/api/staff-invites/${invite.id}`, { method: 'DELETE' }), 'Declining...', 'Invite declined')
        if (done) setInvites((current) => current.filter((item) => item.id !== invite.id))
        setSaving(false)
    }

    if (failed) return (
        <div className="min-h-[70vh] mx-6 flex items-center justify-center text-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">Could not load your invites</h1>
        </div>
    )
    if (user === undefined) return <Loading />

    return (
        <div className="min-h-[70vh] mx-6">
            <div className="max-w-xl mx-auto my-20 text-sm text-slate-500">
                <h1 className="text-2xl font-semibold text-slate-800">Store team invites</h1>

                {!user ? (
                    <>
                        <p className="mt-3">Sign in or create an account with the email address that was invited.</p>
                        <div className="mt-6 flex gap-3">
                            <Link href="/login?next=/staff-invite" className="bg-slate-800 text-white px-8 py-2.5 rounded hover:bg-slate-900 active:scale-95 transition">Login</Link>
                            <Link href="/register?next=/staff-invite" className="bg-slate-100 text-slate-700 px-8 py-2.5 rounded hover:bg-slate-200 active:scale-95 transition">Create account</Link>
                        </div>
                    </>
                ) : !invites.length ? (
                    <p className="mt-3">There are no open invites for {user.email}. If you were invited with another address, sign in with that one.</p>
                ) : invites.map((invite) => (
                    <div key={invite.id} className="mt-6 rounded-xl border border-slate-200 p-6">
                        <div className="flex items-center gap-3">
                            <Avatar src={invite.store.logo} name={invite.store.name} size={44} />
                            <div>
                                <p className="text-base font-medium text-slate-800">{invite.store.name}</p>
                                {invite.role && <p>Role: {roleNames[invite.role]}</p>}
                            </div>
                        </div>
                        <p className="mt-4">You will be able to:</p>
                        <ul className="mt-2 list-disc pl-5 space-y-1">
                            {invite.permissions.map((name) => <li key={name}>{permissionNames[name]}</li>)}
                        </ul>
                        <div className="mt-6 flex items-center gap-5">
                            <button disabled={saving} onClick={() => accept(invite)} className="bg-slate-800 text-white px-8 py-2.5 rounded hover:bg-slate-900 active:scale-95 transition disabled:opacity-60">Accept</button>
                            <button disabled={saving} onClick={() => decline(invite)} className="text-red-500 hover:text-red-800 transition">Decline</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
