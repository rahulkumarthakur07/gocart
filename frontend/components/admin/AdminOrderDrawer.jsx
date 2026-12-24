'use client'
import { useState } from "react"
import Drawer, { Fact } from "@/components/dashboard/Drawer"
import OrderFacts from "@/components/dashboard/OrderFacts"
import StatusPill from "@/components/dashboard/StatusPill"
import Link from "@/components/Link"
import { api } from "@/lib/api"
import { useLoaded } from "@/lib/loaded"
import { notify } from "@/lib/notify"

// An order as the admin sees it. The store ships it; the admin can stop it before that.
const AdminOrderDrawer = ({ id, onClose }) => {
    const { data: order, failed } = useLoaded(`/api/admin/orders/${id}`)
    const [saving, setSaving] = useState(false)

    const cancel = async () => {
        if (!confirm('Cancel this order? The items go back into stock, and the customer gets an email.')) return
        setSaving(true)
        const done = await notify(api(`/api/admin/orders/${id}/cancel`, { method: 'POST' }), 'Cancelling order...', 'Order cancelled')
        setSaving(false)
        if (done) onClose()
    }

    return (
        <Drawer
            title="Order details"
            text={order && `Ordered ${new Date(order.createdAt).toLocaleString()}`}
            onClose={onClose}
            saving={saving}
            footer={order && ['ORDER_PLACED', 'PROCESSING'].includes(order.status) && (
                <button type="button" disabled={saving} onClick={cancel} className="rounded-lg bg-red-50 px-4 py-2 font-medium text-red-600 hover:bg-red-100 disabled:opacity-60">Cancel order</button>
            )}
        >
            {!order ? <p className="py-20 text-center text-slate-400">{failed || 'Loading...'}</p> : (
                <>
                    <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-xs text-slate-400">{order.id}</p>
                        <StatusPill value={order.status} />
                    </div>
                    <dl className="mt-5 grid grid-cols-2 gap-4">
                        <Fact label="Store"><Link href={`/b/${order.store.username}`} className="text-green-700 hover:underline">{order.store.name}</Link></Fact>
                        <Fact label="Payment">{order.isPaid ? 'Paid' : 'Not paid'}</Fact>
                        {order.courier && <Fact label="Courier">{order.courier}</Fact>}
                        {order.trackingNumber && <Fact label="Tracking number">{order.trackingNumber}</Fact>}
                    </dl>
                    {order.returns.some(({ status }) => status !== 'WITHDRAWN') && (
                        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-700">The customer asked for a return. <Link href={`/admin/returns?q=${order.id}`} className="font-medium underline">See returns</Link></p>
                    )}
                    <OrderFacts order={order} />
                </>
            )}
        </Drawer>
    )
}

export default AdminOrderDrawer
