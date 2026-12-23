'use client'
import Avatar from "@/components/Avatar"
import { api } from "@/lib/api"
import { dateFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { notify } from "@/lib/notify"
import { onTrial, trialLeft } from "@/lib/store-status"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import AdminTabs from "@/components/admin/AdminTabs"

const columns = [
    { label: 'Store', sort: 'name' },
    { label: 'Status' },
    { label: 'Trial', sort: 'trial' },
    { label: 'Contact person', sort: 'owner' },
    { label: 'Email', className: 'hidden xl:table-cell' },
    { label: 'Applied', className: 'hidden lg:table-cell', sort: 'created', desc: true },
    { label: 'Action' },
]
const filters = [{ name: 'trial', label: 'On trial or not', options: [{ value: 'yes', label: 'On trial' }, { value: 'no', label: 'Offline' }] }, dateFilter]

export default function AdminApprove() {

    const list = useList('/api/admin/stores/pending', { sort: 'created', dir: 'desc' })

    const handleApprove = ({ storeId, status }) => notify(
        api(`/api/admin/stores/${storeId}/status`, { method: 'PATCH', body: { status } }),
        status === 'approved' ? 'approving' : 'rejecting', status === 'approved' ? 'Store approved' : 'Store rejected',
    )

    return (
        <>
            <AdminTabs group="Vendors" />
            <TableCard
                list={list}
                noun="applications"
                columns={columns}
                filters={filters}
                empty="No Application Pending"
                renderRow={(store) => (
                    <tr key={store.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={store.logo} name={store.name} className="rounded-md" />
                                <div>
                                    <p className="font-medium text-slate-800">{store.name}</p>
                                    <p className="text-xs text-slate-400">@{store.username}</p>
                                </div>
                            </div>
                        </td>
                        <td className="px-4 py-3"><StatusPill value={store.status} /></td>
                        <td className="whitespace-nowrap px-4 py-3">{onTrial(store) ? <span className="text-slate-800">Live, {trialLeft(store)} left</span> : store.trialEndsAt ? 'Ended, offline' : 'No trial, offline'}</td>
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                                <Avatar src={store.user.image} name={store.user.name} size={24} />
                                <span className="text-slate-700">{store.user.name}</span>
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 xl:table-cell">{store.email}</td>
                        <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{new Date(store.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                            <div className="flex gap-2">
                                <button onClick={() => handleApprove({ storeId: store.id, status: 'approved' })} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">
                                    Approve
                                </button>
                                <button onClick={() => handleApprove({ storeId: store.id, status: 'rejected' })} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200">
                                    Reject
                                </button>
                            </div>
                        </td>
                    </tr>
                )}
            />
        </>
    )
}
