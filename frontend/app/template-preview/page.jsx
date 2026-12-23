'use client'
import { useEffect, useState } from "react"
import Loading from "@/components/Loading"
import StoreSite from "@/components/site/StoreSite"
import { readPreview } from "@/lib/site"

// A page as shoppers would see it, in a tab of its own. openPreview in lib/site.js hands it over,
// so only the tab that was opened has it.
export default function TemplatePreview() {

    const [preview, setPreview] = useState()

    useEffect(() => setPreview(readPreview()), [])

    if (preview === undefined) return <Loading />
    if (!preview) return <p className="px-6 py-40 text-center text-slate-500">There is nothing to preview here. Open the preview from the template page again.</p>

    // Links within the page work. The others would leave the preview.
    const onClickCapture = (event) => {
        const link = event.target.closest?.('a')
        if (link && !link.getAttribute('href')?.startsWith('#')) event.preventDefault()
    }

    return (
        <>
            <div onClickCapture={onClickCapture}><StoreSite store={preview.store} page={preview.page} /></div>
            <p className="pointer-events-none fixed bottom-4 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 truncate rounded-full bg-slate-800 px-4 py-2 text-xs text-white shadow-lg">Preview of {preview.title}. Only you can see this.</p>
        </>
    )
}
