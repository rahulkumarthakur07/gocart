'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import AdminOrderDrawer from "@/components/admin/AdminOrderDrawer"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { dateFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { returnReasons } from "@/lib/returns"

const columns = [
    { label: 'Customer', sort: 'customer' },
    { label: 'Store', sort: 'store', className: 'hidden sm:table-cell' },
    { label: 'Items', className: 'hidden lg:table-cell' },
    { label: 'Reason', className: 'hidden md:table-cell' },
    { label: 'Refund', sort: 'refund', desc: true, className: 'hidden md:table-cell' },
    { label: 'Status', sort: 'status' },
    { label: 'Date', sort: 'created', desc: true, className: 'hidden lg:table-cell' },
]
const statuses = [['REQUESTED', 'Requested'], ['APPROVED', 'Approved'], ['REFUNDED', 'Refunded'], ['DECLINED', 'Declined'], ['WITHDRAWN', 'Withdrawn']]
const filters = [{ name: 'status', label: 'Any status', options: statuses.map(([value, label]) => ({ value, label })) }, dateFilter]

export default function AdminReturns() {

    const list = useList('/api/admin/returns', { sort: 'created', dir: 'desc' })
    // The id of the order in the sidebar, or null.
    const [open, setOpen] = useState(null)

    return (
        <>
            <p className="mb-4 text-sm text-slate-500">Each store answers its own returns. Requests that wait for long are worth a message to the store.</p>
            <TableCard
                list={list}
                noun="returns"
                columns={columns}
                filters={filters}
                empty="No returns"
                renderRow={(entry) => (
                    <tr key={entry.id} onClick={() => setOpen(entry.order.id)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={entry.customer.image} name={entry.customer.name} size={28} />
                                <div>
                                    <button type="button" className="text-left font-medium text-slate-800 hover:text-green-700">{entry.customer.name}</button>
                                    <p className="text-xs text-slate-400">{entry.customer.email}</p>
                                </div>
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{entry.order.store.name}</td>
                        <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{entry.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{returnReasons[entry.reason]}</td>
                        <td className="hidden px-4 py-3 font-medium text-slate-800 md:table-cell">{entry.refundAmount === null ? '—' : formatMoney(entry.refundAmount, entry.order.currency)}</td>
                        <td className="px-4 py-3"><StatusPill value={entry.status} /></td>
                        <td className="hidden whitespace-nowrap px-4 py-3 lg:table-cell">{new Date(entry.createdAt).toLocaleDateString()}</td>
                    </tr>
                )}
            />
            {open && <AdminOrderDrawer id={open} onClose={() => setOpen(null)} />}
        </>
    )
}
