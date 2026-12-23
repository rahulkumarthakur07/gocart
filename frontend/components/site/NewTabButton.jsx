'use client'
import { ExternalLinkIcon } from "lucide-react"
import { openPreview } from "@/lib/site"

const NewTabButton = ({ title, store, page }) => (
    <button type="button" title="Open in new tab" aria-label={`Open ${title} in new tab`} onClick={() => openPreview({ title, store, page })} className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100">
        <ExternalLinkIcon size={18} />
    </button>
)

export default NewTabButton
