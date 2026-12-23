'use client'
import { useState } from "react"
import { formatDays, presets, rangeProblem } from "@/lib/range"

const chip = "rounded-lg px-3 py-2 text-sm transition"
const field = "rounded-lg border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-green-400"

// Presets and custom dates. range and onChange come from useRange; `period` is the answer of
// the API, with the days that were counted.
const RangePicker = ({ range, onChange, period, options = presets }) => {
    const [open, setOpen] = useState(Boolean(range.from))
    const [dates, setDates] = useState({ from: range.from || '', to: range.to || '' })
    const [problem, setProblem] = useState(null)
    const today = new Date().toISOString().slice(0, 10)

    const pick = (id) => {
        setOpen(false)
        setProblem(null)
        onChange({ range: id })
    }
    const openCustom = () => {
        // Starts from the days on screen.
        if (!open && period?.from) setDates({ from: period.from, to: period.to })
        setOpen(true)
    }
    const onSubmit = (e) => {
        e.preventDefault()
        const wrong = rangeProblem(dates.from, dates.to)
        setProblem(wrong)
        if (!wrong) onChange(dates)
    }

    const button = (id, label, active, onClick) => (
        <button key={id} type="button" onClick={onClick} aria-pressed={active} className={`${chip} ${active ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}>{label}</button>
    )

    return (
        <div className="text-sm text-slate-500">
            <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                {Object.entries(options).map(([id, label]) => button(id, label, !open && range.range === id, () => pick(id)))}
                {button('custom', 'Custom', open, openCustom)}
                {period?.from && <p className="px-3 py-2 text-slate-400 sm:ml-auto">{formatDays(period.from, period.to)}</p>}
            </div>
            {open && (
                <form onSubmit={onSubmit} noValidate className="mt-3 flex flex-wrap items-end gap-3">
                    {[['from', 'Start date'], ['to', 'End date']].map(([name, label]) => (
                        <label key={name} className="flex flex-col gap-1 max-sm:flex-1">
                            {label}
                            <input type="date" name={name} max={today} value={dates[name]} onChange={(e) => setDates({ ...dates, [name]: e.target.value })} className={field} />
                        </label>
                    ))}
                    <button className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">Apply</button>
                    {problem && <p role="alert" className="w-full text-red-500">{problem}</p>}
                </form>
            )}
        </div>
    )
}

export default RangePicker
