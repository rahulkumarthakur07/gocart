'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import ProductImage from "@/components/ProductImage"
import Required from "@/components/Required"
import Drawer, { Fact, drawerField } from "@/components/dashboard/Drawer"
import StatusPill from "@/components/dashboard/StatusPill"
import { api } from "@/lib/api"
import { formatMoney, priceStep } from "@/lib/money"
import { notify } from "@/lib/notify"
import { optionText } from "@/lib/options"
import { can } from "@/lib/permissions"
import { returnReasons } from "@/lib/returns"

const answers = {
    APPROVED: { label: 'Approve', submit: 'Approve return', hint: 'The customer can send the items back. Record the refund once you have them.' },
    REFUNDED: { label: 'Refund', submit: 'Save refund', hint: 'You give the money back yourself, for example in cash or by bank transfer. This only records it.' },
    DECLINED: { label: 'Decline', submit: 'Decline return', hint: 'The customer sees your reason.' },
}

// onSaved gets the return as the API gives it after a change.
const ReturnDrawer = ({ entry, onSaved, onClose }) => {
    const { customer, order } = entry
    const { currency } = order
    const next = !can('orders.write') ? [] : { REQUESTED: ['APPROVED', 'REFUNDED', 'DECLINED'], APPROVED: ['REFUNDED', 'DECLINED'] }[entry.status] || []
    const [answer, setAnswer] = useState(next[0])
    const [reply, setReply] = useState('')
    const [amount, setAmount] = useState(String(entry.suggestedRefund))
    const [restock, setRestock] = useState(entry.reason !== 'DAMAGED')
    const [saving, setSaving] = useState(false)

    const save = async () => {
        setSaving(true)
        const body = { status: answer, reply, ...(answer === 'REFUNDED' && { refundAmount: amount, restock }) }
        const saved = await notify(api(`/api/vendor/returns/${entry.id}`, { method: 'PATCH', body }), 'Saving return...', 'Return updated')
        setSaving(false)
        if (saved) onSaved(saved)
    }

    return (
        <Drawer
            title="Return"
            text={`Asked for ${new Date(entry.createdAt).toLocaleString()}`}
            onClose={onClose}
            onSubmit={answer ? save : undefined}
            submitLabel={answers[answer]?.submit}
            saving={saving}
            dirty={Boolean(reply)}
        >
            <div className="flex items-center justify-between gap-3">
                <p className="truncate text-xs text-slate-400">Order {order.id}</p>
                <StatusPill value={entry.status} />
            </div>

            <ul className="mt-5 space-y-3">
                {entry.items.map((item, index) => (
                    <li key={index} className="flex items-center gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                            <ProductImage src={item.image} alt={item.name} width={48} height={48} className="size-12 object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-slate-800">{item.quantity} × {item.name}</p>
                            {optionText(item) && <p className="text-xs text-slate-400">{optionText(item)}</p>}
                        </div>
                        <span className="shrink-0 text-slate-800">{formatMoney(item.price * item.quantity, currency)}</span>
                    </li>
                ))}
            </ul>

            <dl className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4">
                <Fact label="Reason">{returnReasons[entry.reason]}</Fact>
                {entry.note && <Fact label="Details">{entry.note}</Fact>}
                {entry.reply && <Fact label="Your message">{entry.reply}</Fact>}
                {entry.refundAmount !== null && <Fact label="Refunded">{formatMoney(entry.refundAmount, currency)}{entry.restocked && ', items back in stock'}</Fact>}
            </dl>

            {answer && (
                <section className="mt-6 border-t border-slate-100 pt-5">
                    <h3 className="font-medium text-slate-800">Your answer</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {next.map((value) => (
                            <button key={value} type="button" aria-pressed={value === answer} onClick={() => setAnswer(value)} className={`rounded-lg px-3 py-2 transition ${value === answer ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}>{answers[value].label}</button>
                        ))}
                    </div>
                    <p className="mt-3">{answers[answer].hint}</p>
                    <div className="mt-4 space-y-4">
                        {answer === 'REFUNDED' && (
                            <>
                                <label className="block">Refund ({currency.symbol})<Required />
                                    <input type="number" min="0" max={entry.maxRefund} step={priceStep(currency)} value={amount} onChange={(e) => setAmount(e.target.value)} className={drawerField} required />
                                    <span className="mt-1 block text-xs text-slate-400">The customer paid {formatMoney(order.total, currency)}{order.deliveryFee > 0 && `, with ${formatMoney(order.deliveryFee, currency)} delivery`}.{order.refunded > 0 && ` ${formatMoney(order.refunded, currency)} was refunded before.`}</span>
                                </label>
                                <label className="flex items-center gap-2 text-slate-700">
                                    <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} className="size-4 accent-green-600" /> Put the items back in stock
                                </label>
                            </>
                        )}
                        <label className="block">{answer === 'DECLINED' ? <>Reason<Required /></> : 'Message to the customer'}
                            <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} maxLength={1000} className={`${drawerField} resize-none`} placeholder={answer === 'APPROVED' ? 'How and where to send the items' : ''} required={answer === 'DECLINED'} />
                        </label>
                    </div>
                </section>
            )}

            <section className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="font-medium text-slate-800">Customer</h3>
                <div className="mt-3 flex items-center gap-3">
                    <Avatar src={customer.image} name={customer.name} size={36} />
                    <div className="min-w-0">
                        <p className="truncate text-slate-800">{customer.name}</p>
                        {customer.email && <a href={`mailto:${customer.email}`} className="block truncate text-green-700 hover:underline">{customer.email}</a>}
                        <a href={`tel:${customer.phone}`} className="text-green-700 hover:underline">{customer.phone}</a>
                    </div>
                </div>
            </section>
        </Drawer>
    )
}

export default ReturnDrawer
