'use client'
import { Search } from "lucide-react"
import { useState } from "react"
import DashboardPagination, { paginate } from "./DashboardPagination"

// Records table used by the dashboard pages: count, search, header, rows and pagination.
// columns: [{ label, className }]. searchText(item) returns the text to search in.
const TableCard = ({ items, noun, columns, searchText, renderRow, empty, action }) => {
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    const term = query.trim().toLowerCase()
    const filtered = term ? items.filter((item) => searchText(item).toLowerCase().includes(term)) : items
    const paged = paginate(filtered, page, 8)

    return (
        <div className="overflow-hidden rounded-xl border border-slate-100 text-slate-500">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <p className="text-sm text-slate-500">{filtered.length} {noun}</p>
                <div className="flex items-center gap-3">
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
                            <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">{empty}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
        </div>
    )
}

export default TableCard
