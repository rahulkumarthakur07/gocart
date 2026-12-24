'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import AdminOrderDrawer from "@/components/admin/AdminOrderDrawer"
import { dateFilter, paymentFilter, statusFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Customer', sort: 'customer' },
    { label: 'Order ID', className: 'hidden lg:table-cell' },
    { label: 'Store', sort: 'store' },
    { label: 'Items', className: 'hidden md:table-cell' },
    { label: 'Total', sort: 'total', desc: true },
    { label: 'Payment', sort: 'payment', className: 'hidden lg:table-cell' },
    { label: 'Status', sort: 'status' },
    { label: 'Date', sort: 'created', desc: true, className: 'hidden md:table-cell' },
]
const filters = [statusFilter, paymentFilter, dateFilter]

export default function AdminOrders() {

    const list = useList('/api/admin/orders', { sort: 'created', dir: 'desc' })

    // The id of the order in the sidebar, or null.
    const [open, setOpen] = useState(null)

    return (
        <>
            <TableCard
                list={list}
                noun="orders"
                columns={columns}
                filters={filters}
                empty="No orders yet"
                renderRow={(order) => (
                    <tr key={order.id} onClick={() => setOpen(order.id)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={order.user.image} name={order.user.name} size={28} />
                                <div>
                                    <button type="button" className="text-left font-medium text-slate-800 hover:text-green-700">{order.user.name}</button>
                                    {order.user.email && <p className="text-xs text-slate-400">{order.user.email}</p>}
                                </div>
                            </div>
                        </td>
                        <td className="hidden lg:table-cell whitespace-nowrap px-4 py-3 text-xs text-slate-600">{order.id}</td>
                        <td className="px-4 py-3 text-slate-600">{order.store.name}</td>
                        <td className="hidden md:table-cell px-4 py-3 text-slate-800">{order.units}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(order.total, order.currency)}{order.refunded > 0 && <p className="text-xs font-normal text-slate-400">-{formatMoney(order.refunded, order.currency)} refunded</p>}</td>
                        <td className="hidden lg:table-cell px-4 py-3 text-slate-600">{order.paymentMethod}</td>
                        <td className="px-4 py-3"><StatusPill value={order.status} /></td>
                        <td className="hidden md:table-cell whitespace-nowrap px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                )}
            />
            {open && <AdminOrderDrawer id={open} onClose={() => setOpen(null)} />}
        </>
    )
}
