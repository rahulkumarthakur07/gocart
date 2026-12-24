'use client'
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"
import { formatDays } from "@/lib/range"

// How a figure moved since the period before: { now, before, from, to }.
const Change = ({ now, before, from, to }) => {
    const same = now === before
    const Icon = now > before ? ArrowUpIcon : ArrowDownIcon
    const percent = before ? Math.round(Math.abs(now - before) / before * 100) : null
    return (
        <p className="flex flex-wrap items-center gap-1 text-xs text-slate-400">
            {!same && (
                <span className={`flex items-center gap-0.5 font-medium ${now > before ? 'text-green-700' : 'text-amber-600'}`}>
                    <Icon size={14} aria-label={now > before ? 'Up' : 'Down'} />{percent === null ? 'from 0' : `${percent}%`}
                </span>
            )}
            {same ? 'Same as' : 'vs'} {formatDays(from, to)}
        </p>
    )
}

// `className` has the columns, for a place that is narrower than the page.
const StatCards = ({ cards, className = 'grid-cols-2 xl:grid-cols-4' }) => (
    <div className={`grid gap-3 sm:gap-4 ${className}`}>
        {cards.map((card) => (
            <div key={card.title} className="flex min-w-0 items-start justify-between gap-2 rounded-xl border border-slate-100 bg-white p-4 sm:p-5">
                <div className="flex min-w-0 flex-col gap-1.5">
                    <p className="text-sm text-slate-500">{card.title}</p>
                    <b className="text-xl font-semibold tabular-nums text-slate-800 sm:text-2xl">{card.value}</b>
                    {card.change && <Change {...card.change} />}
                </div>
                <card.icon size={18} className="size-9 shrink-0 rounded-lg bg-green-50 p-2 text-green-700 max-sm:hidden" />
            </div>
        ))}
    </div>
)

export default StatCards
