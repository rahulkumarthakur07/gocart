'use client'
import { Search } from "lucide-react"
import { useState } from "react"
import DashboardPagination, { paginate } from "./DashboardPagination"

const control = "rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600 outline-none"

// The day of a date in local time, as a date input writes it.
const localDay = (value) => {
    const date = new Date(value)
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

const passes = (filter, value, item) => {
    if (!value) return true
    if (filter.date) {
        const day = localDay(filter.date(item))
        return (!value.from || day >= value.from) && (!value.to || day <= value.to)
    }
    return filter.options.find((option) => option.label === value)?.test(item) ?? true
}

// Records table used by the dashboard pages: count, filters, search, header, rows and pagination.
// columns: [{ label, className }]. searchText(item) returns the text to search in.
// filters: [{ label, options: [{ label, test(item) }] }] for a select, where the label is the
// choice that shows everything, or [{ label, date(item) }] for a from and to date.
const TableCard = ({ items, noun, columns, searchText, renderRow, empty, action, filters = [] }) => {
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)
    const [chosen, setChosen] = useState({})

    const choose = (label, value) => {
        setChosen((current) => ({ ...current, [label]: value }))
        setPage(1)
    }
    const active = Object.values(chosen).some((value) => value && (typeof value === 'string' || value.from || value.to))

    const term = query.trim().toLowerCase()
    const filtered = items.filter((item) =>
        (!term || searchText(item).toLowerCase().includes(term)) && filters.every((filter) => passes(filter, chosen[filter.label], item)))
    const paged = paginate(filtered, page, 8)

    return (
        <div className="overflow-hidden rounded-xl border border-slate-100 text-slate-500">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <p className="text-sm text-slate-500">{filtered.length} {noun}</p>
                <div className="flex flex-wrap items-center gap-3">
                    {filters.map((filter) => filter.date ? (
                        <div key={filter.label} className="flex items-center gap-2 text-sm">
                            {['from', 'to'].map((end) => (
                                <label key={end} className="flex items-center gap-2 capitalize">
                                    {end}
                                    <input type="date" aria-label={`${filter.label} ${end}`} value={chosen[filter.label]?.[end] || ''} onChange={(e) => choose(filter.label, { ...chosen[filter.label], [end]: e.target.value })} className={control} />
                                </label>
                            ))}
                        </div>
                    ) : (
                        <select key={filter.label} aria-label={filter.label} value={chosen[filter.label] || ''} onChange={(e) => choose(filter.label, e.target.value)} className={`max-w-48 ${control}`}>
                            <option value="">{filter.label}</option>
                            {filter.options.map(({ label }) => <option key={label} value={label}>{label}</option>)}
                        </select>
                    ))}
                    {active && <button type="button" onClick={() => { setChosen({}); setPage(1) }} className="text-sm font-medium text-green-700 hover:underline">Clear</button>}
                    <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-400">
                        <Search size={16} />
                        <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Search" className="w-full bg-transparent text-slate-700 outline-none" />
                    </label>
                    {action}
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-50/80 text-slate-500">
                        <tr>
                            {columns.map((column) => (
                                <th key={column.label} className={`px-4 py-3 text-left font-medium ${column.className || ''}`}>{column.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paged.items.map(renderRow)}
                        {!paged.items.length && (
                            <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">{items.length ? `No ${noun} match your search or filters` : empty}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
        </div>
    )
}

export default TableCard
