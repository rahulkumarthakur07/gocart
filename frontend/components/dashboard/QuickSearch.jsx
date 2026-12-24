'use client'
import { useEffect, useId, useRef, useState } from "react"
import { Search } from "lucide-react"
import { useNavigate } from "@/lib/navigation"
import { usePopover } from "@/lib/popover"

// Opens a page by its name, or looks for what was typed in a list. links: those of the menu;
// `finds` on one is what its list has, such as 'orders'. Ctrl K or ⌘ K goes to it.
const QuickSearch = ({ links, className = '', autoFocus, onDone }) => {
    const navigate = useNavigate()
    const { open, setOpen, root } = usePopover()
    const [text, setText] = useState('')
    const [at, setAt] = useState(0)
    const input = useRef(null)
    const list = useId()

    useEffect(() => {
        const onKey = (event) => {
            if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || !input.current?.offsetParent) return
            event.preventDefault()
            input.current.focus()
        }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
    }, [])

    const term = text.trim()
    const named = links.filter(({ name, section = '' }) => `${section} ${name}`.toLowerCase().includes(term.toLowerCase()))
    const results = [
        ...named.map(({ name, section, href, icon }) => ({ label: section && section !== name ? `${section}: ${name}` : name, href, icon })),
        ...(term ? links.filter(({ finds }) => finds).map(({ finds, href }) => ({ label: `Find “${term}” in ${finds}`, href: `${href}?q=${encodeURIComponent(term)}`, icon: Search })) : []),
    ]
    const chosen = Math.min(at, results.length - 1)

    const go = (result) => {
        if (!result) return
        setText('')
        setOpen(false)
        input.current?.blur()
        navigate(result.href)
        onDone?.()
    }
    const onKeyDown = (event) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
        if (step) {
            event.preventDefault()
            setOpen(true)
            setAt((chosen + step + results.length) % Math.max(1, results.length))
        }
        if (event.key === 'Enter' && open) {
            event.preventDefault()
            go(results[chosen])
        }
    }

    return (
        <div ref={root} className={`relative ${className}`}>
            <label className="flex h-[42px] items-center gap-2.5 rounded-[10px] border border-slate-200 bg-white px-3 text-sm text-slate-500 hover:border-slate-300 focus-within:border-green-700">
                <Search size={16} className="shrink-0" />
                <input
                    ref={input}
                    autoFocus={autoFocus}
                    value={text}
                    onChange={(e) => { setText(e.target.value); setAt(0); setOpen(true) }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={onKeyDown}
                    onBlur={(e) => { if (!root.current?.contains(e.relatedTarget)) setOpen(false) }}
                    role="combobox"
                    aria-label="Search"
                    aria-expanded={open}
                    aria-controls={list}
                    aria-activedescendant={open && results[chosen] ? `${list}-${chosen}` : undefined}
                    placeholder="Search"
                    className="w-full min-w-0 bg-transparent text-slate-800 outline-none placeholder:text-slate-500"
                />
                <kbd className="hidden shrink-0 rounded-md border border-slate-200 px-1.5 py-1 font-sans text-[13px] font-medium lg:block">Ctrl K</kbd>
            </label>
            {open && (
                <ul id={list} role="listbox" aria-label="Results" className="absolute inset-x-0 z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border border-slate-100 bg-white py-1 text-sm shadow-lg">
                    {results.map((result, index) => (
                        <li
                            key={result.href}
                            id={`${list}-${index}`}
                            role="option"
                            aria-selected={index === chosen}
                            // Before the input loses focus, which closes the list.
                            onMouseDown={(e) => { e.preventDefault(); go(result) }}
                            onMouseMove={() => index !== chosen && setAt(index)}
                            className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-slate-600 ${index === chosen ? 'bg-slate-50 text-slate-800' : ''}`}
                        >
                            <result.icon size={16} className="shrink-0 text-green-700" /> <span className="truncate">{result.label}</span>
                        </li>
                    ))}
                    {!results.length && <li className="px-3 py-2 text-slate-400">No matching pages</li>}
                </ul>
            )}
        </div>
    )
}

export default QuickSearch
