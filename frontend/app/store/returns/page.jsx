'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import ReturnDrawer from "@/components/store/ReturnDrawer"
import { dateFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { returnReasons } from "@/lib/returns"

const columns = [
    { label: 'Customer', sort: 'customer' },
    { label: 'Items', className: 'hidden md:table-cell' },
    { label: 'Reason', className: 'hidden sm:table-cell' },
    { label: 'Refund', sort: 'refund', desc: true, className: 'hidden sm:table-cell' },
    { label: 'Status', sort: 'status' },
    { label: 'Date', sort: 'created', desc: true, className: 'hidden lg:table-cell' },
]
const statuses = [['REQUESTED', 'Requested'], ['APPROVED', 'Approved'], ['REFUNDED', 'Refunded'], ['DECLINED', 'Declined'], ['WITHDRAWN', 'Withdrawn']]
const filters = [{ name: 'status', label: 'Any status', pills: 'All', options: statuses.map(([value, label]) => ({ value, label })) }, dateFilter]

export default function StoreReturns() {
    const list = useList('/api/vendor/returns', { sort: 'created', dir: 'desc' })
    // The return in the sidebar, or null.
    const [open, setOpen] = useState(null)

    return (
        <>
            <TableCard
                list={list}
                noun="returns"
                columns={columns}
                filters={filters}
                empty="No returns"
                renderRow={(entry) => (
                    <tr key={entry.id} onClick={() => setOpen(entry)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={entry.customer.image} name={entry.customer.name} size={32} />
                                <button className="text-left font-medium text-slate-800 hover:text-green-700">{entry.customer.name}</button>
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{entry.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</td>
                        <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{returnReasons[entry.reason]}</td>
                        <td className="hidden px-4 py-3 font-medium text-slate-800 sm:table-cell">{entry.refundAmount === null ? '—' : formatMoney(entry.refundAmount, entry.order.currency)}</td>
                        <td className="px-4 py-3"><StatusPill value={entry.status} /></td>
                        <td className="hidden whitespace-nowrap px-4 py-3 lg:table-cell">{new Date(entry.createdAt).toLocaleDateString()}</td>
                    </tr>
                )}
            />
            {open && <ReturnDrawer entry={open} onSaved={() => setOpen(null)} onClose={() => setOpen(null)} />}
        </>
    )
}
