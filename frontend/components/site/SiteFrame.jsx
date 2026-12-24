'use client'
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

const widths = { desktop: 1280, tablet: 820, mobile: 390 }

// Shows a page at the width of a computer, a tablet or a phone, scaled down to fit. It is drawn inside a
// frame because the layout follows the width of its window. Links do not leave the frame.
// onKey gets the keys pressed in the page, which the window around it does not see.
const SiteFrame = ({ device, className = '', onKey, children }) => {
    const box = useRef(null)
    const [body, setBody] = useState(null)
    const [size, setSize] = useState({ width: 0, height: 0 })

    useEffect(() => {
        const observer = new ResizeObserver(([{ contentRect }]) => setSize({ width: contentRect.width, height: contentRect.height }))
        observer.observe(box.current)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (!body || !onKey) return
        const page = body.ownerDocument
        page.addEventListener('keydown', onKey)
        return () => page.removeEventListener('keydown', onKey)
    }, [body, onKey])

    const onLoad = (event) => {
        const page = event.currentTarget.contentDocument
        page.documentElement.lang = 'en'
        for (const style of document.querySelectorAll('style, link[rel=stylesheet]')) page.head.append(style.cloneNode(true))
        page.body.className = document.body.className
        setBody(page.body)
    }

    const onClickCapture = (event) => {
        const link = event.target.closest?.('a')
        if (!link) return
        event.preventDefault()
        const target = link.getAttribute('href')
        if (target?.startsWith('#')) body.ownerDocument.getElementById(target.slice(1))?.scrollIntoView()
    }

    const width = widths[device]
    const scale = Math.min(1, size.width / width) || 1

    return (
        <div ref={box} className={`relative overflow-hidden bg-slate-100 ${className}`}>
            <iframe
                title="Preview"
                srcDoc="<!doctype html><html><head></head><body></body></html>"
                onLoad={onLoad}
                className="absolute top-0 origin-top-left bg-white"
                style={{ width, height: size.height / scale, left: (size.width - width * scale) / 2, transform: `scale(${scale})` }}
            />
            {body && createPortal(<div onClickCapture={onClickCapture}>{children}</div>, body)}
        </div>
    )
}

export default SiteFrame
