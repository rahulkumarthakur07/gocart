'use client'

const Toggle = ({ checked, onChange, label }) => (
    <label className="relative inline-flex items-center cursor-pointer text-gray-900">
        <input type="checkbox" className="sr-only peer" onChange={onChange} checked={checked} aria-label={label} />
        <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
        <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
    </label>
)

export default Toggle
