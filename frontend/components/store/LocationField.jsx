'use client'
import { useState } from "react"
import dynamic from "next/dynamic"
import { CheckIcon, MapPinIcon } from "lucide-react"

const LocationDialog = dynamic(() => import("@/components/LocationDialog"), { ssr: false })

// Picks the place of the store on a map: { lat, lng }, or null.
const LocationField = ({ value, onChange }) => {
    const [open, setOpen] = useState(false)

    return (
        <div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 transition hover:bg-slate-200"><MapPinIcon size={16} className="text-green-600" /> {value ? 'Change location' : 'Select location'}</button>
                {value && <>
                    <span className="inline-flex items-center gap-1.5 text-green-700"><CheckIcon size={16} /> Location selected</span>
                    <button type="button" onClick={() => onChange(null)} className="text-red-500 hover:text-red-800">Remove</button>
                </>}
            </div>
            <p className="mt-1.5 text-xs text-slate-400">Optional. With it, shoppers can open a map from your store page.</p>
            {open && <LocationDialog title="Where is your store?" text="Tap the map to put the pin there. You can also drag it." location={value} onPick={(location) => { onChange(location); setOpen(false) }} onClose={() => setOpen(false)} />}
        </div>
    )
}

export default LocationField
