'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import ProductImage from "@/components/ProductImage"
import Drawer, { Fact, drawerField } from "@/components/dashboard/Drawer"
import Link from "@/components/Link"
import StatusPill from "@/components/dashboard/StatusPill"
import TrackingFields, { trackingChanged, trackingOf } from "@/components/store/TrackingFields"
import { api } from "@/lib/api"
import { statusFilter } from "@/lib/filters"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { optionText } from "@/lib/options"
import { can } from "@/lib/permissions"

const FLOW = ['ORDER_PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED']
const statusName = (status) => statusFilter.options.find(({ value }) => value === status).label

// Orders move forward only, and can be cancelled until they ship.
const nextStatuses = (status) => {
    if (!FLOW.includes(status) || !can('orders.write', 'shipping.write')) return []
    const later = FLOW.slice(FLOW.indexOf(status) + 1)
    return FLOW.indexOf(status) < FLOW.indexOf('SHIPPED') && can('orders.write') ? [...later, 'CANCELLED'] : later
}

// onChange gets the order as the API returns it after a change.
const OrderDrawer = ({ order, onChange, onClose }) => {
    const { address, currency, user } = order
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

    const save = async () => {
        if (!dirty) return onClose()
        if (status === 'CANCELLED' && status !== order.status && !confirm('Cancel this order? The items go back into stock.')) return
        setSaving(true)
        const send = async () => {
            if (isPaid !== order.isPaid) onChange(await api(`/api/vendor/orders/${order.id}`, { method: 'PATCH', body: { isPaid } }))
            if (status !== order.status) onChange(await api(`/api/vendor/orders/${order.id}/status`, { method: 'PATCH', body: { status, ...(newTracking && tracking) } }))
            else if (newTracking) onChange(await api(`/api/vendor/orders/${order.id}/tracking`, { method: 'PATCH', body: tracking }))
            return true
        }
        const saved = await notify(send(), 'Updating order...', 'Order updated')
        setSaving(false)
        if (saved) onClose()
    }

    const sums = [
        ['Subtotal', formatMoney(order.subtotal, currency)],
        order.offerDiscount > 0 && ['Offers', `-${formatMoney(order.offerDiscount, currency)}`],
        order.couponDiscount > 0 && ['Coupon', `-${formatMoney(order.couponDiscount, currency)}`],
        order.deliveryFee > 0 && ['Delivery', formatMoney(order.deliveryFee, currency)],
    ].filter(Boolean)

    return (
        <Drawer
            title="Order details"
            text={`Ordered ${new Date(order.createdAt).toLocaleString()}`}
            onClose={onClose}
            onSubmit={next.length || editsPayment || editsTracking ? save : undefined}
            submitLabel="Save changes"
            saving={saving}
            dirty={dirty}
        >
            <div className="flex items-center justify-between gap-3">
                <p className="truncate text-xs text-slate-400">{order.id}</p>
                <StatusPill value={order.status} />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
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

            <section className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="font-medium text-slate-800">Customer</h3>
                <div className="mt-3 flex items-center gap-3">
                    <Avatar src={user?.image} name={user?.name} size={36} />
                    <div className="min-w-0">
                        <p className="truncate text-slate-800">{user?.name}</p>
                        <a href={`mailto:${user?.email}`} className="block truncate text-green-700 hover:underline">{user?.email}</a>
                    </div>
                </div>
            </section>

            <section className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="font-medium text-slate-800">Ship to</h3>
                <address className="mt-2 not-italic text-slate-600">
                    <p>{address.name}</p>
                    <p>{address.street}</p>
                    <p>{address.city}, {address.state} {address.zip}</p>
                    <p>{address.country}</p>
                    <p className="mt-1"><a href={`tel:${address.phone}`} className="text-green-700 hover:underline">{address.phone}</a></p>
                </address>
            </section>

            <section className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="font-medium text-slate-800">Items</h3>
                <ul className="mt-3 space-y-3">
                    {order.orderItems.map((item) => (
                        <li key={item.id} className="flex items-center gap-3">
                            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                                <ProductImage src={item.image || item.product.images?.[0]} alt={item.product.name} width={48} height={48} className="size-12 object-cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-slate-800">{item.quantity} × {item.product.name}</p>
                                {optionText(item) && <p className="text-xs text-slate-400">{optionText(item)}</p>}
                                {item.offer && <p className="text-xs text-slate-400">{item.offer.name}, was {formatMoney(item.originalPrice, currency)}</p>}
                            </div>
                            <span className="shrink-0 text-slate-800">{formatMoney(item.price * item.quantity, currency)}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-6 space-y-1 border-t border-slate-100 pt-5">
                {sums.map(([label, value]) => <p key={label} className="flex justify-between"><span>{label}</span><span>{value}</span></p>)}
                <p className="flex justify-between font-medium text-slate-800"><span>Total</span><span>{formatMoney(order.total, currency)}</span></p>
                {order.refunded > 0 && <p className="flex justify-between"><span>Refunded</span><span>-{formatMoney(order.refunded, currency)}</span></p>}
                <p className="pt-2">{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Stripe'}{order.isCouponUsed && `, coupon ${order.coupon.code} (${order.coupon.discount}% off)`}</p>
            </section>
        </Drawer>
    )
}

export default OrderDrawer
