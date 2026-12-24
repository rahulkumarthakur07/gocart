'use client'
import { MonitorIcon, SmartphoneIcon, TabletIcon } from "lucide-react"

const DeviceToggle = ({ device, onChange }) => (
    <div className="flex gap-1">
        {[['desktop', 'Desktop', MonitorIcon], ['tablet', 'Tablet', TabletIcon], ['mobile', 'Mobile', SmartphoneIcon]].map(([id, label, Icon]) => (
            <button key={id} type="button" title={label} aria-label={label} aria-pressed={device === id} onClick={() => onChange(id)} className={`rounded-lg p-2 transition ${device === id ? 'bg-green-50 text-green-700' : 'text-slate-500 hover:bg-slate-100'}`}>
                <Icon size={18} />
            </button>
        ))}
    </div>
)

export default DeviceToggle
