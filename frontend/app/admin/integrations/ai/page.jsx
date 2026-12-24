'use client'
import { useState } from "react"
import { PencilIcon, Trash2Icon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import AiGrantDrawer from "@/components/admin/AiGrantDrawer"
import IconButton from "@/components/dashboard/IconButton"
import TableCard from "@/components/dashboard/TableCard"
import Toggle from "@/components/dashboard/Toggle"
import { limitText } from "@/lib/ai-access"
import { api } from "@/lib/api"
import { useList } from "@/lib/list"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Store', sort: 'name' },
    { label: 'Apps', className: 'hidden md:table-cell' },
    { label: 'Reads' },
    { label: 'Writes' },
    { label: 'Refused', className: 'hidden md:table-cell' },
    { label: 'Own access' },
]

export default function AdminAi() {

    const list = useList('/api/admin/mcp', { sort: 'name', dir: 'asc' })
    const [open, setOpen] = useState(null)
    const { data, failed } = list

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const setEnabled = (enabled) => (enabled || confirm('Turn off all AI connections, for every store? They work again once you turn this back on.'))
        && notify(api('/api/admin/mcp', { method: 'PUT', body: { enabled } }), 'Saving...', enabled ? 'AI connections are on' : 'AI connections are off')
    const change = (store, body, success) => notify(api(`/api/admin/mcp/stores/${store.id}`, { method: 'PATCH', body }), 'Saving...', success)
    const remove = (store) => confirm(`Take away the AI access you gave ${store.name}? After that its plan decides.`) && change(store, { granted: false }, 'Access removed')

    return (
        <div className="text-sm text-slate-500">
            <AdminTabs group="Integrations" />
            <div className="mb-6 rounded-xl bg-white border border-slate-100 p-5">
                <div className="flex items-center gap-3 text-slate-800">
                    <Toggle checked={data.enabled} onChange={(e) => setEnabled(e.target.checked)} label="AI connections" />
                    <p className="font-medium">AI connections for all stores</p>
                </div>
                <p className="mt-2">Which plans include the AI assistant, and how many calls, is set under <Link href="/admin/plans" className="font-medium text-green-700 hover:underline">Plans</Link>. The counts below start again on the 1st of each month, UTC.</p>
            </div>
            <TableCard
                list={list}
                noun="stores"
                columns={columns}
                empty="No store uses an AI assistant yet"
                renderRow={(store) => (
                    <tr key={store.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <p className="font-medium text-slate-800">{store.name}</p>
                            <p className="text-xs text-slate-400">{store.plan}{!store.allowed && ', no AI access'}</p>
                        </td>
                        <td className="hidden px-4 py-3 md:table-cell">{store.connections}</td>
                        <td className="px-4 py-3">{store.used.reads.toLocaleString()} / {limitText(store.limits.reads)}</td>
                        <td className="px-4 py-3">{store.used.writes.toLocaleString()} / {limitText(store.limits.writes)}</td>
                        <td className="hidden px-4 py-3 md:table-cell">{store.failed}</td>
                        <td className="px-4 py-3">
                            {store.grant ? (
                                <div className="flex">
                                    <IconButton icon={PencilIcon} label={`Edit the AI access of ${store.name}`} onClick={() => setOpen(store)} />
                                    <IconButton icon={Trash2Icon} label={`Remove the AI access of ${store.name}`} danger onClick={() => remove(store)} />
                                </div>
                            ) : 'From plan'}
                        </td>
                    </tr>
                )}
            />
            {open && <AiGrantDrawer store={open} grant={open.grant} submitLabel="Save Access" onSave={(body) => change(open, body, 'Access saved')} onClose={() => setOpen(null)} />}
        </div>
    )
}
