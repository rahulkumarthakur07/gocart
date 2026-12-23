'use client'
import { useState } from 'react'
import { XIcon } from 'lucide-react'
import Required from '@/components/Required'
import { api } from '@/lib/api'
import { notify } from '@/lib/notify'
import { optionText } from '@/lib/options'
import { returnReasons } from '@/lib/returns'

const field = 'mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400'

// items: what returnable() gives. onSaved gets the order as it is now.
const ReturnModal = ({ order, items, onSaved, onClose }) => {

    const [wanted, setWanted] = useState(() => Object.fromEntries(items.map((item) => [item.id, items.length === 1 ? item.left : 0])))
    const [reason, setReason] = useState('')
    const [note, setNote] = useState('')
    const [sending, setSending] = useState(false)

    const chosen = items.filter((item) => wanted[item.id] > 0).map((item) => ({ orderItemId: item.id, quantity: wanted[item.id] }))

    const onSubmit = async (e) => {
        e.preventDefault()
        setSending(true)
        const saved = await notify(api(`/api/orders/${order.id}/returns`, { method: 'POST', body: { items: chosen, reason, note } }), 'Sending...', 'The store will look at your return')
        setSending(false)
        if (!saved) return
        onSaved(saved)
        onClose()
    }

    return (
        <div className='fixed inset-0 z-120 flex items-center justify-center bg-black/10 p-4'>
            <form onSubmit={onSubmit} role='dialog' aria-modal='true' aria-label='Return items' className='bg-white p-8 rounded-lg shadow-lg w-full max-w-md max-h-full overflow-y-auto relative text-left text-sm text-slate-600'>
                <button type='button' onClick={onClose} aria-label='Close' className='absolute top-3 right-3 text-gray-500 hover:text-gray-700'>
                    <XIcon size={20} />
                </button>
                <h2 className='text-xl font-medium mb-1'>Return items</h2>
                <p className='text-slate-400 mb-5'>You can ask until {new Date(order.returnUntil).toLocaleDateString()}. {order.store.name} decides, and arranges the refund with you.</p>
                <p>What do you want to send back?<Required /></p>
                <ul className='mt-2 mb-5 space-y-3'>
                    {items.map((item) => (
                        <li key={item.id} className='flex items-center justify-between gap-4'>
                            <span className='min-w-0'>{item.product.name}{optionText(item) && <span className='block text-xs text-slate-400'>{optionText(item)}</span>}</span>
                            <select value={wanted[item.id]} onChange={(e) => setWanted({ ...wanted, [item.id]: Number(e.target.value) })} aria-label={`How many ${item.product.name}`} className='shrink-0 p-2 border border-gray-300 rounded-md'>
                                {Array.from({ length: item.left + 1 }, (_, n) => <option key={n} value={n}>{n || 'None'}</option>)}
                            </select>
                        </li>
                    ))}
                </ul>
                <label className='block mb-4'>Why?<Required />
                    <select value={reason} onChange={(e) => setReason(e.target.value)} className={field} required>
                        <option value=''>Choose a reason</option>
                        {Object.entries(returnReasons).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                </label>
                <label className='block mb-5'>Details
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} rows='3' maxLength={1000} placeholder='What is wrong with it?' className={field} />
                </label>
                <button disabled={sending || !chosen.length} className='w-full bg-green-500 text-white py-2 rounded-md hover:bg-green-600 transition disabled:opacity-60'>
                    Ask for a return
                </button>
            </form>
        </div>
    )
}

export default ReturnModal
