'use client'
import { useEffect, useRef, useState } from "react"
import Link from "@/components/Link"
import Avatar from "./Avatar"

// Avatar button that opens account actions such as Profile, Help, and Logout.
const ProfileMenu = ({ src, name, items }) => {
    const [open, setOpen] = useState(false)
    const root = useRef(null)

    useEffect(() => {
        if (!open) return
        const close = (event) => {
            if (!root.current?.contains(event.target)) setOpen(false)
        }
        const onKey = (event) => {
            if (event.key === 'Escape') setOpen(false)
        }
        document.addEventListener('mousedown', close)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', close)
            document.removeEventListener('keydown', onKey)
        }
    }, [open])

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                aria-label="Profile menu"
                aria-expanded={open}
                aria-haspopup="menu"
                onClick={() => setOpen((current) => !current)}
                className="inline-flex rounded-full"
            >
                <Avatar src={src} name={name} size={32} />
            </button>
            {open && (
                <div role="menu" className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-slate-100 bg-white py-1 shadow-lg">
                    {items.map((item) => {
                        const className = `flex w-full items-center gap-2 px-4 py-2 text-left text-sm ${item.danger ? 'text-red-500 hover:bg-red-50' : 'text-slate-600 hover:bg-slate-50'}`
                        if (item.href) {
                            return (
                                <Link key={item.label} href={item.href} role="menuitem" onClick={() => setOpen(false)} className={className}>
                                    {item.icon && <item.icon size={16} />}
                                    {item.label}
                                </Link>
                            )
                        }
                        return (
                            <button
                                key={item.label}
                                type="button"
                                role="menuitem"
                                onClick={() => { setOpen(false); item.onClick?.() }}
                                className={className}
                            >
                                {item.icon && <item.icon size={16} />}
                                {item.label}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default ProfileMenu
