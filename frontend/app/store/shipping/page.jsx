'use client'
import { useEffect, useState } from "react"
import { CheckIcon, PackageIcon, TruckIcon } from "lucide-react"
import Loading from "@/components/Loading"
import ShipmentDrawer from "@/components/store/ShipmentDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"

// Cancelled orders are not shipped, so they are in none of these.
const tabs = [
    { name: 'To ship', statuses: ['ORDER_PLACED', 'PROCESSING'], empty: 'Nothing to ship' },
    { name: 'On the way', statuses: ['SHIPPED'], empty: 'No orders on the way' },
    { name: 'Delivered', statuses: ['DELIVERED'], empty: 'No delivered orders' },
]
const nextStep = {
    ORDER_PLACED: { status: 'PROCESSING', label: 'Start processing', icon: PackageIcon },
    PROCESSING: { status: 'SHIPPED', label: 'Mark shipped', icon: TruckIcon },
    SHIPPED: { status: 'DELIVERED', label: 'Mark delivered', icon: CheckIcon },
}
const columns = [
    { label: 'Customer' },
    { label: 'Address', className: 'hidden md:table-cell' },
    { label: 'Items', className: 'hidden sm:table-cell' },
    { label: 'Total', className: 'hidden sm:table-cell' },
    { label: 'Ordered', className: 'hidden lg:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]
const filters = [{ label: 'Date', date: (order) => order.createdAt }]

export default function StoreShipping() {

    const [orders, setOrders] = useState(null)
    const [failed, setFailed] = useState('')
    const [tab, setTab] = useState(tabs[0])
    const [saving, setSaving] = useState(null)
    const [openId, setOpenId] = useState(null)

    useEffect(() => {
        api('/api/vendor/orders').then(setOrders).catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!orders) return <Loading />

    const open = orders.find((order) => order.id === openId)
    // Staff who only ship get no totals.
    const seesTotals = orders.some((order) => order.total !== undefined)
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
                columns={seesTotals ? columns : columns.filter((column) => column.label !== 'Total')}
                filters={filters}
                empty={tab.empty}
                searchText={({ id, address, orderItems }) => [id, address.name, address.street, address.city, address.state, address.zip, address.country, address.phone, ...orderItems.flatMap((item) => [item.product.name, item.color, item.size])].join(' ')}
                renderRow={(order) => {
                    const { address } = order
                    const step = nextStep[order.status]
                    const units = order.orderItems.reduce((sum, item) => sum + item.quantity, 0)
                    return (
                        <tr key={order.id} onClick={() => setOpenId(order.id)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                                <button className="text-left font-medium text-slate-800 hover:text-green-700">{address.name}</button>
                                <p className="text-xs text-slate-400">{address.phone}</p>
                                <p className="mt-1 text-xs text-slate-600 md:hidden">{address.city}, {address.country}</p>
                            </td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{address.street}, {address.city}, {address.country}</td>
                            <td className="hidden whitespace-nowrap px-4 py-3 text-slate-800 sm:table-cell">{units} {units === 1 ? 'item' : 'items'}</td>
                            {seesTotals && <td className="hidden px-4 py-3 font-medium text-slate-800 sm:table-cell">{formatMoney(order.total, order.currency)}</td>}
                            <td className="hidden whitespace-nowrap px-4 py-3 lg:table-cell">{new Date(order.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-3"><StatusPill value={order.status} /></td>
                            <td className="px-4 py-3">{step && <IconButton icon={step.icon} label={step.label} disabled={saving === order.id} onClick={() => moveOrder(order)} />}</td>
                        </tr>
                    )
                }}
            />
            {open && <ShipmentDrawer order={open} step={nextStep[open.status]} saving={saving === open.id} onMove={() => moveOrder(open)} onClose={() => setOpenId(null)} />}
        </>
    )
}
