'use client'

const moneyDelta = (now, before) => {
    if (now == null || before == null) return null
    if (!before) return now ? { text: 'Up from 0', up: true } : null
    const change = Math.round((now - before) / before * 100)
    if (!change) return { text: 'Same', up: null }
    return { text: `${change > 0 ? 'Up' : 'Down'} ${Math.abs(change)}%`, up: change > 0 }
}

// The figures across the top of a sales panel. items: [{ id, label, value, now, before }].
// onPick makes each figure a button that chooses the chart.
const KpiStrip = ({ items, value, onPick, className = '' }) => (
    <div className={`grid grid-cols-2 border-b border-slate-200 md:grid-cols-4 ${className}`}>
        {items.map((item, index) => {
            const Tag = onPick ? 'button' : 'div'
            const pressed = onPick && value === item.id
            const delta = moneyDelta(item.now, item.before)
            return (
                <Tag
                    key={item.id}
                    type={onPick ? 'button' : undefined}
                    aria-pressed={onPick ? pressed : undefined}
                    onClick={onPick ? () => onPick(item.id) : undefined}
                    className={`border-b-[3px] px-5 py-4 text-left ${index % 2 ? 'max-md:border-l-0' : ''} ${index ? 'md:border-l md:border-slate-200' : ''} ${pressed ? 'border-b-green-600' : 'border-b-transparent'} ${onPick ? 'hover:bg-slate-50' : ''} ${index < items.length - 2 ? 'max-md:border-b max-md:border-slate-200' : ''}`}
                >
                    <span className="block text-sm text-slate-500">{item.label}</span>
                    <strong className="mt-0.5 block text-[25px] font-semibold leading-tight tracking-tight text-slate-800 tabular-nums">{item.value}</strong>
                    {delta && <small className={`mt-0.5 block text-[13px] ${delta.up === true ? 'text-green-800' : delta.up === false ? 'text-red-500' : 'text-slate-500'}`}>{delta.text}</small>}
                </Tag>
            )
        })}
    </div>
)

export default KpiStrip
