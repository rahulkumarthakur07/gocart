'use client'
import { ChevronLeft, ChevronRight } from "lucide-react"

const DashboardPagination = ({ page, pageCount, onPage }) => {
    const pages = Array.from({ length: pageCount }, (_, index) => index + 1)

    return (
        <div className="flex flex-wrap items-center justify-end gap-1 border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <button
                type="button"
                onClick={() => onPage(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
                <ChevronLeft size={16} /> Previous
            </button>
            {pages.map((item) => (
                <button
                    key={item}
                    type="button"
                    onClick={() => onPage(item)}
                    className={`min-w-8 rounded-md px-2.5 py-1 ${item === page ? 'bg-slate-100 font-medium text-slate-800' : 'hover:bg-slate-50'}`}
                >
                    {item}
                </button>
            ))}
            <button
                type="button"
                onClick={() => onPage(page + 1)}
                disabled={page >= pageCount}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-slate-50 disabled:opacity-40"
            >
                Next <ChevronRight size={16} />
            </button>
        </div>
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
