'use client'
import Link from "@/components/Link"

// An icon action in a table row. The label is its tooltip and what screen readers say. Rows
// may open on click, so a click here stops at the button.
const IconButton = ({ icon: Icon, label, onClick, href, danger, disabled }) => {
    const className = `inline-flex rounded-lg p-2 transition disabled:opacity-40 ${danger ? 'text-red-500 hover:bg-red-50' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'}`
    if (href) return <Link href={href} title={label} aria-label={label} onClick={(e) => e.stopPropagation()} className={className}><Icon size={16} /></Link>
    return (
        <button type="button" title={label} aria-label={label} disabled={disabled} onClick={(e) => { e.stopPropagation(); onClick() }} className={className}>
            <Icon size={16} />
        </button>
    )
}

export default IconButton
