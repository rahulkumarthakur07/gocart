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

const StatCards = ({ cards }) => (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
            <div key={card.title} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="flex flex-col gap-2">
                    <p className="text-sm text-slate-500">{card.title}</p>
                    <b className="text-2xl font-semibold text-slate-800">{card.value}</b>
                    {card.change && <Change {...card.change} />}
                </div>
                <card.icon size={18} className="h-10 w-10 shrink-0 rounded-lg bg-green-50 p-2.5 text-green-600" />
            </div>
        ))}
    </div>
)

export default StatCards
