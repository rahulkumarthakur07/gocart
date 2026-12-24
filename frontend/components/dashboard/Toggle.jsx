const Toggle = ({ checked, onChange, label }) => (
    <label className="relative inline-flex cursor-pointer items-center">
        <input type="checkbox" className="peer sr-only" onChange={onChange} checked={checked} aria-label={label} />
        <span className="h-6 w-10 rounded-xl bg-slate-300 transition-colors duration-150 peer-checked:bg-green-600" />
        <span className="absolute left-[3px] top-[3px] size-[18px] rounded-full bg-white transition-transform duration-150 peer-checked:translate-x-4" />
    </label>
)

export default Toggle
