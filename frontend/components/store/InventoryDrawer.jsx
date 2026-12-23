'use client'
import { useState } from "react"
import toast from "react-hot-toast"
import Drawer, { drawerField } from "@/components/dashboard/Drawer"
import StockFields, { stockChanges, stockIsValid, stockRows } from "./StockFields"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import Required from "@/components/Required"

const InventoryDrawer = ({ product, onClose, onSaved }) => {
    const [values, setValues] = useState({})
    const [threshold, setThreshold] = useState(String(product.lowStockThreshold))
    const [saving, setSaving] = useState(false)

    const rows = stockRows(product)
    const changes = stockChanges(rows, values)
    const dirty = Object.keys(changes).length > 0 || threshold !== String(product.lowStockThreshold)

    const save = async () => {
        if (!stockIsValid(rows, values) || !/^\d+$/.test(threshold)) return toast.error('Enter whole numbers, 0 or more')
        if (!dirty) return onClose()
        setSaving(true)
        const saved = await notify(
            api(`/api/vendor/inventory/${product.id}`, { method: 'PATCH', body: { ...changes, lowStockThreshold: threshold } }),
            'Updating stock...', 'Stock updated',
        )
        setSaving(false)
        if (saved) onSaved(saved)
    }

    return (
        <Drawer title={product.name} text={product.sku ? `SKU ${product.sku}` : 'Stock'} onClose={onClose} onSubmit={save} saving={saving} dirty={dirty}>
            {rows.length > 1 && <p className="mb-3 font-medium text-slate-800">Quantity in stock<Required /></p>}
            <StockFields rows={rows} values={values} onChange={setValues} />
            <label className="mt-6 block">
                Low stock level<Required />
                <input type="number" min="0" step="1" required value={threshold} onChange={(e) => setThreshold(e.target.value)} className={drawerField} />
                <span className="mt-1 block text-xs text-slate-400">The product counts as low when its total stock is at or below this.</span>
            </label>
        </Drawer>
    )
}

export default InventoryDrawer
