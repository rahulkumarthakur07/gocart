'use client'
import { useState } from "react"
import { CopyIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react"
import { toast } from "react-hot-toast"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import UsageBar from "@/components/dashboard/UsageBar"
import AiAccessDrawer from "@/components/integrations/AiAccessDrawer"
import { describeAccess } from "@/lib/ai-access"
import { chatgptPluginsUrl, claudeInstallUrl, isPublicHttps } from "@/lib/ai-connect"
import { api } from "@/lib/api"
import { useList } from "@/lib/list"
import { useLoaded } from "@/lib/loaded"
import { notify } from "@/lib/notify"

const guides = {
    Claude: ['Press Add to Claude. The name and address are already filled in.', 'Check the address, add it, then press Connect. There is no secret key or callback URL to type.', 'Yetiwize opens. Choose what Claude may do and press Allow.'],
    ChatGPT: ['Press Open ChatGPT. The address is copied for you.', 'On Plugins, press +, then Add custom MCP server. Paste the address and name it Yetiwize. Leave sign-in as OAuth if it asks. Do not type a secret, callback URL or redirect URL.', 'Yetiwize opens. Choose what ChatGPT may do and press Allow. Then type @ in a chat and pick Yetiwize.'],
    'Other apps': ['Paste the address in the app and press Connect. It signs in by itself: no secret key, callback URL or redirect URL.', 'If the app cannot sign in, create an access key below and give it the address, with the key as the header Authorization: Bearer <key>.'],
}

const callColumns = [
    { label: 'When', sort: 'created', desc: true },
    { label: 'App', className: 'hidden md:table-cell' },
    { label: 'What it did' },
    { label: 'Result' },
]
const callFilters = [
    { name: 'writes', label: 'Look-ups and changes', options: [{ value: 'yes', label: 'Changes' }, { value: 'no', label: 'Look-ups' }] },
    { name: 'ok', label: 'Any result', options: [{ value: 'yes', label: 'Done' }, { value: 'no', label: 'Refused' }] },
]
const toolText = (name) => name.replaceAll('_', ' ').replace(/^./, (letter) => letter.toUpperCase())
const when = (date) => new Date(date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

const copy = async (text) => {
    try {
        await navigator.clipboard.writeText(text)
        toast.success('Copied')
    } catch {
        toast.error('Could not copy')
    }
}

const Copyable = ({ value, label }) => (
    <div className="mt-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
        <code className="min-w-0 flex-1 break-all text-slate-800">{value}</code>
        <IconButton icon={CopyIcon} label={label} onClick={() => copy(value)} />
    </div>
)

export default function StoreAi() {

    const { data, failed } = useLoaded('/api/vendor/mcp')
    const calls = useList('/api/vendor/mcp/calls', { sort: 'created', dir: 'desc' })
    const [guide, setGuide] = useState('ChatGPT')
    // The connection in the sidebar, 'new' for a key, or null.
    const [open, setOpen] = useState(null)
    const [created, setCreated] = useState(null)

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!data) return <Loading />

    const { connected, usage, plan } = data
    if (!data.allowed && !connected.length) return (
        <div className="rounded-xl bg-white border border-slate-100 p-5 text-sm text-slate-500">
            <p>Your {plan.name} plan does not include the AI assistant.</p>
            <div className="mt-4 flex gap-3">
                <Link href="/store/billing" className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800">See plans</Link>
                <Link href="/store/integrations" className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Back to integrations</Link>
            </div>
        </div>
    )

    const full = connected.length >= data.connections
    const nearly = [['look-ups', usage.reads, data.reads], ['changes', usage.writes, data.writes]].filter(([, used, cap]) => cap && used >= cap * 0.8)
    const resetDay = new Date(usage.resetAt).toLocaleDateString([], { day: 'numeric', month: 'long', timeZone: 'UTC' })
    const publicAddress = isPublicHttps(data.url)

    const openChatGpt = async () => {
        await copy(data.url)
        window.open(chatgptPluginsUrl, '_blank', 'noopener,noreferrer')
    }

    const disconnect = (connection) => confirm(`Disconnect ${connection.name}? It loses access straight away.`)
        && notify(api(`/api/vendor/mcp/connections/${connection.id}`, { method: 'DELETE' }), 'Disconnecting...', `${connection.name} is disconnected`)

    return (
        <div className="space-y-6 text-sm text-slate-500">
            {!data.enabled && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-600">AI connections are turned off on Yetiwize at the moment. Your connections work again once they are back on.</p>}
            {!data.allowed && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-600">Your {plan.name} plan does not include the AI assistant, so your apps are paused. <Link href="/store/billing" className="font-medium hover:underline">See plans</Link></p>}

            {data.allowed && (
                <div className="rounded-xl bg-white border border-slate-100 p-5">
                    <div className="grid gap-6 sm:grid-cols-2">
                        <UsageBar label="Look-ups this month" used={usage.reads} cap={data.reads} />
                        <UsageBar label="Changes this month" used={usage.writes} cap={data.writes} />
                    </div>
                    <p className="mt-4 text-xs text-slate-400">{plan.name} plan. All your AI apps share this, and it starts again on {resetDay} (UTC). What you do in the dashboard does not count.</p>
                    {nearly.map(([label, used, cap]) => (
                        <p key={label} className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">
                            {used >= cap ? `All ${label} of this month are used.` : `Most ${label} of this month are used.`} <Link href="/store/billing" className="font-medium hover:underline">See plans</Link>
                        </p>
                    ))}
                </div>
            )}

            {data.allowed && (
                <div className="rounded-xl bg-white border border-slate-100 p-5">
                    <h2 className="text-base font-medium text-slate-800">Connect an AI app</h2>
                    <Copyable value={data.url} label="Copy the address" />
                    {!publicAddress && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">Claude and ChatGPT on the web need a public https address. This one works with apps on this computer. Once the store is live, the address is https://api.yetiwize.com/mcp.</p>}
                    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="AI app">
                        {Object.keys(guides).map((name) => (
                            <button key={name} type="button" aria-pressed={guide === name} onClick={() => setGuide(name)} className={`rounded-lg px-3 py-2 transition ${guide === name ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}>{name}</button>
                        ))}
                    </div>
                    {guide === 'ChatGPT' && (
                        <button type="button" disabled={full} onClick={openChatGpt} className="mt-4 rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:bg-slate-200 disabled:text-slate-400">Open ChatGPT</button>
                    )}
                    {guide === 'Claude' && (
                        <a href={claudeInstallUrl(data.url)} target="_blank" rel="noopener noreferrer" aria-disabled={full} className={`mt-4 inline-flex rounded-lg px-4 py-2 font-medium text-white ${full ? 'pointer-events-none bg-slate-200 text-slate-400' : 'bg-green-700 hover:bg-green-800'}`}>Add to Claude</a>
                    )}
                    {guide !== 'Other apps' && <p className="mt-3 text-xs text-slate-400">You only paste the address. Yetiwize handles the sign-in. There is no client secret, callback URL or redirect URL to copy.</p>}
                    {guide === 'ChatGPT' && <p className="mt-2 text-xs text-slate-400">Needs ChatGPT Business or Enterprise, on the web. A workspace admin may have to add it first.</p>}
                    <ol className="mt-3 list-decimal space-y-1 pl-5">{guides[guide].map((step) => <li key={step}>{step}</li>)}</ol>
                    {guide === 'Other apps' && <button type="button" disabled={full} onClick={() => setOpen('new')} className="mt-4 rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:bg-slate-200 disabled:text-slate-400">Create access key</button>}
                    {full && <p className="mt-3 text-amber-600">{connected.length} of {data.connections} AI apps are connected. Disconnect one to connect another.</p>}
                    {created && (
                        <div className="mt-4 rounded-lg border border-green-200 bg-green-50/50 p-4">
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-slate-800">Copy the key for {created.name} now. It is not shown again.</p>
                                <IconButton icon={XIcon} label="Hide the key" onClick={() => setCreated(null)} />
                            </div>
                            <Copyable value={created.key} label="Copy the key" />
                        </div>
                    )}
                </div>
            )}

            <div className="rounded-xl bg-white border border-slate-100 p-5">
                <h2 className="text-base font-medium text-slate-800">Connected apps</h2>
                {!connected.length && <p className="mt-3">Nothing is connected yet.</p>}
                {connected.map((connection) => (
                    <div key={connection.id} className="mt-4 flex items-start justify-between gap-4 border-t border-slate-100 pt-4">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="font-medium text-slate-800">{connection.name}</p>
                                {connection.paused && <StatusPill value="Paused" tone="pending" />}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-400">{connection.site || 'Access key'}, {connection.lastUsedAt ? `last used ${when(connection.lastUsedAt)}` : 'not used yet'}</p>
                            <p className="mt-1">{describeAccess(connection.scopes)}</p>
                        </div>
                        <div className="flex shrink-0">
                            <IconButton icon={PencilIcon} label={`Edit access of ${connection.name}`} onClick={() => setOpen(connection)} />
                            <IconButton icon={Trash2Icon} label={`Disconnect ${connection.name}`} danger onClick={() => disconnect(connection)} />
                        </div>
                    </div>
                ))}
            </div>

            <TableCard
                list={calls}
                title="Activity"
                noun="calls in 90 days"
                columns={callColumns}
                filters={callFilters}
                empty="Your AI apps have not done anything yet"
                renderRow={(row) => (
                    <tr key={row.id} className="border-t border-slate-100 align-top hover:bg-slate-50/70">
                        <td className="px-4 py-3 sm:whitespace-nowrap">{when(row.createdAt)}</td>
                        <td className="hidden px-4 py-3 md:table-cell">{row.connection.name}</td>
                        <td className="px-4 py-3">
                            <p className="text-slate-800">{toolText(row.tool)}</p>
                            {row.summary && <p className="mt-0.5 max-w-xl break-words text-xs">{row.summary}</p>}
                        </td>
                        <td className="px-4 py-3"><StatusPill value={row.ok ? 'Done' : 'Refused'} tone={row.ok ? 'on' : 'pending'} /></td>
                    </tr>
                )}
            />
            {open && <AiAccessDrawer connection={open === 'new' ? null : open} salesReports={data.salesReports} onClose={() => setOpen(null)} onKey={setCreated} />}
        </div>
    )
}
