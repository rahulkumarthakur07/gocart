'use client'
import { drawerField } from "@/components/dashboard/Drawer"
import Required from "@/components/Required"

// Stock of a product, one number per option, or a single one without colors and sizes.
// rows: [{ key, label, hex, was }]. values holds what was typed, by key.
const StockFields = ({ rows, values, onChange, disabled }) => {
    const value = (row) => values[row.key] ?? String(row.was)
    const total = rows.reduce((sum, row) => sum + (Number(value(row)) || 0), 0)

    return (
        <div>
            <div className="space-y-3">
                {rows.map((row) => {
                    const change = Number(value(row)) - row.was
                    return (
                        <label key={row.key} className={row.key ? 'flex items-center justify-between gap-3' : 'block'}>
                            <span className="flex min-w-0 items-center gap-2">
                                {row.hex && <span className="h-4 w-4 shrink-0 rounded-full border border-slate-200" style={{ backgroundColor: row.hex }} />}
                                <span className="truncate text-slate-700">{row.label}{!row.key && !disabled && <Required />}</span>
                                {row.was > 0 && change !== 0 && <span className="shrink-0 text-xs text-slate-400">{change > 0 ? `+${change}` : change}</span>}
                            </span>
                            <input type="number" min="0" step="1" required value={value(row)} disabled={disabled} onChange={(e) => onChange({ ...values, [row.key]: e.target.value })} className={row.key ? `${drawerField} mt-0 max-w-28` : drawerField} />
                        </label>
                    )
                })}
            </div>
            {rows.length > 1 && <p className="mt-3 border-t border-slate-100 pt-3 text-right">Total <span className="font-medium text-slate-800">{total}</span></p>}
        </div>
    )
}

// The rows of a saved product, for StockFields and stockChanges.
export function stockRows({ colors, sizes, variants, quantity }) {
    if (!variants.length) return [{ key: '', label: 'Quantity in stock', was: quantity }]
    return (colors.length ? colors : [null]).flatMap((color) => (sizes.length ? sizes : [null]).map((size) => ({
        key: `${color?.id ?? ''}|${size ?? ''}`,
        label: [color?.name, size].filter(Boolean).join(' / '),
        hex: color?.hex,
        color: color?.name ?? null,
        size,
        was: variants.find((variant) => variant.colorId === (color?.id ?? null) && variant.size === size)?.quantity ?? 0,
    })))
}

export const stockIsValid = (rows, values) => rows.every((row) => /^\d+$/.test(values[row.key] ?? String(row.was)))

// What to send to the API: the differences, so stock sold while the sidebar was open is not
// put back. A product without options has one row and uses adjust.
export function stockChanges(rows, values) {
    const changes = rows
        .map((row) => ({ row, adjust: Number(values[row.key] ?? row.was) - row.was }))
        .filter(({ adjust }) => adjust !== 0)
    if (rows.length === 1 && !rows[0].key) return changes.length ? { adjust: changes[0].adjust } : {}
    return changes.length ? { stock: changes.map(({ row, adjust }) => ({ color: row.color, size: row.size, adjust })) } : {}
}

export default StockFields
