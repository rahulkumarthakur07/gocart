'use client'

const StatCards = ({ cards }) => (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
            <div key={card.title} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="flex flex-col gap-2">
                    <p className="text-sm text-slate-500">{card.title}</p>
                    <b className="text-2xl font-semibold text-slate-800">{card.value}</b>
                </div>
                <card.icon size={18} className="h-10 w-10 rounded-lg bg-violet-50 p-2.5 text-violet-600" />
            </div>
        ))}
    </div>
)

export default StatCards
