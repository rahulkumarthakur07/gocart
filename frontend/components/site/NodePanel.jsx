'use client'
import { useState } from "react"
import { ClipboardPasteIcon, ComponentIcon, CopyIcon, CopyPlusIcon, Trash2Icon, UngroupIcon } from "lucide-react"
import { drawerField as control } from "@/components/dashboard/Drawer"
import IconButton from "@/components/dashboard/IconButton"
import { valuesOf } from "@/lib/site-nodes"
import { NodeIcon } from "./FreeSection"
import ProductPicker from "./ProductPicker"

// What one element says and how it looks. The fields come from the lists the API sends
// (builder.nodes and builder.style), and the API checks them again.

const reset = "text-xs font-medium text-green-700 hover:underline"

const ColorField = ({ name, field, value, tokens, colors, onChange }) => {
    const named = value?.startsWith('$')
    return (
        <div className="flex items-center justify-between gap-2">
            <span className="min-w-0">{field.label}</span>
            <span className="flex shrink-0 items-center gap-2">
                {value && <button type="button" onClick={() => onChange(undefined)} className={reset}>Reset</button>}
                <select aria-label={`${field.label}, from the page`} value={named ? value : value ? 'own' : ''} onChange={(e) => onChange(e.target.value === 'own' ? '#1e293b' : e.target.value || undefined)} className="max-w-28 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 outline-none focus:border-green-400">
                    <option value="">Not set</option>
                    <option value="own">Own color</option>
                    <optgroup label="Of the page">{colors.map((color) => <option key={color} value={`$${color}`}>{color.replace('-', ' ')}</option>)}</optgroup>
                    {Object.keys(tokens).length > 0 && <optgroup label="Named by you">{Object.keys(tokens).map((color) => <option key={color} value={`$${color}`}>{color}</option>)}</optgroup>}
                </select>
                {value && !named && (
                    <span className="relative size-8 overflow-hidden rounded-lg border border-slate-200 focus-within:ring-2 focus-within:ring-green-400" style={{ backgroundColor: value }}>
                        <input type="color" name={name} aria-label={field.label} value={value.slice(0, 7)} onChange={(e) => onChange(e.target.value + value.slice(7))} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                    </span>
                )}
            </span>
        </div>
    )
}

// What is typed only counts once it is a number within the limits.
const NumberField = ({ name, field, value, shown, onChange }) => {
    const [typed, setTyped] = useState(null)
    const set = (text) => {
        setTyped(text)
        if (text === '') return onChange(undefined)
        const number = Number(text)
        if (Number.isFinite(number) && number >= field.min && number <= field.max && (field.step < 1 || Number.isInteger(number))) onChange(number)
    }
    return (
        <label className="flex items-center justify-between gap-3">
            <span className="min-w-0">{field.label}</span>
            <span className="flex shrink-0 items-center gap-1.5">
                <input type="number" name={name} min={field.min} max={field.max} step={field.step || 1} placeholder={shown ?? field.value ?? '–'} value={typed ?? value ?? ''} onChange={(e) => set(e.target.value)} onBlur={() => setTyped(null)} className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-right text-slate-800 outline-none focus:border-green-400" />
                <span className="w-5 text-xs text-slate-400">{field.unit}</span>
            </span>
        </label>
    )
}

const SizeField = ({ name, field, value, shown, onChange }) => {
    const [, number = '', unit = field.units[0]] = /^(-?[\d.]+)(.+)$/.exec(value ?? '') ?? []
    const [typed, setTyped] = useState(null)
    const [chosen, setChosen] = useState(null)
    const now = value ? unit : chosen ?? unit
    const most = { px: 2000, '%': 200, vw: 100, vh: 100 }[now]
    const set = (text) => {
        setTyped(text)
        if (text === '') return onChange(undefined)
        const count = Number(text)
        if (Number.isInteger(count) && count <= most && count >= (field.negative ? -most : 0)) onChange(`${count}${now}`)
    }
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="min-w-0">{field.label}</span>
            <span className="flex shrink-0 items-center gap-1.5">
                <input type="number" name={name} aria-label={field.label} placeholder={shown ? parseFloat(shown) : 'Auto'} value={typed ?? number} onChange={(e) => set(e.target.value)} onBlur={() => setTyped(null)} className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-right text-slate-800 outline-none focus:border-green-400" />
                <select aria-label={`${field.label}, unit`} value={now} onChange={(e) => { setChosen(e.target.value); if (value) onChange(`${Math.min(Number(number), { px: 2000, '%': 200, vw: 100, vh: 100 }[e.target.value])}${e.target.value}`) }} className="rounded-lg border border-slate-200 bg-white px-1 py-1.5 text-xs text-slate-700 outline-none">
                    {field.units.map((one) => <option key={one}>{one}</option>)}
                </select>
            </span>
        </div>
    )
}

