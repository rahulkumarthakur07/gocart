'use client'
import { useState } from "react"
import dynamic from "next/dynamic"
import { MapPinIcon } from "lucide-react"

const LocationDialog = dynamic(() => import("./LocationDialog"), { ssr: false })

// Shows where a store is. Nothing if its owner did not say.
const ViewLocation = ({ store, className = '' }) => {
    const [open, setOpen] = useState(false)
    if (!store.location) return null

    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className={`inline-flex items-center gap-2 ${className}`}><MapPinIcon size={16} className="shrink-0" /> View location</button>
            {open && <LocationDialog title={store.name} text={store.address} location={store.location} onClose={() => setOpen(false)} />}
        </>
    )
}

export default ViewLocation
