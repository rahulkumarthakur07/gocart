'use client'
import { useState } from "react"
import toast from "react-hot-toast"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import { stockChanges, stockIsValid, stockRows } from "./StockFields"

// The stock of a product without options, changed in its row. Enter saves, Escape goes back.
const QuickStock = ({ product }) => {
    const [values, setValues] = useState({})
    const [saving, setSaving] = useState(false)
    const rows = stockRows(product)
    const dirty = Object.keys(stockChanges(rows, values)).length > 0

    const save = async (e) => {
        e.preventDefault()
        if (!stockIsValid(rows, values)) return toast.error('Enter a whole number, 0 or more')
        if (!dirty) return
        setSaving(true)
        const saved = await notify(
            api(`/api/vendor/inventory/${product.id}`, { method: 'PATCH', body: stockChanges(rows, values) }),
            'Updating stock...', 'Stock updated',
        )
        setSaving(false)
        if (saved) setValues({})
    }

    return (
        <form onSubmit={save} noValidate className="flex items-center gap-2">
            <input
                type="number"
                min="0"
                step="1"
                aria-label={`Stock of ${product.name}`}
                value={values[''] ?? String(product.quantity)}
                onChange={(e) => setValues({ '': e.target.value })}
                onKeyDown={(e) => e.key === 'Escape' && setValues({})}
                disabled={saving}
                className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 tabular-nums text-slate-800 outline-none focus:border-green-600"
            />
            {dirty && <button disabled={saving} className="rounded-lg bg-green-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-800 disabled:opacity-60">Save</button>}
        </form>
    )
}

export default QuickStock