const ChoiceField = ({ name, field, value, shown, onChange }) => {
    const first = Object.keys(field.options)[0]
    return (
        <label className="flex items-center justify-between gap-3">
            <span className="min-w-0">{field.label}</span>
            <select name={name} value={value ?? (field.free || shown ? '-' : first)} onChange={(e) => onChange(e.target.value === '-' ? undefined : e.target.value)} className="w-36 shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-700 outline-none focus:border-green-400">
                {(field.free || shown) && <option value="-">{shown ? `${field.options[shown] ?? 'Same'}` : 'Automatic'}</option>}
                {Object.entries(field.options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
        </label>
    )
}

const StyleField = (props) => {
    const { kind } = props.field
    return kind === 'color' ? <ColorField {...props} /> : kind === 'number' ? <NumberField {...props} /> : kind === 'size' ? <SizeField {...props} /> : <ChoiceField {...props} />
}

const PropField = ({ name, field, value, page, store, builder, categories, addImage, ImageInput, onChange }) => {
    if (field.kind === 'color') return <ColorField name={name} field={field} value={value} tokens={page.tokens || {}} colors={builder.colors} onChange={onChange} />
    if (field.kind === 'number') return <NumberField name={name} field={field} value={value} onChange={onChange} />
    if (field.kind === 'choice') return <ChoiceField name={name} field={field} value={value} onChange={(next) => onChange(next === Object.keys(field.options)[0] ? undefined : next)} />
    if (field.kind === 'products') return <ProductPicker label={field.label} store={store} value={value} max={field.max} onChange={onChange} />
    if (field.kind === 'image') return <ImageInput name={name} label={field.label} value={value} onChange={onChange} addImage={addImage} />
    if (field.kind === 'icon') return (
        <fieldset>
            <legend>{field.label}</legend>
            <div className="mt-2 grid max-h-36 grid-cols-8 gap-1 overflow-y-auto rounded-lg border border-slate-200 p-1 text-slate-700">
                <button type="button" aria-pressed={!value} onClick={() => onChange(undefined)} className={`rounded p-1.5 text-xs ${value ? 'hover:bg-slate-100' : 'bg-green-50 text-green-700'}`}>No</button>
                {builder.icons.map((icon) => <button key={icon} type="button" title={icon} aria-label={icon} aria-pressed={value === icon} onClick={() => onChange(icon)} className={`flex justify-center rounded p-1.5 ${value === icon ? 'bg-green-50 text-green-700' : 'hover:bg-slate-100'}`}><NodeIcon name={icon} size={16} /></button>)}
            </div>
        </fieldset>
    )
    const options = {
        category: () => categories.map((category) => [category, category]),
        section: () => page.sections.map((section) => [section.id, section.props.title || section.props.heading || builder.sectionNames?.[section.type] || section.type]),
        component: () => Object.entries(page.components || {}).map(([id, { name }]) => [id, name]),
    }[field.kind]?.()
    return (
        <div>
            <label className="block">{field.label}
                {options ? (
                    <select name={name} value={value || ''} onChange={(e) => onChange(e.target.value)} className={control}>
                        <option value="">Choose</option>
                        {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                ) : field.multiline ? <textarea name={name} rows={4} maxLength={field.max} value={value || ''} onChange={(e) => onChange(e.target.value)} className={`${control} resize-y`} />
                    : <input type={field.kind === 'url' ? 'url' : 'text'} name={name} maxLength={field.max} value={value || ''} placeholder={field.kind === 'url' ? 'https://instagram.com/yourstore' : undefined} onChange={(e) => onChange(e.target.value)} className={control} />}
            </label>
            {field.hint && <p className="mt-1 text-xs text-slate-400">{field.hint}</p>}
        </div>
    )
}

const withOut = (values = {}, key, value) => {
    const { [key]: _, ...rest } = values
    const next = value === undefined || value === '' ? rest : { ...rest, [key]: value }
    return Object.keys(next).length ? next : undefined
}
const put = (node, key, value) => {
    const { [key]: _, ...rest } = node
    return value === undefined ? rest : { ...rest, [key]: value }
}

const looksOf = { desktop: 'style', tablet: 'tablet', mobile: 'mobile' }

// `found` is findNode() of the element. `device` is the screen the canvas shows: a change of the
// look counts for that screen. actions: { copy, paste, duplicate, remove, makeComponent, detach }.
const NodePanel = ({ found, page, store, builder, device, onDevice, categories, addImage, ImageInput, onChange, actions, canPaste }) => {
    const { node, path } = found
    const spec = builder.nodes[node.type]
    const [hover, setHover] = useState(null)
    const [open, setOpen] = useState('layout')
    const [all, setAll] = useState(false)
    const inList = path.some((one) => builder.nodes[one.type].list) || found.component
    const look = hover && (hover !== 'itemHover' || inList) ? hover : looksOf[device]
    const props = node.props || {}
    const fields = Object.entries(spec.props).filter(([, { when, kind }]) => kind !== 'values' && (!when || (props[when[0]] ?? Object.keys(spec.props[when[0]].options)[0]) === when[1]))
    const component = node.type === 'component' ? page.components?.[props.component] : null
    const setProp = (key, value) => onChange(put(node, 'props', withOut(props, key, Array.isArray(value) && !value.length ? undefined : value)))
    // What a wider screen says is what counts here until it is changed.
    const wider = look === 'mobile' ? { ...node.style, ...node.tablet } : look === 'tablet' ? { ...node.style } : {}
    const groups = Object.entries(builder.style)
        .filter(([, group]) => !group.containers || spec.holds)
        .map(([id, group]) => [id, { ...group, fields: Object.entries(group.fields).filter(([key, field]) => hover ? builder.hover.includes(key) : look === 'style' || !field.base) }])
        .filter(([, group]) => group.fields.length)

    return (
        <div className="space-y-5">
            <div>
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-medium text-slate-800">{component?.name || spec.label}</h2>
                    <div className="flex">
                        <IconButton icon={CopyIcon} label="Copy" onClick={actions.copy} />
                        {actions.paste && <IconButton icon={ClipboardPasteIcon} label="Paste" disabled={!canPaste} onClick={actions.paste} />}
                        {actions.duplicate && <IconButton icon={CopyPlusIcon} label="Duplicate" onClick={actions.duplicate} />}
                        {actions.makeComponent && <IconButton icon={ComponentIcon} label="Make a component of it" onClick={actions.makeComponent} />}
                        {actions.detach && <IconButton icon={UngroupIcon} label="Take the component apart here" onClick={actions.detach} />}
                        {actions.remove && <IconButton icon={Trash2Icon} label="Delete" danger onClick={actions.remove} />}
                    </div>
                </div>
                {spec.hint && <p className="mt-1 text-slate-400">{spec.hint}</p>}
            </div>

            {fields.map(([key, field]) => <PropField key={`${node.id} ${key}`} name={key} field={field} value={props[key]} page={page} store={store} builder={builder} categories={categories} addImage={addImage} ImageInput={ImageInput} onChange={(value) => setProp(key, value)} />)}

            {actions.editComponent && <button type="button" onClick={actions.editComponent} className="w-full rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Change the component everywhere</button>}

            {component && valuesOf(component, builder.values).map(({ id, type, key, value }) => {
                const field = builder.nodes[type].props[key]
                const own = props.values?.[id]
                return (
                    <div key={id}>
                        <PropField name={`value-${id}`} field={{ ...field, label: `${builder.nodes[type].label}, here`, hint: undefined }} value={own ?? value} page={page} store={store} builder={builder} categories={categories} addImage={addImage} ImageInput={ImageInput} onChange={(next) => setProp('values', withOut(props.values, id, next))} />
                        {own !== undefined && <button type="button" onClick={() => setProp('values', withOut(props.values, id))} className={reset}>Use the one of the component</button>}
                    </div>
                )
            })}

            {node.type !== 'component' && (
                <div className="border-t border-slate-100 pt-4">
                    <div className="mb-3 flex flex-wrap gap-1" role="group" aria-label="When this look counts">
                        {[['desktop', 'Every screen'], ['tablet', 'Tablet'], ['mobile', 'Phone']].map(([id, label]) => <button key={id} type="button" aria-pressed={!hover && device === id} onClick={() => { setHover(null); onDevice(id) }} className={`rounded-lg px-2.5 py-1.5 text-xs ${!hover && device === id ? 'bg-green-50 font-medium text-green-700' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>{label}</button>)}
                        {[['hover', 'Pointed at'], ...(inList ? [['itemHover', 'Its item pointed at']] : [])].map(([id, label]) => <button key={id} type="button" aria-pressed={hover === id} onClick={() => setHover(id)} className={`rounded-lg px-2.5 py-1.5 text-xs ${hover === id ? 'bg-green-50 font-medium text-green-700' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>{label}</button>)}
                    </div>
                    {look !== 'style' && !hover && <p className="mb-3 text-xs text-slate-400">Only what you change here is different on {look === 'mobile' ? 'phones' : 'tablets and phones'}. Columns, large text and space get smaller there by themselves.</p>}
                    <div className="space-y-2">
                        {groups.map(([id, group]) => {
                            const changed = group.fields.filter(([key]) => node[look]?.[key] !== undefined).length
                            const isOpen = all || open === id
                            return (
                                <div key={id} className="rounded-lg border border-slate-100">
                                    <button type="button" aria-expanded={isOpen} onClick={() => { setAll(false); setOpen(isOpen ? '' : id) }} className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left font-medium text-slate-800 hover:bg-slate-50">
                                        {group.label} {changed > 0 && <span className="rounded-full bg-green-50 px-2 text-xs text-green-700">{changed}</span>}
                                    </button>
                                    {isOpen && (
                                        <div className="space-y-3 px-3 pb-4 pt-1">
                                            {group.fields.map(([key, field]) => <StyleField key={`${node.id} ${look} ${key}`} name={key} field={field} value={node[look]?.[key]} shown={wider[key]} tokens={page.tokens || {}} colors={builder.colors} onChange={(value) => onChange(put(node, look, withOut(node[look], key, value)))} />)}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                    {node[look] && <button type="button" onClick={() => onChange(put(node, look, undefined))} className={`mt-3 ${reset}`}>Reset this look</button>}
                </div>
            )}
        </div>
    )
}

export default NodePanel
