'use client'
import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import Loading from "@/components/Loading"
import { api } from "@/lib/api"
import { useNavigate } from "@/lib/navigation"
import { rememberLink } from "@/lib/share-links"
import { knownVisitor } from "@/lib/visits"

// A tracked link: counts the click, remembers it for an order, and goes on to the store or
// product. It does so in the browser, because that is where the visitor's id is kept.
export default function ShareLink() {

    const { code } = useParams()
    const navigate = useNavigate()
    const [message, setMessage] = useState('')
    // One opening is one click, however often React runs the effect.
    const opened = useRef(false)

    useEffect(() => {
        const open = () => {
            if (opened.current) return
            opened.current = true
            api(`/api/share-links/${encodeURIComponent(code)}/click`, { method: 'POST', body: { visitorId: knownVisitor() } })
                .then((link) => {
                    if (link.counted) rememberLink(link)
                    navigate(link.path, { replace: true })
                })
                .catch((error) => setMessage(error.status === 404 ? 'This link is no longer available' : 'Could not open this link. Try again in a moment.'))
        }
        // A browser may load the page before anyone opens it.
        if (!document.prerendering) return open()
        document.addEventListener('prerenderingchange', open, { once: true })
        return () => document.removeEventListener('prerenderingchange', open)
    }, [code])

    if (message) return (
        <div className="min-h-[70vh] mx-6 flex items-center justify-center text-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">{message}</h1>
        </div>
    )
    return <Loading />
}
