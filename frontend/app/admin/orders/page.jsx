'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Customer' },
    { label: 'Order ID', className: 'hidden lg:table-cell' },
    { label: 'Store' },
    { label: 'Items', className: 'hidden md:table-cell' },
    { label: 'Total' },
    { label: 'Payment', className: 'hidden lg:table-cell' },
    { label: 'Status' },
    { label: 'Date', className: 'hidden md:table-cell' },
]

export default function AdminOrders() {

    const [orders, setOrders] = useState(null)

    useEffect(() => {
        api('/api/admin/orders').then(setOrders).catch((error) => { toast.error(error.message); setOrders([]) })
    }, [])

    if (!orders) return <Loading />

    return (
        <TableCard
            items={orders}
            noun="orders"
            columns={columns}
            empty="No orders yet"
            searchText={(order) => [order.id, order.user.name, order.user.email, order.store.name, order.paymentMethod, order.status.replaceAll('_', ' ')].join(' ')}
            renderRow={(order) => (
                <tr key={order.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                            <Avatar src={order.user.image} name={order.user.name} size={28} />
                            <div>
                                <p className="font-medium text-slate-800">{order.user.name}</p>
                                <p className="text-xs text-slate-400">{order.user.email}</p>
                            </div>
                        </div>
                    </td>
                    <td className="hidden lg:table-cell whitespace-nowrap px-4 py-3 text-xs text-slate-600">{order.id}</td>
                    <td className="px-4 py-3 text-slate-600">{order.store.name}</td>
                    <td className="hidden md:table-cell px-4 py-3 text-slate-800">{order.units}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(order.total, order.currency)}</td>
                    <td className="hidden lg:table-cell px-4 py-3 text-slate-600">{order.paymentMethod}</td>
                    <td className="px-4 py-3"><StatusPill value={order.status} /></td>
                    <td className="hidden md:table-cell whitespace-nowrap px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
            )}
        />
    )
}
