'use client'
import { ChevronLeft, ChevronRight } from "lucide-react"
import { SIZES } from "@/lib/list"

// The first and last page, and those around the current one. A 0 is a gap: 1 … 4 5 6 … 100.
export const pageNumbers = (page, count) => Array.from({ length: count }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === count || Math.abs(number - page) <= 1 || (page === 1 && number === 3))
    .flatMap((number, index, all) => index && number - all[index - 1] > 1 ? [0, number] : [number])

// size is how many rows a page shows, and sizes what can be chosen.
const DashboardPagination = ({ page, pageCount, onPage, size, onSize, sizes = SIZES }) => {
    return (
        <nav aria-label="Pages" className="flex flex-wrap items-center justify-end gap-1 border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <label className="mr-auto flex items-center gap-2">
                Rows per page
                <select value={size} onChange={(e) => onSize(Number(e.target.value))} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 outline-none focus:border-green-400">
                    {sizes.map((number) => <option key={number} value={number}>{number}</option>)}
                </select>
            </label>
            <button
                type="button"
                onClick={() => onPage(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
                <ChevronLeft size={16} /> Previous
            </button>
            {pageNumbers(page, pageCount).map((item, index) => item ? (
                <button
                    key={index}
                    type="button"
                    onClick={() => onPage(item)}
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? 'page' : undefined}
                    className={`min-w-8 rounded-md px-2.5 py-1 ${item === page ? 'bg-slate-100 font-medium text-slate-800' : 'hover:bg-slate-50'}`}
                >
                    {item}
                </button>
            ) : <span key={index} aria-hidden="true" className="px-1">…</span>)}
            <button
                type="button"
                onClick={() => onPage(page + 1)}
                disabled={page >= pageCount}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
                Next <ChevronRight size={16} />
            </button>
        </nav>
    )
}

export const paginate = (items, page, pageSize = 8) => {
    const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
    const current = Math.min(Math.max(page, 1), pageCount)
    return {
        page: current,
        pageCount,
        items: items.slice((current - 1) * pageSize, current * pageSize),
    }
}

export default DashboardPagination
