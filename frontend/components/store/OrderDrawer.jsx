'use client'
import { useState } from "react"
import { PrinterIcon } from "lucide-react"
import toast from "react-hot-toast"
import Drawer, { Fact, drawerField } from "@/components/dashboard/Drawer"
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

// What the main button does, by the status of the order.
const nextStep = {
    ORDER_PLACED: { status: 'PROCESSING', label: 'Start processing' },
    PROCESSING: { status: 'SHIPPED', label: 'Ship this order' },
    SHIPPED: { status: 'DELIVERED', label: 'Mark delivered' },
}

// Orders move forward only, and can be cancelled until they ship.
const nextStatuses = (status) => {
    if (!FLOW.includes(status) || !can('orders.write', 'shipping.write')) return []
    const later = FLOW.slice(FLOW.indexOf(status) + 1)
    return FLOW.indexOf(status) < FLOW.indexOf('SHIPPED') && can('orders.write') ? [...later, 'CANCELLED'] : later
}

// onChange gets the order as the API returns it after a change.
const OrderDrawer = ({ order, onChange, onClose }) => {
    const [status, setStatus] = useState(order.status)
    const [isPaid, setIsPaid] = useState(order.isPaid)
    const [tracking, setTracking] = useState(() => trackingOf(order))
    const [saving, setSaving] = useState(false)

    const next = nextStatuses(order.status)
    // Only cash is marked by hand. A cancelled order can still be set back to not paid.
    const editsPayment = can('orders.write') && order.paymentMethod === 'COD' && (order.status !== 'CANCELLED' || order.isPaid)
    // Once it ships, or while choosing so.
    const editsTracking = can('orders.write', 'shipping.write') && ['SHIPPED', 'DELIVERED'].includes(status)
    const newTracking = editsTracking && trackingChanged(order, tracking)
    const dirty = status !== order.status || isPaid !== order.isPaid || newTracking

    // Until something is chosen the button moves the order one step. Shipping first shows the
    // tracking fields, so that the courier can be filled in.
    const step = !dirty && next.length > 0 ? nextStep[order.status] : null

    const save = async () => {
        if (step?.status === 'SHIPPED') return setStatus('SHIPPED')
        if (step) return send(step.status)
        if (!dirty) return onClose()
        if (status === 'CANCELLED' && status !== order.status && !confirm('Cancel this order? The items go back into stock.')) return
        return send(status)
    }
    const send = async (status) => {
        setSaving(true)
        const change = async () => {
            if (isPaid !== order.isPaid) onChange(await api(`/api/vendor/orders/${order.id}`, { method: 'PATCH', body: { isPaid } }))
            if (status !== order.status) onChange(await api(`/api/vendor/orders/${order.id}/status`, { method: 'PATCH', body: { status, ...(newTracking && tracking) } }))
            else if (newTracking) onChange(await api(`/api/vendor/orders/${order.id}/tracking`, { method: 'PATCH', body: tracking }))
            return true
        }
        const saved = await notify(change(), 'Updating order...', 'Order updated')
        setSaving(false)
        if (saved) onClose()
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
        <Drawer
            title="Order details"
            text={`Ordered ${new Date(order.createdAt).toLocaleString()}`}
            onClose={onClose}
            onSubmit={next.length || editsPayment || editsTracking ? save : undefined}
            submitLabel={step ? step.label : status === 'SHIPPED' && order.status === 'PROCESSING' ? 'Mark shipped' : 'Save changes'}
            saving={saving}
            dirty={dirty}
        >
            <div className="flex items-center justify-between gap-3">
                <p className="truncate text-xs text-slate-400">{order.id}</p>
                <button type="button" onClick={print} className="inline-flex shrink-0 items-center gap-1.5 text-green-700 hover:underline"><PrinterIcon size={14} /> Print</button>
            </div>

            {order.status === 'CANCELLED' ? <p className="mt-4"><StatusPill value={order.status} /></p> : <OrderSteps status={order.status} />}

            <div className="mt-6 grid grid-cols-2 gap-4">
                {next.length > 0 ? (
                    <label>Status
                        <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={saving} className={drawerField}>
                            {[order.status, ...next].map((value) => <option key={value} value={value}>{statusName(value)}</option>)}
                        </select>
                    </label>
                ) : <dl><Fact label="Status">{statusName(order.status)}</Fact></dl>}
                {editsPayment ? (
                    <label>Payment
                        <select value={isPaid ? 'yes' : 'no'} onChange={(e) => setIsPaid(e.target.value === 'yes')} disabled={saving} className={drawerField}>
                            <option value="no">Not paid</option>
                            <option value="yes">Paid</option>
                        </select>
                    </label>
                ) : <dl><Fact label="Payment">{order.isPaid ? 'Paid' : 'Not paid'}</Fact></dl>}
            </div>
            {next.length > 0 && <p className="mt-2 text-xs text-slate-400">An order cannot go back to an earlier status.</p>}
            {editsTracking && <TrackingFields value={tracking} onChange={setTracking} disabled={saving} />}

            {order.returns.some(({ status }) => status !== 'WITHDRAWN') && (
                <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-700">The customer asked for a return. <Link href={`/store/returns?q=${order.id}`} className="font-medium underline">See returns</Link></p>
            )}

            <OrderFacts order={order} />
        </Drawer>
    )
}

export default OrderDrawer
