'use client'
import { useState } from "react"
import { ArrowLeftIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import IconButton from "@/components/dashboard/IconButton"
import { countNodes, hasListing, listingOf, removeComponent, removeToken } from "@/lib/site-nodes"
import Layers from "./LayersPanel"

const chip = "rounded-lg border border-slate-200 px-3 py-2 text-slate-600 hover:border-green-400 hover:text-green-700"

// The elements of a free section or of a component, what can be added to them, and the
// components of the page. `around` is the list a new element would be in ('product', …) or null.
const FreePanel = ({ page, builder, section, component, picked, onPick, drag, over, around, onAdd, onChange, onComponent, onBack }) => {
    const [adding, setAdding] = useState(() => !component && !section.nodes?.length)
    const nodes = component ? [page.components[component].node] : section.nodes || []
    // Only what works in this place. A list cannot hold another one.
    const usable = Object.entries(builder.nodes).filter(([type, spec]) => type !== 'component' && (spec.in ? spec.in === around : !around || !(spec.list || spec.needs || type === 'newsletter')))
    const groups = [...new Set(usable.map(([, { group }]) => group))]
    const components = Object.entries(page.components || {}).filter(([id]) => id !== component)
    return (
        <div className="space-y-4">
            {component && (
                <div>
                    <button type="button" onClick={onBack} className="flex items-center gap-1 font-medium text-green-700 hover:underline"><ArrowLeftIcon size={14} /> Back</button>
                    <label className="mt-3 block">Name of the component
                        <input name="component-name" maxLength={40} defaultValue={page.components[component].name} onBlur={(e) => e.target.value.trim() && onChange({ ...page, components: { ...page.components, [component]: { ...page.components[component], name: e.target.value.trim() } } })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-green-400" />
                    </label>
                    <p className="mt-2 text-slate-400">What you change here changes wherever it is used.</p>
                </div>
            )}
            <div>
                <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-medium text-slate-800">Elements</h3>
                    <span className="text-xs text-slate-400">{countNodes(page)} of {builder.limits.nodes} on the page</span>
                </div>
                {nodes.length > 0 && <Layers nodes={nodes} page={page} builder={builder} picked={picked} onPick={onPick} drag={drag} over={over} />}
            </div>
            <div>
                <button type="button" onClick={() => setAdding(!adding)} aria-expanded={adding} className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"><PlusIcon size={16} /> Add element</button>
                {adding && (
                    <div className="mt-3 space-y-3">
                        <p className="text-xs text-slate-400">{picked ? 'It goes into the container you picked, or after the element.' : 'It goes to the end. Pick an element first to choose the place.'}</p>
                        {groups.map((group) => (
                            <div key={group}>
                                <p className="mb-1.5 text-xs font-medium text-slate-400">{group}</p>
                                <div className="flex flex-wrap gap-2">
                                    {usable.filter(([, spec]) => spec.group === group).map(([type, { label }]) => <button key={type} type="button" data-add={type} onClick={() => onAdd(type)} className={chip}>{label}</button>)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {components.length > 0 && (
                <div>
                    <h3 className="mb-2 font-medium text-slate-800">Your components</h3>
                    <ul className="space-y-1">
                        {components.map(([id, { name }]) => (
                            <li key={id} className="flex items-center justify-between rounded-lg border border-slate-100 pl-3">
                                <span className="min-w-0 truncate text-slate-700">{name}</span>
                                <span className="flex shrink-0">
                                    <IconButton icon={PlusIcon} label={`Add ${name}`} onClick={() => onAdd('component', { component: id })} />
                                    <IconButton icon={PencilIcon} label={`Change ${name}`} onClick={() => onComponent(id)} />
                                    <IconButton icon={Trash2Icon} label={`Delete ${name}`} danger onClick={() => confirm(`Delete the component ${name}? Where it is used, its elements stay.`) && onChange(removeComponent(page, id))} />
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}

// Whole pages to start from, and their sections one by one.
export const StartPanel = ({ page, starters, full, onSection, onStart }) => {
    const [open, setOpen] = useState('')
    const listed = Boolean(listingOf(page))
    return (
        <div className="mt-6 border-t border-slate-100 pt-4">
            <h3 className="font-medium text-slate-800">Ready pages</h3>
            <p className="mb-3 mt-1 text-slate-400">Start from one, or take single sections. Every part of them can be changed.</p>
            <ul className="space-y-2">
                {Object.entries(starters).map(([id, starter]) => (
                    <li key={id} className="rounded-lg border border-slate-100 p-3">
                        <button type="button" aria-expanded={open === id} onClick={() => setOpen(open === id ? '' : id)} className="flex w-full items-start gap-3 text-left">
                            <span aria-hidden="true" className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-200" style={{ backgroundColor: starter.page.design?.background || '#ffffff' }}><span className="size-3 rounded-full" style={{ backgroundColor: starter.page.design?.primary || '#1e293b' }} /></span>
                            <span><span className="font-medium text-slate-800">{starter.label}</span><span className="block text-xs">{starter.text}</span></span>
                        </button>
                        {open === id && (
                            <div className="mt-3 space-y-3">
                                <button type="button" onClick={() => onStart(starter)} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Start from this page</button>
                                {!full && (
                                    <div className="flex flex-wrap gap-2">
                                        {starter.page.sections.filter((section) => !listed || !hasListing(section)).map((section) => <button key={section.id} type="button" onClick={() => onSection(section, starter.page)} className={chip}>Add {section.props.title}</button>)}
                                    </div>
                                )}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    )
}

// Colors with a name. What uses one follows when it changes.
export const TokensPanel = ({ page, onChange }) => {
    const [name, setName] = useState('')
    const tokens = page.tokens || {}
    const taken = ['primary', 'on-primary', 'background', 'surface', 'text', 'muted', 'line', ...Object.keys(tokens)]
    const id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^[^a-z]+|-+$/g, '').slice(0, 40)
    const add = (event) => {
        event.preventDefault()
        onChange({ ...page, tokens: { ...tokens, [id]: '#22c55e' } })
        setName('')
    }
    return (
        <div className="mt-6 border-t border-slate-100 pt-4">
            <h3 className="font-medium text-slate-800">Your own colors</h3>
            <p className="mb-3 mt-1 text-slate-400">Name a color once and use it in your free sections. They follow when you change it here.</p>
            <ul className="space-y-2">
                {Object.entries(tokens).map(([key, hex]) => (
                    <li key={key} className="flex items-center justify-between gap-3">
                        <span className="min-w-0 truncate text-slate-700">{key}</span>
                        <span className="flex items-center gap-1">
                            <span className="relative size-8 overflow-hidden rounded-lg border border-slate-200 focus-within:ring-2 focus-within:ring-green-400" style={{ backgroundColor: hex }}>
                                <input type="color" aria-label={key} value={hex} onChange={(e) => onChange({ ...page, tokens: { ...tokens, [key]: e.target.value } })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                            </span>
                            <IconButton icon={Trash2Icon} label={`Delete ${key}`} danger onClick={() => onChange(removeToken(page, key))} />
                        </span>
                    </li>
                ))}
            </ul>
            {Object.keys(tokens).length < 12 && (
                <form onSubmit={add} className="mt-3 flex gap-2">
                    <input aria-label="Name of a new color" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="For example: sale" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-green-400" />
                    <button disabled={!id || taken.includes(id)} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-60">Add</button>
                </form>
            )}
        </div>
    )
}

export default FreePanel
