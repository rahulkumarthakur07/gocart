import { useEffect, useRef, useState } from "react"

// A menu that closes on Escape and on a click outside of it. Put `root` around the button and
// the menu.
export function usePopover() {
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

    return { open, setOpen, root }
}
