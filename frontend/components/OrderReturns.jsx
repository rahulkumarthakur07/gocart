'use client'
import { useState } from 'react'
import ReturnModal from './ReturnModal'
import { api } from '@/lib/api'
import { formatMoney } from '@/lib/money'
import { notify } from '@/lib/notify'
import { returnable } from '@/lib/returns'

const texts = {
    REQUESTED: () => 'Return requested',
    APPROVED: () => 'Return approved',
    DECLINED: () => 'Return declined',
    REFUNDED: ({ refundAmount }, currency) => refundAmount > 0 ? `Refunded ${formatMoney(refundAmount, currency)}` : 'Return settled',
}

// The returns of an order in My Orders, and the button to ask for one.
const OrderReturns = ({ order, onChange, className = '' }) => {

    const [asking, setAsking] = useState(false)
    const items = returnable(order)
    const shown = order.returns.filter(({ status }) => status !== 'WITHDRAWN')
    if (!items.length && !shown.length) return null

    const withdraw = async (id) => {
        if (!confirm('Withdraw this return?')) return
        const saved = await notify(api(`/api/orders/${order.id}/returns/${id}/withdraw`, { method: 'PATCH' }), 'Withdrawing...', 'Return withdrawn')
        if (saved) onChange(saved)
    }

    return (
        <div className={`space-y-2 text-center text-xs ${className}`}>
            {shown.map((entry) => (
                <div key={entry.id}>
                    <p className="font-medium text-slate-600">{texts[entry.status](entry, order.currency)}</p>
                    {entry.reply && <p className="mx-auto max-w-52 break-words">{entry.reply}</p>}
                    {entry.status === 'REQUESTED' && <button onClick={() => withdraw(entry.id)} className="text-red-500 hover:text-red-800 transition">Withdraw</button>}
                </div>
            ))}
            {items.length > 0 && <button onClick={() => setAsking(true)} className="text-sm text-green-600 hover:text-green-800 transition">Return items</button>}
            {asking && <ReturnModal order={order} items={items} onSaved={onChange} onClose={() => setAsking(false)} />}
        </div>
    )
}

export default OrderReturns
