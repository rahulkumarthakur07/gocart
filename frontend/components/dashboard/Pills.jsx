export const pillLook = (active) => `inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[19px] border px-3.5 text-sm transition ${active ? 'border-green-700 bg-green-50 font-medium text-green-800' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800'}`

// One choice out of a few, all in view. options: [{ label, value, count }].
const Pills = ({ label, options, value, onChange, className = '' }) => (
    <div role="group" aria-label={label} className={`no-scrollbar flex gap-1.5 overflow-x-auto ${className}`}>
        {options.map((option) => {
            const active = option.value === value
            return (
                <button key={option.value} type="button" aria-pressed={active} onClick={() => onChange(option.value)} className={pillLook(active)}>
                    {option.label}
                    {option.count !== undefined && <span className="text-[13px] tabular-nums">{option.count.toLocaleString()}</span>}
                </button>
            )
        })}
    </div>
)

export default Pills
