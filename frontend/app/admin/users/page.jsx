'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import UserDrawer from "@/components/admin/UserDrawer"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { useList } from "@/lib/list"

const columns = [
    { label: 'User', sort: 'name' },
    { label: 'Role', sort: 'role' },
    { label: 'Store', className: 'hidden md:table-cell' },
    { label: 'Orders', sort: 'orders', desc: true, className: 'hidden lg:table-cell' },
    { label: 'Plus', className: 'hidden lg:table-cell' },
    { label: 'Status' },
]
const filters = [
    { name: 'role', label: 'Any role', options: [{ value: 'ADMIN', label: 'Admins' }, { value: 'VENDOR', label: 'Vendors' }, { value: 'STAFF', label: 'Store staff' }, { value: 'CUSTOMER', label: 'Customers' }] },
    { name: 'status', label: 'Any status', options: [{ value: 'active', label: 'Active' }, { value: 'suspended', label: 'Suspended' }, { value: 'unverified', label: 'Email not verified' }] },
    { name: 'plus', label: 'Plus or not', options: [{ value: 'yes', label: 'Plus members' }, { value: 'no', label: 'Without Plus' }] },
]

const roleOf = ({ role, staff }) => role === 'CUSTOMER' && staff ? 'Store staff' : role.toLowerCase()
const statusOf = ({ suspendedAt, emailVerified }) => suspendedAt ? { value: 'Suspended', tone: 'inactive' } : emailVerified ? { value: 'Active' } : { value: 'Not verified', tone: 'pending' }

export default function AdminUsers() {

    const list = useList('/api/admin/users', { sort: 'name', dir: 'asc' })
    // The user in the sidebar, or null.
    const [open, setOpen] = useState(null)

    return (
        <>
            <TableCard
                list={list}
                noun="users"
                columns={columns}
                filters={filters}
                empty="No users yet"
                renderRow={(user) => (
                    <tr key={user.id} onClick={() => setOpen(user)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={user.image} name={user.name} size={28} />
                                <div className="min-w-0">
                                    <button type="button" className="text-left font-medium text-slate-800 hover:text-green-700">{user.name}</button>
                                    <p className="break-all text-xs text-slate-400">{user.email}</p>
                                </div>
                            </div>
                        </td>
                        <td className="px-4 py-3"><StatusPill value={roleOf(user)} tone={user.role === 'ADMIN' ? 'approved' : 'off'} /></td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{user.store?.name || user.staff?.store.name || '—'}</td>
                        <td className="hidden px-4 py-3 text-slate-800 lg:table-cell">{user.orders}</td>
                        <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{user.isPlus ? 'Yes' : 'No'}</td>
                        <td className="px-4 py-3"><StatusPill {...statusOf(user)} /></td>
                    </tr>
                )}
            />
            {open && <UserDrawer user={open} onClose={() => setOpen(null)} />}
        </>
    )
}
