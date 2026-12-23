'use client'
import { useState } from "react"
import Drawer from "@/components/dashboard/Drawer"
import StatusPill from "@/components/dashboard/StatusPill"
import TrackingFields, { trackingChanged, trackingOf } from "@/components/store/TrackingFields"
import { formatMoney } from "@/lib/money"
import { optionText } from "@/lib/options"

// step is what happens next: { status, label }, or undefined once the order is delivered.
// onMove and onTrack get what is known about the courier. Staff who
// only ship get no prices from the API, so totals are left out for them.
const ShipmentDrawer = ({ order, step, saving, onMove, onTrack, onClose }) => {
    const { address, currency } = order
    const [tracking, setTracking] = useState(() => trackingOf(order))
    const newTracking = trackingChanged(order, tracking)
    const shipped = ['SHIPPED', 'DELIVERED'].includes(order.status)
    const seesTotals = order.total !== undefined
    const sums = seesTotals ? [
        ['Subtotal', formatMoney(order.subtotal, currency)],
        order.offerDiscount > 0 && ['Offers', `-${formatMoney(order.offerDiscount, currency)}`],
        order.couponDiscount > 0 && ['Coupon', `-${formatMoney(order.couponDiscount, currency)}`],
        order.deliveryFee > 0 && ['Delivery', formatMoney(order.deliveryFee, currency)],
    ].filter(Boolean) : []

    return (
        <Drawer
            title={address.name}
            text={`Ordered ${new Date(order.createdAt).toLocaleDateString()}`}
            onClose={onClose}
            saving={saving}
            dirty={newTracking}
            {...(shipped && newTracking
                ? { onSubmit: () => onTrack(tracking), submitLabel: 'Save tracking' }
                : step && { onSubmit: () => onMove(tracking), submitLabel: step.label })}
        >
            <div className="flex items-center justify-between gap-3">
                <p className="truncate text-xs text-slate-400">{order.id}</p>
                <StatusPill value={order.status} />
            </div>

            {(shipped || step?.status === 'SHIPPED') && <TrackingFields value={tracking} onChange={setTracking} disabled={saving} />}

            <section className="mt-5">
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
                        <li key={item.id} className="flex justify-between gap-3">
                            <div>
                                <p className="text-slate-800">{item.quantity} × {item.product.name}</p>
                                {optionText(item) && <p className="text-xs text-slate-400">{optionText(item)}</p>}
                            </div>
                            {seesTotals && <span className="shrink-0">{formatMoney(item.price * item.quantity, currency)}</span>}
                        </li>
                    ))}
                </ul>
            </section>

            {seesTotals && (
                <section className="mt-6 space-y-1 border-t border-slate-100 pt-5">
                    {sums.map(([label, value]) => <p key={label} className="flex justify-between"><span>{label}</span><span>{value}</span></p>)}
                    <p className="flex justify-between font-medium text-slate-800"><span>Total</span><span>{formatMoney(order.total, currency)}</span></p>
                    <p className="pt-2">{order.isPaid ? `Paid (${order.paymentMethod})` : order.paymentMethod === 'COD' ? 'Cash on delivery, not paid yet' : `Not paid yet (${order.paymentMethod})`}</p>
                </section>
            )}
        </Drawer>
    )
}

export default ShipmentDrawer
