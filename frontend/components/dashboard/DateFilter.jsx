'use client'
import { useEffect, useRef, useState } from "react"
import { CalendarIcon, ChevronDownIcon } from "lucide-react"
import { formatDays } from "@/lib/range"

const control = "h-[42px] rounded-[10px] border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none"
const field = "w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-green-400"
const day = (value) => new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

const labelOf = (after, before) => {
    if (after && before) return formatDays(after, before)
    if (after) return `From ${day(after)}`
    if (before) return `Until ${day(before)}`
    return 'Date'
}

// One control for a list. It opens the From and To dates, like the custom range on Home.
const DateFilter = ({ after = '', before = '', onChange }) => {
    const [open, setOpen] = useState(false)
    const [dates, setDates] = useState({ after, before })
    const [problem, setProblem] = useState(null)
    const menu = useRef(null)

    useEffect(() => {
        if (!open) return
        const close = (event) => {
            if (!menu.current?.contains(event.target)) setOpen(false)
        }
        const onKey = (event) => {
            if (event.key === 'Escape') setOpen(false)
        }
        document.addEventListener('mousedown', close)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', close)
            document.removeEventListener('keydown', onKey)
        }
    }, [open])

    const toggle = () => {
        setDates({ after, before })
        setProblem(null)
        setOpen(!open)
    }

    const apply = (event) => {
        event.preventDefault()
        if (dates.after && dates.before && dates.before < dates.after) {
            setProblem('The end date cannot be before the start date')
            return
        }
        setOpen(false)
        onChange({ after: dates.after, before: dates.before })
    }

    const chosen = Boolean(after || before)

    return (
        <div ref={menu} className="relative">
            <button type="button" onClick={toggle} aria-haspopup="dialog" aria-expanded={open} className={`${control} inline-flex items-center gap-2 ${chosen ? 'text-slate-800' : ''}`}>
                <CalendarIcon size={16} aria-hidden="true" />
                <span className="max-w-52 truncate">{labelOf(after, before)}</span>
                <ChevronDownIcon size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <form onSubmit={apply} noValidate role="dialog" aria-label="Dates" className="absolute left-0 top-full z-30 mt-2 w-72 rounded-xl border border-slate-100 bg-white p-4 shadow-lg">
                    <div className="grid grid-cols-2 gap-3">
                        {[['after', 'From'], ['before', 'To']].map(([name, title]) => (
                            <label key={name} className="flex min-w-0 flex-col gap-1 text-xs">
                                {title}
                                <input type="date" name={name} value={dates[name]} onChange={(e) => setDates({ ...dates, [name]: e.target.value })} className={field} />
                            </label>
                        ))}
                    </div>
                    {problem && <p role="alert" className="mt-3 text-xs text-red-500">{problem}</p>}
                    <div className="mt-4 flex gap-2">
                        {chosen && <button type="button" onClick={() => { setOpen(false); onChange({ after: '', before: '' }) }} className="h-9 flex-1 rounded-lg border border-slate-200 text-sm text-slate-700 hover:bg-slate-50">Clear</button>}
                        <button className="h-9 flex-1 rounded-lg bg-green-700 px-4 text-sm font-medium text-white hover:bg-green-800">Apply</button>
                    </div>
                </form>
            )}
        </div>
    )
}

export default DateFilter
