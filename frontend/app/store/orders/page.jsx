'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import OrderDrawer from "@/components/store/OrderDrawer"
import { dateFilter, paymentFilter, statusFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"

const columns = [
    { label: 'Customer', sort: 'customer' },
    { label: 'Total', sort: 'total', desc: true },
    { label: 'Payment', className: 'hidden md:table-cell', sort: 'payment' },
    { label: 'Coupon', className: 'hidden lg:table-cell' },
    { label: 'Status', sort: 'status' },
    { label: 'Date', className: 'hidden xl:table-cell', sort: 'created', desc: true },
]
const filters = [statusFilter, paymentFilter, dateFilter]

export default function StoreOrders() {
    const list = useList('/api/vendor/orders', { sort: 'created', dir: 'desc' })
    // The order in the sidebar, or null.
    const [open, setOpen] = useState(null)

    return (
        <>
            <TableCard
                list={list}
                noun="orders"
                columns={columns}
                filters={filters}
                empty="No orders found"
                renderRow={(order) => (
                    <tr
                        key={order.id}
                        className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70"
                        onClick={() => setOpen(order)}
                    >
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={order.user?.image} name={order.user?.name} size={28} />
                                <button className="text-left font-medium text-slate-800 hover:text-green-700">{order.user?.name}</button>
                            </div>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(order.total, order.currency)}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{order.paymentMethod}</td>
                        <td className="hidden px-4 py-3 lg:table-cell">
                            {order.isCouponUsed ? (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600">
                                    {order.coupon?.code}
                                </span>
                            ) : (
                                "—"
                            )}
                        </td>
                        <td className="px-4 py-3"><StatusPill value={order.status} /></td>
                        <td className="hidden px-4 py-3 text-slate-500 xl:table-cell">
                            {new Date(order.createdAt).toLocaleString()}
                        </td>
                    </tr>
                )}
            />
            {open && <OrderDrawer order={open} onChange={setOpen} onClose={() => setOpen(null)} />}
        </>
    )
}
