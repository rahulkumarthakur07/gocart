'use client'
import { useEffect } from "react"
import { X } from "lucide-react"

const IntegrationDrawer = ({ title, onClose, children }) => {
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
    }, [onClose])

    return (
        <div className="fixed inset-0 z-50">
            <button className="absolute inset-0 bg-slate-900/20" onClick={onClose} aria-label="Close integration" />
            <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <h2 className="text-lg font-medium text-slate-800">{title}</h2>
                    <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-50" aria-label="Close">
                        <X size={18} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
            </aside>
        </div>
    )
}

export default IntegrationDrawer
