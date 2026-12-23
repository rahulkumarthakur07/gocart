'use client'
import { accessRows, readAndEdit, readOnly, sameAccess, toggleAccess } from "@/lib/ai-access"

// The boxes for what an AI app may do. scopes is the list of names that are ticked.
const AccessPicker = ({ scopes, onChange, salesReports }) => {
    const presets = [
        { label: 'Read only', scopes: readOnly(salesReports) },
        { label: 'Read and edit', scopes: readAndEdit(salesReports) },
    ]
    const preset = presets.find((item) => sameAccess(item.scopes, scopes))

    const box = (row, name, verb) => (
        <input
            type="checkbox"
            checked={scopes.includes(name)}
            onChange={() => onChange(toggleAccess(scopes, name))}
            aria-label={`${verb} ${row.label.toLowerCase()}`}
            className="size-4 accent-green-600"
        />
    )

    return (
        <div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Access">
                {presets.map((item) => (
                    <button key={item.label} type="button" aria-pressed={preset === item} onClick={() => onChange(item.scopes)} className={`rounded-lg px-3 py-2 text-sm transition ${preset === item ? 'bg-green-50 font-medium text-green-700' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                        {item.label}
                    </button>
                ))}
                {!preset && <span className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700">Custom</span>}
            </div>
            <table className="mt-4 w-full text-left text-sm">
                <thead className="text-xs text-slate-400">
                    <tr>
                        <th className="py-2 font-normal">The AI can</th>
                        <th className="w-20 py-2 text-center font-normal">Look up</th>
                        <th className="w-20 py-2 text-center font-normal">Change</th>
                    </tr>
                </thead>
                <tbody>
                    {accessRows.map((row) => {
                        const locked = row.see === 'reports.read' && !salesReports
                        return (
                            <tr key={row.see} className="border-t border-slate-100 align-top">
                                <td className="py-2.5 pr-3 text-slate-800">
                                    {row.label}
                                    {row.does && <span className="block text-xs text-slate-400">Change: {row.does}</span>}
                                    {locked && <span className="block text-xs text-slate-400">Your plan has no sales reports</span>}
                                    {row.warning && <span className={`block text-xs ${scopes.includes(row.see) ? 'text-amber-600' : 'text-slate-400'}`}>{row.warning}</span>}
                                </td>
                                <td className="py-3 text-center">{locked ? <span className="text-slate-300">–</span> : box(row, row.see, 'Look up')}</td>
                                <td className="py-3 text-center">{row.change ? box(row, row.change, 'Change') : <span className="text-slate-300">–</span>}</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
            <p className="mt-3 text-xs text-slate-400">It can never delete anything, cancel orders, or open your billing, staff or settings.</p>
        </div>
    )
}

export default AccessPicker
