'use client'
import TableCard from "@/components/dashboard/TableCard"
import { dateFilter } from "@/lib/filters"
import { useList } from "@/lib/list"

const columns = [
    { label: 'When', sort: 'created', desc: true },
    { label: 'Admin', sort: 'actor', className: 'hidden sm:table-cell' },
    { label: 'What' },
    { label: 'Which' },
    { label: 'Details', className: 'hidden md:table-cell' },
]

export default function AdminActivity() {

    const list = useList('/api/admin/activity', { sort: 'created', dir: 'desc' })
    const actions = list.data?.actions ?? {}

    return (
        <>
            <p className="mb-4 text-sm text-slate-500">What admins changed about accounts, stores, orders and coupons. Entries cannot be edited or removed here.</p>
            <TableCard
                list={list}
                noun="entries"
                columns={columns}
                filters={[{ name: 'action', label: 'Anything', options: Object.entries(actions).map(([value, label]) => ({ value, label })) }, dateFilter]}
                empty="Nothing has happened yet"
                renderRow={(entry) => (
                    <tr key={entry.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">{new Date(entry.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</td>
                        <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{entry.actor}</td>
                        <td className="px-4 py-3 text-slate-800">{actions[entry.action] || entry.action}<p className="text-xs text-slate-400 md:hidden">{entry.detail}</p></td>
                        <td className="max-w-xs break-words px-4 py-3 font-medium text-slate-800">{entry.target}</td>
                        <td className="hidden max-w-xs break-words px-4 py-3 text-slate-600 md:table-cell">{entry.detail || '—'}</td>
                    </tr>
                )}
            />
        </>
    )
}
