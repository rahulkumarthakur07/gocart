'use client'
import { useEffect, useRef, useState } from "react"
import { drawerField } from "@/components/dashboard/Drawer"
import { api } from "@/lib/api"

const names = ['.st-page', '.st-section', '.st-heading', '.st-text', '.st-button', '.st-card', '.st-card-image', '.st-card-name', '.st-header', '.st-nav', '.st-search', '.st-footer', '.st-hero', '.st-banner', '.st-panel', '.st-picture', '.st-chip', '.st-category', '.st-gallery']
const example = `.st-card {
  border: 2px solid var(--st-primary);
}

@media (max-width: 640px) {
  .st-heading { text-align: center; }
}`

// The API reads the CSS while it is typed and sends back what may be used. Only that reaches the
// preview: onStyles({ styles, issues }). Until the answer is in, the last good one shows.
const CssPanel = ({ value, max, theme, onChange, onStyles }) => {
    const [state, setState] = useState({ issues: [] })
    const told = useRef(onStyles)
    told.current = onStyles
    const first = useRef(true)

    useEffect(() => {
        // What was loaded has been read already.
        if (first.current) {
            first.current = false
            if (!value) return
        }
        let current = true
        setState((old) => ({ ...old, checking: true }))
        const timer = setTimeout(() => {
            api('/api/vendor/site/css', { method: 'POST', body: { css: value } })
                .then((checked) => {
                    if (!current) return
                    setState({ issues: checked.issues })
                    told.current(checked)
                })
                .catch((error) => current && setState({ issues: [], failed: error.message }))
        }, 500)
        return () => {
            current = false
            clearTimeout(timer)
        }
    }, [value])

    const { issues, checking, failed } = state
    return (
        <div className="space-y-4">
            <p className="text-slate-400">For what the Design tab cannot do. It works on your home page only: product pages, the cart and the checkout stay as they are.</p>
            <label className="block">CSS
                <textarea name="css" rows={14} spellCheck={false} maxLength={max} value={value} placeholder={example} onChange={(e) => onChange(e.target.value)} className={`${drawerField} resize-y font-mono text-xs leading-relaxed`} />
            </label>
            <div role="status">
                {failed ? <p className="text-red-500">{failed}</p>
                    : issues.length > 0 ? (
                        <ul className="space-y-1 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">
                            {issues.slice(0, 8).map(({ line, message }, index) => <li key={index}>Line {line}: {message}</li>)}
                        </ul>
                    ) : <p className="text-xs text-slate-400">{checking ? 'Checking...' : value ? 'No problems found' : `Up to ${max.toLocaleString('en-US')} characters`}</p>}
            </div>
            <details className="rounded-lg border border-slate-100 px-3 py-2.5">
                <summary className="cursor-pointer font-medium text-slate-800">What you can use</summary>
                <div className="mt-3 space-y-3 break-words text-xs leading-relaxed">
                    {theme
                        ? <p>Sections by their name, like <code>#{theme === 'loom' ? 'loom-hero' : 'play-hero'} h1</code>.</p>
                        : <p><code>{names.join(' ')}</code>, and a section by its name, like <code>#hero</code>.</p>}
                    <p>Colors of your page: <code>var(--st-primary)</code>{!theme && <>, <code>--st-bg</code>, <code>--st-surface</code>, <code>--st-text</code>, <code>--st-muted</code></>}. Name your own variables <code>--my-…</code></p>
                    <p><code>@media</code> with a width and <code>@keyframes</code> work. Not allowed: links to other files, <code>position: fixed</code>, <code>!important</code>, and changing prices or stock.</p>
                </div>
            </details>
        </div>
    )
}

export default CssPanel
