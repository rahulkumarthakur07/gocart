'use client'
import { useState } from "react"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import AiGrantDrawer from "@/components/admin/AiGrantDrawer"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { useLoaded } from "@/lib/loaded"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Store', sort: (row) => row.store.name },
    { label: 'Integration', sort: (row) => row.name },
    { label: 'Plan', className: 'hidden md:table-cell', sort: (row) => row.plan?.name },
    { label: 'Action' },
]
const soft = "rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"

export default function AdminIntegrationAccess() {

    const { data, failed } = useLoaded('/api/admin/integrations')
    const [granting, setGranting] = useState(null)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const review = (row, action, success, limits) => notify(api(`/api/admin/integrations/${row.id}`, { method: 'PATCH', body: { action, ...limits } }), 'Saving...', success)
    const revoke = (row) => {
        if (confirm(`Take ${row.name} back from ${row.store.name}? It stops working for them unless their plan includes it.`)) review(row, 'revoke', 'Access taken back')
    }

    const table = (title, items, empty, actions) => (
        <TableCard
            title={title}
            items={items}
            noun={items.length === 1 ? 'store' : 'stores'}
            columns={columns}
            filters={[{ label: 'Any integration', options: [...new Set(items.map((row) => row.name))].map((name) => ({ label: name, test: (row) => row.name === name })) }]}
            searchText={(row) => `${row.store.name} ${row.name} ${row.plan?.name || ''}`}
            empty={empty}
            renderRow={(row) => (
                <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-800">{row.store.name}</td>
                    <td className="px-4 py-3 text-slate-600">{row.name}</td>
                    <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{row.plan?.name || '—'}</td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-2">{actions(row)}</div></td>
                </tr>
            )}
        />
    )

    return (
        <>
            <AdminTabs group="Integrations" />
            <div className="space-y-6">
                {table('Waiting for an answer', data.requests, 'No store is waiting for an answer', (row) => (
                    <>
                        <button onClick={() => (row.key === 'mcp' ? setGranting(row) : review(row, 'approve', 'Integration approved'))} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">Approve</button>
                        <button onClick={() => review(row, 'decline', 'Request declined')} className={soft}>Decline</button>
                    </>
                ))}
                {table('Given on top of the plan', data.grants, 'No store has an integration on top of its plan', (row) => <button onClick={() => revoke(row)} className={soft}>Take back</button>)}
            </div>
            {granting && <AiGrantDrawer store={granting.store} submitLabel="Approve" onSave={(limits) => review(granting, 'approve', 'Integration approved', limits)} onClose={() => setGranting(null)} />}
        </>
    )
}
