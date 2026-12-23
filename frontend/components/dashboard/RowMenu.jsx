'use client'
import { EllipsisVerticalIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

// Three-dot menu of a table row. items: [{ label, icon, onClick }]; falsy ones are skipped.
// The table clips what sticks out of it, so the menu is placed on the window instead.
const RowMenu = ({ label, items }) => {
    const [place, setPlace] = useState(null)
    const root = useRef(null)
    const actions = items.filter(Boolean)

    useEffect(() => {
        if (!place) return
        const close = (event) => {
            if (event.type !== 'mousedown' || !root.current?.contains(event.target)) setPlace(null)
        }
        const onKey = (event) => event.key === 'Escape' && setPlace(null)
        document.addEventListener('mousedown', close)
        document.addEventListener('keydown', onKey)
        window.addEventListener('scroll', close, true)
        window.addEventListener('resize', close)
        return () => {
            document.removeEventListener('mousedown', close)
            document.removeEventListener('keydown', onKey)
            window.removeEventListener('scroll', close, true)
            window.removeEventListener('resize', close)
        }
    }, [place])

    const toggle = (event) => {
        const { bottom, top, right } = event.currentTarget.getBoundingClientRect()
        const height = actions.length * 36 + 8
        const below = bottom + 4 + height < window.innerHeight
        setPlace(place ? null : { top: below ? bottom + 4 : top - 4 - height, right: document.documentElement.clientWidth - right })
    }

    if (!actions.length) return null

    return (
        <div ref={root} className="inline-block" onClick={(e) => e.stopPropagation()}>
            <button type="button" title={label} aria-label={label} aria-haspopup="menu" aria-expanded={Boolean(place)} onClick={toggle} className="inline-flex rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">
                <EllipsisVerticalIcon size={16} />
            </button>
            {place && (
                <div role="menu" style={place} className="fixed z-40 w-44 overflow-hidden rounded-xl border border-slate-100 bg-white py-1 shadow-lg">
                    {actions.map(({ label: name, icon: Icon, onClick }) => (
                        <button key={name} type="button" role="menuitem" onClick={() => { setPlace(null); onClick() }} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-600 hover:bg-slate-50">
                            <Icon size={16} /> {name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export default RowMenu
