'use client'
import { Bell } from "lucide-react"
import Link from "@/components/Link"
import { usePopover } from "@/lib/popover"
import { Count } from "./SectionTabs"

// What is waiting for the seller, from every page. items: [{ label, count, href }].
const WaitingMenu = ({ items }) => {
    const { open, setOpen, root } = usePopover()
    const waiting = items.filter(({ count }) => count > 0)
    const total = waiting.reduce((sum, { count }) => sum + count, 0)

    return (
        <div ref={root} className="relative">
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={total ? `${total} waiting for you` : 'Waiting for you'} className="relative inline-flex rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800">
                <Bell size={18} />
                <Count value={total} className="absolute -right-0.5 -top-0.5" />
            </button>
            {open && (
                <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-100 bg-white py-1 text-sm shadow-lg">
                    <p className="px-4 pb-1 pt-2 font-medium text-slate-800">Waiting for you</p>
                    {waiting.map(({ label, count, href }) => (
                        <Link key={label} href={href} onClick={() => setOpen(false)} className="flex items-center justify-between gap-3 px-4 py-2 text-slate-600 hover:bg-slate-50">
                            {label} <span className="font-medium text-slate-800">{count}</span>
                        </Link>
                    ))}
                    {!waiting.length && <p className="px-4 pb-3 pt-1 text-slate-500">Nothing right now</p>}
                </div>
            )}
        </div>
    )
}

export default WaitingMenu
