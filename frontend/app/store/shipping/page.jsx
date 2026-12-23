'use client'
import { useState } from "react"
import { CheckIcon, PackageIcon, TruckIcon } from "lucide-react"
import Loading from "@/components/Loading"
import ShipmentDrawer from "@/components/store/ShipmentDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { dateFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"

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
    { label: 'Customer', sort: 'name' },
    { label: 'Address', className: 'hidden md:table-cell' },
    { label: 'Items', className: 'hidden sm:table-cell' },
    { label: 'Total', sort: 'total', desc: true, className: 'hidden sm:table-cell' },
    { label: 'Ordered', sort: 'created', desc: true, className: 'hidden lg:table-cell' },
    { label: 'Status', sort: 'status' },
    { label: 'Action' },
]

export default function StoreShipping() {

    const list = useList('/api/vendor/orders', { status: String(tabs[0].statuses), sort: 'created', dir: 'desc' })
    const { data, failed, query, choose } = list
    const [saving, setSaving] = useState(null)
    // The order in the sidebar, or null.
    const [open, setOpen] = useState(null)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const tab = tabs.find(({ statuses }) => String(statuses) === query.status) || tabs[0]
    // Staff who only ship get no totals.
    const seesTotals = can('orders.read')
    const inTab = ({ statuses }) => statuses.reduce((sum, status) => sum + (data.counts[status] || 0), 0)

    // path is what to change: status or tracking.
    const change = async (order, path, body) => {
        setSaving(order.id)
        const updated = await notify(
            api(`/api/vendor/orders/${order.id}/${path}`, { method: 'PATCH', body }),
            'Updating order...', 'Order updated',
        )
        setSaving(null)
        if (updated) setOpen((current) => current && updated)
    }
    const moveOrder = (order, tracking) => change(order, 'status', { status: nextStep[order.status].status, ...tracking })

    return (
        <>
            <div className="mb-4 flex flex-wrap gap-2">
                {tabs.map((item) => (
                    <button
                        key={item.name}
                        onClick={() => choose({ status: String(item.statuses) })}
                        aria-pressed={item === tab}
                        className={`rounded-lg px-3 py-2 text-sm transition ${item === tab ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        {item.name} ({inTab(item)})
                    </button>
                ))}
            </div>
            <TableCard
                list={list}
                noun="orders"
                columns={seesTotals ? columns : columns.filter((column) => column.label !== 'Total')}
                filters={[dateFilter]}
                empty={tab.empty}
                renderRow={(order) => {
                    const { address } = order
                    const step = nextStep[order.status]
                    const units = order.orderItems.reduce((sum, item) => sum + item.quantity, 0)
                    return (
                        <tr key={order.id} onClick={() => setOpen(order)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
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
                            <td className="px-4 py-3">{step && <IconButton icon={step.icon} label={step.label} disabled={saving === order.id} onClick={() => step.status === 'SHIPPED' ? setOpen(order) : moveOrder(order)} />}</td>
                        </tr>
                    )
                }}
            />
            {open && <ShipmentDrawer key={open.status} order={open} step={nextStep[open.status]} saving={saving === open.id} onMove={(tracking) => moveOrder(open, tracking)} onTrack={(tracking) => change(open, 'tracking', tracking)} onClose={() => setOpen(null)} />}
        </>
    )
}
