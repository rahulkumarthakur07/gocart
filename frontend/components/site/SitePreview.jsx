'use client'
import { useEffect, useRef, useState } from "react"
import { XIcon } from "lucide-react"
import DeviceToggle from "./DeviceToggle"
import NewTabButton from "./NewTabButton"
import SiteFrame from "./SiteFrame"
import StoreSite from "./StoreSite"

// A page as shoppers would see it, over the whole window. Only the person who opened it sees it.
const SitePreview = ({ title, store, page, onClose }) => {
    const dialog = useRef(null)
    const [device, setDevice] = useState(() => window.innerWidth < 640 ? 'mobile' : 'desktop')

    useEffect(() => {
        if (!dialog.current.open) dialog.current.showModal()
    }, [])

    return (
        <dialog ref={dialog} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }} className="h-dvh max-h-none w-screen max-w-none bg-white text-sm text-slate-500">
            <div className="flex h-full flex-col">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2">
                    <p className="min-w-0 truncate font-medium text-slate-800">{title}</p>
                    <div className="flex items-center gap-3">
                        <DeviceToggle device={device} onChange={setDevice} />
                        <NewTabButton title={title} store={store} page={page} />
                        <button type="button" onClick={onClose} aria-label="Close preview" className="rounded-lg p-2 text-slate-500 hover:bg-slate-50"><XIcon size={18} /></button>
                    </div>
                </div>
                <SiteFrame device={device} className="flex-1"><StoreSite store={store} page={page} /></SiteFrame>
            </div>
        </dialog>
    )
}

export default SitePreview
