'use client'
import Avatar from "@/components/Avatar"
import { api } from "@/lib/api"
import { useList } from "@/lib/list"
import { notify } from "@/lib/notify"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import AdminTabs from "@/components/admin/AdminTabs"

const columns = [
    { label: 'Store', sort: 'name' },
    { label: 'Username', className: 'hidden lg:table-cell' },
    { label: 'Status' },
    { label: 'Plan', className: 'hidden md:table-cell', sort: 'plan' },
    { label: 'Contact person', sort: 'owner' },
    { label: 'Email', className: 'hidden xl:table-cell' },
    { label: 'Joined', className: 'hidden xl:table-cell', sort: 'created', desc: true },
    { label: 'Active' },
]
const activeFilter = { name: 'active', label: 'Active or not', options: [{ value: 'yes', label: 'Active' }, { value: 'no', label: 'Disabled' }] }
const planFilter = (plans = []) => ({ name: 'plan', label: 'Any plan', options: plans.map((plan) => ({ value: plan.id, label: plan.name })) })

export default function AdminStores() {

    const list = useList('/api/admin/stores', { sort: 'created', dir: 'desc' })

    const toggleIsActive = (store) => notify(
        api(`/api/admin/stores/${store.id}/active`, { method: 'PATCH', body: { isActive: !store.isActive } }),
        'Updating data...', store.isActive ? 'Store disabled' : 'Store enabled',
    )

    return (
        <>
            <AdminTabs group="Vendors" />
            <TableCard
                list={list}
                noun="stores"
                columns={columns}
                filters={[activeFilter, planFilter(list.data?.plans)]}
                empty="No stores Available"
                renderRow={(store) => (
                    <tr key={store.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={store.logo} name={store.name} className="rounded-md" />
                                <div>
                                    <p className="font-medium text-slate-800">{store.name}</p>
                                    <p className="text-xs text-slate-400 lg:hidden">@{store.username}</p>
                                </div>
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">@{store.username}</td>
                        <td className="px-4 py-3"><StatusPill value={store.isActive ? store.status : 'Disabled'} /></td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{store.subscription?.plan.name || '—'}</td>
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                                <Avatar src={store.user.image} name={store.user.name} size={24} />
                                <span className="text-slate-700">{store.user.name}</span>
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 xl:table-cell">{store.email}</td>
                        <td className="hidden whitespace-nowrap px-4 py-3 xl:table-cell">{new Date(store.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                            <label className="relative inline-flex items-center cursor-pointer text-gray-900">
                                <input type="checkbox" className="sr-only peer" onChange={() => toggleIsActive(store)} checked={store.isActive} />
                                <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                            </label>
                        </td>
                    </tr>
                )}
            />
        </>
    )
}
