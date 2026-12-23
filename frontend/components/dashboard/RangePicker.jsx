'use client'
import { useEffect, useRef, useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { formatDays, presets, rangeProblem } from "@/lib/range"

const chip = "rounded-lg px-3 py-2 text-sm transition"
const field = "w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-green-400"

// Presets, and custom dates in a menu. range and onChange come from useRange; `period` is the
// answer of the API, with the days that were counted.
const RangePicker = ({ range, onChange, period, options = presets }) => {
    const [open, setOpen] = useState(false)
    const [dates, setDates] = useState({ from: '', to: '' })
    const [problem, setProblem] = useState(null)
    const menu = useRef(null)
    const today = new Date().toISOString().slice(0, 10)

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
        // Starts from the days on screen.
        const { from, to } = range.from ? range : period || {}
        setDates({ from: from || '', to: to || '' })
        setProblem(null)
        setOpen(!open)
    }
    const onSubmit = (e) => {
        e.preventDefault()
        const wrong = rangeProblem(dates.from, dates.to)
        setProblem(wrong)
        if (wrong) return
        setOpen(false)
        onChange(dates)
    }

    const look = (active) => `${chip} ${active ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`

    return (
        <div className="relative flex flex-wrap items-center gap-1 text-sm text-slate-500 sm:gap-2">
            {Object.entries(options).map(([id, label]) => (
                <button key={id} type="button" onClick={() => onChange({ range: id })} aria-pressed={range.range === id} className={look(range.range === id)}>{label}</button>
            ))}
            {/* On a phone the menu is as wide as the page, so it hangs from the row instead. */}
            <div ref={menu} className="sm:relative">
                <button type="button" onClick={toggle} aria-pressed={Boolean(range.from)} aria-haspopup="dialog" aria-expanded={open} className={`${look(range.from)} inline-flex items-center gap-1 ${open && !range.from ? 'bg-slate-50' : ''}`}>
                    Custom <ChevronDownIcon size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                    <form onSubmit={onSubmit} noValidate role="dialog" aria-label="Custom dates" className="absolute left-0 top-full z-30 mt-2 w-full rounded-xl border border-slate-100 bg-white p-4 shadow-lg sm:w-80">
                        <div className="grid grid-cols-2 gap-3">
                            {[['from', 'From'], ['to', 'To']].map(([name, label]) => (
                                <label key={name} className="flex min-w-0 flex-col gap-1 text-xs">
                                    {label}
                                    <input type="date" name={name} max={today} value={dates[name]} onChange={(e) => setDates({ ...dates, [name]: e.target.value })} className={`${field} text-sm`} />
                                </label>
                            ))}
                        </div>
                        {problem && <p role="alert" className="mt-3 text-xs text-red-500">{problem}</p>}
                        <button className="mt-4 w-full rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">Apply</button>
                    </form>
                )}
            </div>
            {period?.from && <p className="px-3 py-2 text-slate-400 sm:ml-auto">{formatDays(period.from, period.to)}</p>}
        </div>
    )
}

export default RangePicker
