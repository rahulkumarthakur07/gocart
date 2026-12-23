'use client'
import { useEffect, useState } from "react"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

// Cancelled orders are not shipped, so they are in none of these.
const tabs = [
    { name: 'To ship', statuses: ['ORDER_PLACED', 'PROCESSING'], empty: 'Nothing to ship' },
    { name: 'On the way', statuses: ['SHIPPED'], empty: 'No orders on the way' },
    { name: 'Delivered', statuses: ['DELIVERED'], empty: 'No delivered orders' },
]
const nextStep = {
    ORDER_PLACED: { status: 'PROCESSING', label: 'Start processing' },
    PROCESSING: { status: 'SHIPPED', label: 'Mark shipped' },
    SHIPPED: { status: 'DELIVERED', label: 'Mark delivered' },
}
const columns = [
    { label: 'Ship to' },
    { label: 'Items', className: 'hidden md:table-cell' },
    { label: 'Ordered', className: 'hidden lg:table-cell' },
    { label: 'Status' },
]

export default function StoreShipping() {

    const [orders, setOrders] = useState(null)
    const [failed, setFailed] = useState('')
    const [tab, setTab] = useState(tabs[0])
    const [saving, setSaving] = useState(null)

    useEffect(() => {
        api('/api/vendor/orders').then(setOrders).catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!orders) return <Loading />

    const inTab = ({ statuses }) => orders.filter((order) => statuses.includes(order.status))

    const moveOrder = async (order) => {
        setSaving(order.id)
        const updated = await notify(
            api(`/api/vendor/orders/${order.id}/status`, { method: 'PATCH', body: { status: nextStep[order.status].status } }),
            'Updating order...', 'Order updated',
        )
        setSaving(null)
        if (updated) setOrders((current) => current.map((item) => item.id === updated.id ? updated : item))
    }

    return (
        <>
            <div className="mb-4 flex flex-wrap gap-2">
                {tabs.map((item) => (
                    <button
                        key={item.name}
                        onClick={() => setTab(item)}
                        aria-pressed={item === tab}
                        className={`rounded-lg px-3 py-2 text-sm transition ${item === tab ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        {item.name} ({inTab(item).length})
                    </button>
                ))}
            </div>
            <TableCard
                key={tab.name}
                items={inTab(tab)}
                noun="orders"
                columns={columns}
                empty={tab.empty}
                searchText={({ id, address, orderItems }) => [id, address.name, address.street, address.city, address.state, address.zip, address.country, address.phone, ...orderItems.map((item) => item.product.name)].join(' ')}
                renderRow={(order) => {
                    const { address } = order
                    const step = nextStep[order.status]
                    const items = order.orderItems.map((item) => (
                        <li key={item.productId}>{item.quantity} × {item.product.name}</li>
                    ))
                    return (
                        <tr key={order.id} className="border-t border-slate-100 align-top hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                                <p className="font-medium text-slate-800">{address.name}</p>
                                <p className="mt-1 text-slate-600">{address.street}</p>
                                <p className="text-slate-600">{address.city}, {address.state} {address.zip}</p>
                                <p className="text-slate-600">{address.country}</p>
                                <p className="mt-1 text-xs text-slate-400">{address.phone}</p>
                                <ul className="mt-2 text-xs text-slate-600 md:hidden">{items}</ul>
                            </td>
                            <td className="hidden md:table-cell px-4 py-3 text-slate-600"><ul className="space-y-1">{items}</ul></td>
                            <td className="hidden lg:table-cell px-4 py-3">
                                <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                                <p className="mt-1 text-xs text-slate-400">{order.id}</p>
                            </td>
                            <td className="px-4 py-3">
                                <StatusPill value={order.status} />
                                {step && <button disabled={saving === order.id} onClick={() => moveOrder(order)} className="mt-2 block whitespace-nowrap rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-60">{step.label}</button>}
                            </td>
                        </tr>
                    )
                }}
            />
        </>
    )
}
