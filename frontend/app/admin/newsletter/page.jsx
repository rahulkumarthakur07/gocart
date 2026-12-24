'use client'
import { useState } from "react"
import { DownloadIcon, Trash2Icon } from "lucide-react"
import IconButton from "@/components/dashboard/IconButton"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { dateFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Email', sort: 'email' },
    { label: 'Signed up', sort: 'created', desc: true },
    { label: 'Action' },
]
const filters = [dateFilter]

// A spreadsheet runs a cell that starts with one of these.
const cell = (value) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`

export default function AdminNewsletter() {

    const list = useList('/api/admin/newsletter', { sort: 'created', dir: 'desc' })
    const [saving, setSaving] = useState(false)

    const download = async () => {
        setSaving(true)
        const all = await notify(api('/api/admin/newsletter'), 'Preparing file...', 'File is ready')
        setSaving(false)
        if (!all) return
        const rows = [['Email', 'Signed up'], ...all.map(({ email, createdAt }) => [email, createdAt.slice(0, 10)])]
        const url = URL.createObjectURL(new Blob([rows.map((row) => row.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }))
        Object.assign(document.createElement('a'), { href: url, download: 'newsletter.csv' }).click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
    const remove = ({ email }) => {
        if (confirm(`Remove ${email} from the newsletter?`)) notify(api(`/api/admin/newsletter/${encodeURIComponent(email)}`, { method: 'DELETE' }), 'Removing address...', 'Address removed')
    }

    return (
        <>
            <p className="mb-4 text-sm text-slate-500">Everyone who signed up on the homepage. Sign-ups on the page of a store belong to that store and are not listed here.</p>
            <TableCard
                list={list}
                noun="addresses"
                columns={columns}
                filters={filters}
                empty="Nobody has signed up yet"
                action={<button type="button" disabled={saving || !list.data?.total} onClick={download} className="flex items-center gap-2 rounded-lg whitespace-nowrap bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:bg-slate-100 disabled:text-slate-400"><DownloadIcon size={16} /> Download CSV</button>}
                renderRow={(row) => (
                    <tr key={row.email} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="break-all px-4 py-3 font-medium text-slate-800">{row.email}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{new Date(row.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3"><IconButton icon={Trash2Icon} label={`Remove ${row.email}`} danger onClick={() => remove(row)} /></td>
                    </tr>
                )}
            />
        </>
    )
}
