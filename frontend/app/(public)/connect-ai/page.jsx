'use client'
import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { PlugIcon } from "lucide-react"
import Avatar from "@/components/Avatar"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import AccessPicker from "@/components/integrations/AccessPicker"
import { limitText, readOnly } from "@/lib/ai-access"
import { api } from "@/lib/api"
import { fetchCurrentUser, loginPath } from "@/lib/auth-client"
import { useNavigate } from "@/lib/navigation"
import { notify } from "@/lib/notify"

const Message = ({ title, children }) => (
    <div className="mx-6 min-h-[70vh]">
        <div className="mx-auto my-20 max-w-xl text-sm text-slate-500">
            <h1 className="text-2xl font-semibold text-slate-800">{title}</h1>
            {children}
        </div>
    </div>
)

// Where an AI app such as Claude or ChatGPT sends the owner, to choose what it may do.
function ConnectAi() {

    const id = useSearchParams().get('request')
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [request, setRequest] = useState(null)
    const [scopes, setScopes] = useState([])
    const [failed, setFailed] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        const load = async () => {
            if (!id) return setFailed('Start from your AI app: add Yetiwize there and press Connect.')
            const current = await fetchCurrentUser()
            if (!current) return navigate(loginPath(), { replace: true })
            setUser(current)
            if (!current.store) return setFailed(current.staff ? `Only the owner of ${current.staff.store.name} can connect an AI app.` : 'This account has no store. Sign in with the account that owns the store.')
            const data = await api(`/api/vendor/mcp/requests/${encodeURIComponent(id)}`)
            setScopes(data.chosen?.filter((name) => data.salesReports || name !== 'reports.read') || readOnly(data.salesReports))
            setRequest(data)
        }
        load().catch((error) => setFailed(error.message))
    }, [id])

    const answer = async (allow) => {
        setSaving(true)
        const saved = await notify(
            api(`/api/vendor/mcp/requests/${encodeURIComponent(id)}`, { method: 'POST', body: allow ? { allow, scopes } : { allow } }),
            allow ? 'Connecting...' : 'Cancelling...', allow ? 'Connected. Going back to your app' : 'Nothing was connected',
        )
        if (saved) window.location.assign(saved.redirectTo)
        else setSaving(false)
    }

    if (failed) return (
        <Message title="Could not connect">
            <p className="mt-3">{failed}</p>
            {user && !user.store && <p className="mt-2">You are signed in as {user.email}.</p>}
        </Message>
    )
    if (!request) return <Loading />

    const { app, store, plan } = request
    const blocked = !request.allowed || request.full

    return (
        <div className="mx-6 min-h-[70vh]">
            <div className="mx-auto my-12 max-w-xl rounded-xl border border-slate-200 p-6 text-sm text-slate-500 sm:p-8">
                <div className="flex items-center gap-3">
                    <PlugIcon size={18} className="h-11 w-11 shrink-0 rounded-lg bg-green-50 p-3 text-green-600" />
                    <div className="min-w-0">
                        <h1 className="text-lg font-semibold text-slate-800">{app.name} wants to connect to your store</h1>
                        <p className="break-words">From {app.site}{app.onThisComputer && ', for an app on this computer'}</p>
                    </div>
                </div>
                <div className="mt-5 flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-3">
                    <Avatar src={store.logo} name={store.name} size={36} />
                    <div className="min-w-0">
                        <p className="font-medium text-slate-800">{store.name}</p>
                        <p className="break-all text-xs">Signed in as {user.email}</p>
                    </div>
                </div>

                {!request.allowed ? (
                    <p className="mt-6">Your {plan.name} plan does not include the AI assistant. <Link href="/store/billing" className="font-medium text-green-700 hover:underline">See plans</Link></p>
                ) : request.full ? (
                    <p className="mt-6">Your store has already connected {request.connections} AI {request.connections === 1 ? 'app' : 'apps'}, the most your plan includes. <Link href="/store/integrations/ai" className="font-medium text-green-700 hover:underline">Disconnect one</Link>, then load this page again.</p>
                ) : (
                    <>
                        <h2 className="mb-3 mt-6 text-base font-medium text-slate-800">Choose what it may do</h2>
                        <AccessPicker scopes={scopes} onChange={setScopes} salesReports={request.salesReports} />
                        <p className="mt-3 text-xs text-slate-400">{plan.name} plan: {limitText(request.reads)} look-ups and {limitText(request.writes)} changes a month. You can change this access or disconnect at any time, under Integrations.</p>
                        {app.onThisComputer && <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">Only continue if you have just started this from an app on this computer.</p>}
                    </>
                )}

                <div className="mt-6 flex flex-wrap justify-end gap-3">
                    <button type="button" disabled={saving} onClick={() => answer(false)} className="rounded-lg bg-slate-100 px-5 py-2.5 text-slate-700 hover:bg-slate-200 disabled:opacity-60">Cancel</button>
                    {!blocked && <button type="button" disabled={saving || !scopes.length} onClick={() => answer(true)} className="rounded-lg bg-black px-5 py-2.5 font-medium text-white hover:bg-slate-800 disabled:opacity-60">Allow</button>}
                </div>
            </div>
        </div>
    )
}

export default function ConnectAiPage() {
    return <Suspense fallback={<Loading />}><ConnectAi /></Suspense>
}
