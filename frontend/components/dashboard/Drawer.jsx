'use client'
import { useEffect, useRef } from "react"
import { X } from "lucide-react"

// The right sidebar of the dashboards. With onSubmit the content is a form with Cancel and
// Save at the bottom; `footer` puts something else there. While `dirty`, closing asks first.
const Drawer = ({ title, text, tabs, onClose, onSubmit, submitLabel = 'Save', saving, dirty, footer, wide, children }) => {
    const panel = useRef(null)
    const Body = onSubmit ? 'form' : 'div'
    // Set at once, so a double click does not save twice before `saving` is drawn.
    const running = useRef(false)
    const submit = async (event) => {
        event.preventDefault()
        if (running.current) return
        running.current = true
        try {
            await onSubmit()
        } finally {
            running.current = false
        }
    }

    const close = () => {
        if (saving || (dirty && !confirm('Close without saving your changes?'))) return
        onClose()
    }
    const latestClose = useRef(close)
    latestClose.current = close

    useEffect(() => {
        const opener = document.activeElement
        panel.current?.focus()
        const onKey = (event) => {
            if (event.key === 'Escape') latestClose.current()
        }
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('keydown', onKey)
            opener?.focus?.()
        }
    }, [])

    return (
        <div className="fixed inset-0 z-50 text-sm text-slate-500">
            <button type="button" tabIndex={-1} className="absolute inset-0 bg-slate-900/30" onClick={close} aria-label="Close sidebar" />
            <aside ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={`absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-lg outline-none ${wide ? 'sm:max-w-xl' : 'sm:max-w-md'}`}>
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-semibold text-slate-800">{title}</h2>
                        {text && <p className="mt-0.5">{text}</p>}
                    </div>
                    <button type="button" onClick={close} className="rounded-lg p-2 text-slate-500 hover:bg-slate-50" aria-label="Close">
                        <X size={18} />
                    </button>
                </div>
                {tabs}
                <Body
                    className="flex min-h-0 flex-1 flex-col"
                    {...(onSubmit ? { onSubmit: submit } : {})}
                >
                    <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
                    {(onSubmit || footer) && (
                        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 px-5 py-4">
                            {onSubmit ? (
                                <>
                                    <button type="button" onClick={close} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Cancel</button>
                                    <button disabled={saving} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">{submitLabel}</button>
                                </>
                            ) : footer}
                        </div>
                    )}
                </Body>
            </aside>
        </div>
    )
}

// A label over a value, for the read-only drawers.
export const Fact = ({ label, children }) => (
    <div>
        <dt className="text-xs text-slate-400">{label}</dt>
        <dd className="mt-0.5 break-words text-slate-800">{children}</dd>
    </div>
)

export const drawerField = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-green-600 disabled:bg-slate-50 disabled:text-slate-400"

export default Drawer
