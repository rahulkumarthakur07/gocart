'use client'
import { useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { drawerField as control } from "@/components/dashboard/Drawer"

// The form for a design or the style of a section, made from the lists the API sends. A value
// that is taken back is left out, so the page follows the template again.
export const DesignField = ({ name, field, value, onChange }) => {
    if (field.kind === 'color') return (
        <div className="flex items-center justify-between gap-3">
            <span>{field.label}</span>
            <span className="flex items-center gap-2">
                {value && <button type="button" onClick={() => onChange(undefined)} className="text-xs font-medium text-green-700 hover:underline">Reset</button>}
                <span className={`relative size-8 overflow-hidden rounded-lg border border-slate-200 focus-within:ring-2 focus-within:ring-green-400 ${value ? '' : 'bg-[linear-gradient(135deg,white_46%,var(--color-slate-300)_46%_54%,white_54%)]'}`} style={value ? { backgroundColor: value } : undefined}>
                    <input type="color" name={name} aria-label={field.label} title={value || 'Not chosen'} value={value || '#ffffff'} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                </span>
            </span>
        </div>
    )
    if (field.kind === 'range') {
        const shown = value ?? field.value
        return (
            <label className="block">
                <span className="flex justify-between gap-3">
                    {field.label}
                    <span className="text-slate-800">{shown === undefined || (field.value === 0 && !shown) ? 'Automatic' : `${shown}${field.unit ? ` ${field.unit}` : ''}`}</span>
                </span>
                <input type="range" name={name} min={field.min} max={field.max} step={field.step || 1} value={shown ?? field.min} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-green-600" />
                {value !== undefined && field.value === undefined && <button type="button" onClick={(e) => { e.preventDefault(); onChange(undefined) }} className="text-xs font-medium text-green-700 hover:underline">Reset</button>}
            </label>
        )
    }
    // JavaScript lists keys that are numbers by size, which is right here.
    return (
        <label className="block">{field.label}
            <select name={name} value={value ?? field.value ?? Object.keys(field.options)[0]} onChange={(e) => onChange(e.target.value)} className={control}>
                {Object.entries(field.options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
        </label>
    )
}

// { ...values } with one of them changed, or taken out.
export const withValue = (values = {}, key, value) => {
    const { [key]: _, ...rest } = values
    return value === undefined ? rest : { ...rest, [key]: value }
}

const DesignPanel = ({ groups, presets, theme, design = {}, onChange }) => {
    const [open, setOpen] = useState('colors')
    const shown = Object.entries(groups)
        .map(([id, group]) => [id, { ...group, fields: Object.entries(group.fields).filter(([, field]) => !theme || field.themes) }])
        .filter(([, { fields }]) => fields.length)

    return (
        <div className="space-y-2">
            {!theme && (
                <div className="mb-4">
                    <p className="mb-2 text-slate-400">Start from a style, then change what you like.</p>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(presets).map(([id, preset]) => (
                            <button key={id} type="button" onClick={() => onChange(preset.design)} className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-left text-slate-700 hover:border-green-400">
                                <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full border border-slate-200" style={{ backgroundColor: preset.design.background || '#ffffff' }}>
                                    <span className="size-3 rounded-full" style={{ backgroundColor: preset.design.primary }} />
                                </span>
                                <span className="truncate">{preset.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {theme && <p className="mb-3 text-slate-400">This template has a look of its own. Choose Studio on the Template page to change everything.</p>}
            {shown.map(([id, { label, fields }]) => (
                <div key={id} className="rounded-lg border border-slate-100">
                    <button type="button" aria-expanded={open === id} onClick={() => setOpen(open === id ? '' : id)} className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium text-slate-800 hover:bg-slate-50">
                        {label} <ChevronDownIcon size={16} className={`text-slate-400 transition ${open === id ? 'rotate-180' : ''}`} />
                    </button>
                    {open === id && (
                        <div className="space-y-4 px-3 pb-4 pt-2">
                            {fields.map(([key, field]) => <DesignField key={key} name={key} field={field} value={design[key]} onChange={(value) => onChange(withValue(design, key, value))} />)}
                        </div>
                    )}
                </div>
            ))}
            {Object.keys(design).length > 0 && <button type="button" onClick={() => confirm('Take back every change of the design?') && onChange({})} className="pt-2 font-medium text-green-700 hover:underline">Reset the design</button>}
        </div>
    )
}

export default DesignPanel
