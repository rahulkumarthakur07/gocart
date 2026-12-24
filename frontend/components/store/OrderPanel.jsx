'use client'
import { useState } from "react"
import { ArrowLeft, PrinterIcon } from "lucide-react"
import toast from "react-hot-toast"
import { Fact, drawerField } from "@/components/dashboard/Drawer"
import OrderFacts from "@/components/dashboard/OrderFacts"
import Link from "@/components/Link"
import OrderSteps, { FLOW } from "@/components/store/OrderSteps"
import StatusPill from "@/components/dashboard/StatusPill"
import TrackingFields, { trackingChanged, trackingOf } from "@/components/store/TrackingFields"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { statusFilter } from "@/lib/filters"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"
import { printOrder } from "@/lib/print-order"

const statusName = (status) => statusFilter.options.find(({ value }) => value === status).label

const nextStep = {
    ORDER_PLACED: { status: 'PROCESSING', label: 'Start packing' },
    PROCESSING: { status: 'SHIPPED', label: 'Mark shipped' },
    SHIPPED: { status: 'DELIVERED', label: 'Mark delivered' },
}

const nextHint = {
    ORDER_PLACED: 'Next: get the parcel ready.',
    PROCESSING: 'Next: hand it to a courier.',
    SHIPPED: 'Next: mark it delivered when it arrives.',
}

const nextStatuses = (status) => {
    if (!FLOW.includes(status) || !can('orders.write', 'shipping.write')) return []
    const later = FLOW.slice(FLOW.indexOf(status) + 1)
    return FLOW.indexOf(status) < FLOW.indexOf('SHIPPED') && can('orders.write') ? [...later, 'CANCELLED'] : later
}

// The order beside the list. onChange gets the order as the API returns it after a change.
const OrderPanel = ({ order, onChange, onBack }) => {
    const [status, setStatus] = useState(order.status)
    const [isPaid, setIsPaid] = useState(order.isPaid)
    const [tracking, setTracking] = useState(() => trackingOf(order))
    const [saving, setSaving] = useState(false)

    const next = nextStatuses(order.status)
    const editsPayment = can('orders.write') && order.paymentMethod === 'COD' && (order.status !== 'CANCELLED' || order.isPaid)
    const editsTracking = can('orders.write', 'shipping.write') && ['SHIPPED', 'DELIVERED'].includes(status)
    const newTracking = editsTracking && trackingChanged(order, tracking)
    const dirty = status !== order.status || isPaid !== order.isPaid || newTracking
    const step = !dirty && next.length > 0 ? nextStep[order.status] : null

    const save = async () => {
        if (step?.status === 'SHIPPED') return setStatus('SHIPPED')
        if (step) return send(step.status)
        if (!dirty) return
        if (status === 'CANCELLED' && status !== order.status && !confirm('Cancel this order? The items go back into stock.')) return
        return send(status)
    }
    const send = async (status) => {
        setSaving(true)
        const change = async () => {
            let latest = order
            if (isPaid !== order.isPaid) latest = await api(`/api/vendor/orders/${order.id}`, { method: 'PATCH', body: { isPaid } })
            if (status !== order.status) latest = await api(`/api/vendor/orders/${order.id}/status`, { method: 'PATCH', body: { status, ...(newTracking && tracking) } })
            else if (newTracking) latest = await api(`/api/vendor/orders/${order.id}/tracking`, { method: 'PATCH', body: tracking })
            onChange(latest)
            return true
        }
        await notify(change(), 'Updating order...', 'Order updated')
        setSaving(false)
    }

    const print = async () => {
        try {
            const user = getStoredUser()
            printOrder(await api(`/api/vendor/orders/${order.id}`), (user?.store || user?.staff?.store)?.name)
        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <section className="overflow-hidden rounded-[14px] border border-slate-200 bg-white" aria-label={`Order ${order.id}`}>
            <div className="flex flex-wrap items-center gap-2 px-5 py-[18px]">
                {onBack && (
                    <button type="button" onClick={onBack} className="grid size-10 place-items-center rounded-[10px] border border-slate-200 text-slate-500 md:hidden" aria-label="Back to orders">
                        <ArrowLeft size={18} />
                    </button>
                )}
                <h2 className="text-[22px] font-semibold tabular-nums text-slate-800">#{String(order.id).slice(-6)}</h2>
                <StatusPill value={order.status} />
                <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
                <button type="button" onClick={print} className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-slate-200 px-3 text-sm text-slate-800 hover:bg-slate-50"><PrinterIcon size={14} /> Print</button>
            </div>

            {order.status === 'CANCELLED' ? <p className="px-5 pb-4"><StatusPill value={order.status} /></p> : <OrderSteps status={order.status} />}

            {(step || dirty) && (
                <div className="mx-5 mb-5 flex flex-wrap items-end gap-3 rounded-[10px] bg-green-50 p-4">
                    <div className="min-w-[220px] flex-1">
                        <p className="text-green-800">{step ? nextHint[order.status] : 'Save the changes to this order.'}</p>
                    </div>
                    <button type="button" disabled={saving} onClick={save} className="h-[42px] rounded-[10px] bg-green-700 px-4 font-medium text-white hover:bg-green-800 disabled:opacity-60">
                        {step ? step.label : status === 'SHIPPED' && order.status === 'PROCESSING' ? 'Mark shipped' : 'Save changes'}
                    </button>
                </div>
            )}

            <div className="grid border-t border-slate-200 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div className="p-5">
                    {next.length > 0 && (
                        <div className="mb-4 grid grid-cols-2 gap-4">
                            <label className="text-sm">Status
                                <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={saving} className={drawerField}>
                                    {[order.status, ...next].map((value) => <option key={value} value={value}>{statusName(value)}</option>)}
                                </select>
                            </label>
                            {editsPayment ? (
                                <label className="text-sm">Payment
                                    <select value={isPaid ? 'yes' : 'no'} onChange={(e) => setIsPaid(e.target.value === 'yes')} disabled={saving} className={drawerField}>
                                        <option value="no">Not paid</option>
                                        <option value="yes">Paid</option>
                                    </select>
                                </label>
                            ) : <dl><Fact label="Payment">{order.isPaid ? 'Paid' : 'Not paid'}</Fact></dl>}
                        </div>
                    )}
                    {order.returns?.some(({ status }) => status !== 'WITHDRAWN') && (
                        <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-700">The customer asked for a return. <Link href={`/store/returns?q=${order.id}`} className="font-medium underline">See returns</Link></p>
                    )}
                    {order.user && order.orderItems && <OrderFacts order={order} ship={false} />}
                    {editsTracking && <div className="mt-5"><TrackingFields value={tracking} onChange={setTracking} disabled={saving} /></div>}
                </div>
                <div className="border-t border-slate-200 p-5 md:border-l md:border-t-0">
                    <h3 className="font-semibold text-slate-800">Deliver to</h3>
                    <p className="mt-3 text-slate-800">{order.address?.name}</p>
                    <p className="text-slate-600">{[order.address?.street, order.address?.city, order.address?.state].filter(Boolean).join(', ')}</p>
                    {order.address?.phone && <a href={`tel:${order.address.phone}`} className="mt-1 block text-green-700 hover:underline">{order.address.phone}</a>}
                    <p className="mt-4 text-sm text-slate-500">{order.paymentMethod === 'COD' ? 'Cash on delivery' : order.paymentMethod}{order.isPaid ? ', paid' : ', not paid'}</p>
                </div>
            </div>
        </section>
    )
}

export default OrderPanel
