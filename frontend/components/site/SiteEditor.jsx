'use client'
import { useEffect, useRef, useState } from "react"
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, ChevronRightIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useImageCropper } from "@/components/ImageCropper"
import { drawerField as control } from "@/components/dashboard/Drawer"
import IconButton from "@/components/dashboard/IconButton"
import { thumbUrl } from "@/lib/images"
import DeviceToggle from "./DeviceToggle"
import SiteFrame from "./SiteFrame"
import StoreSite from "./StoreSite"

export const ImageInput = ({ name, label, value, aspect, onChange, addImage }) => {
    const [cropper, crop] = useImageCropper()
    const pick = async (e) => {
        const [file] = e.target.files
        e.target.value = ''
        const cropped = await crop(file, { title: 'Crop image', aspect })
        if (cropped) onChange(addImage(cropped))
    }
    return (
        <div>
            <p>{label}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {value && <img src={thumbUrl(value)} alt="" className="mt-2 w-full rounded-lg border border-slate-200" />}
            <div className="mt-2 flex items-center gap-3">
                <label className="cursor-pointer rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 focus-within:ring-2 focus-within:ring-green-400">
                    {value ? 'Change image' : 'Choose image'}
                    <input type="file" name={name} aria-label={label} accept="image/png,image/jpeg,image/webp" onChange={pick} className="sr-only" />
                </label>
                {value && <button type="button" onClick={() => onChange('')} className="text-red-500 hover:text-red-800">Remove</button>}
            </div>
            {cropper}
        </div>
    )
}

const Field = ({ name, field, value, onChange, onReset, addImage }) => (
    <div>
        {field.kind === 'image' ? (
            <ImageInput name={name} label={field.label} value={value} aspect={field.aspect} onChange={onChange} addImage={addImage} />
        ) : (
            <label className="block">{field.label}
                {field.kind === 'choice' ? (
                    <select name={name} value={value} onChange={(e) => onChange(e.target.value)} className={control}>
                        {Object.entries(field.options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                ) : field.multiline ? (
                    <textarea name={name} rows={5} maxLength={field.max} value={value || ''} placeholder={field.fallback} onChange={(e) => onChange(e.target.value)} className={`${control} resize-none`} />
                ) : (
                    <input type="text" name={name} maxLength={field.max} value={value || ''} placeholder={field.fallback} onChange={(e) => onChange(e.target.value)} className={control} />
                )}
            </label>
        )}
        {field.hint && <p className="mt-1 text-xs text-slate-400">{field.hint}</p>}
        {onReset && <button type="button" onClick={onReset} className="mt-1 text-xs font-medium text-green-700 hover:underline">Use the one from the template</button>}
    </div>
)

// The page next to its sections. Clicking a text or image on the page opens its field.
// onField(sectionId, key, value) changes one. With onSections the sections can also be added,
// moved, removed and laid out. isChanged and onReset are for content over a template.
// `details` is an extra tab.
const SiteEditor = ({ blocks, page, store, addImage, onField, onSections, isChanged, onReset, details, tab = 'Sections', onTab, toolbar }) => {

    const [selected, setSelected] = useState(null)
    const [focus, setFocus] = useState(null)
    const [adding, setAdding] = useState(false)
    const [device, setDevice] = useState(() => window.innerWidth < 640 ? 'mobile' : 'desktop')
    const panel = useRef(null)

    const section = page.sections.find(({ id }) => id === selected)
    const block = section && blocks[section.type]

    const open = (id, field) => {
        onTab?.('Sections')
        setSelected(id)
        setFocus({ field })
    }

    useEffect(() => {
        if (focus?.field) panel.current?.querySelector(`[name="${focus.field}"]`)?.focus()
    }, [focus])

    const move = (index, by) => {
        const next = [...page.sections]
        next.splice(index + by, 0, ...next.splice(index, 1))
        onSections(next)
    }
    const remove = ({ id, type }) => {
        if (!confirm(`Remove the ${blocks[type].label} section?`)) return
        onSections(page.sections.filter((item) => item.id !== id))
        if (selected === id) setSelected(null)
    }
    const add = (type) => {
        const props = Object.fromEntries(Object.entries(blocks[type].fields).map(([key, field]) => [key, field.kind === 'choice' ? Object.keys(field.options)[0] : '']))
        const id = `${type}-${Math.random().toString(36).slice(2, 8)}`
        // Before the footer, if there is one.
        const at = type !== 'footer' && page.sections.at(-1)?.type === 'footer' ? page.sections.length - 1 : page.sections.length
        onSections([...page.sections.slice(0, at), { id, type, props }, ...page.sections.slice(at)])
        setAdding(false)
        open(id)
    }
    const addable = Object.entries(blocks).filter(([type, { once }]) => !once || !page.sections.some((item) => item.type === type))

    return (
        <div className="grid gap-4 text-sm text-slate-500 lg:grid-cols-[20rem_1fr]">
            <div ref={panel} className="flex flex-col rounded-xl border border-slate-100 max-lg:order-2 lg:h-[calc(100dvh-13rem)] lg:min-h-96">
                {details && (
                    <div className="flex gap-1 border-b border-slate-100 px-4 py-2">
                        {['Sections', 'Details'].map((name) => (
                            <button key={name} type="button" onClick={() => onTab(name)} aria-pressed={name === tab} className={`rounded-lg px-3 py-2 transition ${name === tab ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}>{name}</button>
                        ))}
                    </div>
                )}
                <div className="flex-1 overflow-y-auto p-4">
                    {details && tab === 'Details' ? details : block ? (
                        <div className="space-y-5">
                            <div>
                                <button type="button" onClick={() => setSelected(null)} className="flex items-center gap-1 font-medium text-green-700 hover:underline"><ArrowLeftIcon size={14} /> All sections</button>
                                <h2 className="mt-3 text-base font-medium text-slate-800">{block.label}</h2>
                                {block.hint && <p className="mt-1 text-slate-400">{block.hint}</p>}
                            </div>
                            {Object.entries(block.fields).filter(([, field]) => onSections || !field.layout).map(([key, field]) => (
                                <Field
                                    key={`${section.id} ${key}`}
                                    name={key}
                                    field={field}
                                    value={section.props[key]}
                                    onChange={(value) => onField(section.id, key, value)}
                                    onReset={isChanged?.(section.id, key) ? () => onReset(section.id, key) : null}
                                    addImage={addImage}
                                />
                            ))}
                        </div>
                    ) : (
                        <>
                            <p className="mb-3 text-slate-400">Click a text or image on the page, or pick a section.</p>
                            <ul className="space-y-1">
                                {page.sections.map((item, index) => (
                                    <li key={item.id} className="flex items-center rounded-lg border border-slate-100">
                                        <button type="button" onClick={() => open(item.id)} className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-slate-700 hover:bg-slate-50">
                                            <span className="truncate">{blocks[item.type]?.label}</span>
                                            {!onSections && <ChevronRightIcon size={16} className="shrink-0 text-slate-400" />}
                                        </button>
                                        {onSections && (
                                            <div className="flex shrink-0">
                                                <IconButton icon={ArrowUpIcon} label={`Move ${blocks[item.type]?.label} up`} disabled={!index} onClick={() => move(index, -1)} />
                                                <IconButton icon={ArrowDownIcon} label={`Move ${blocks[item.type]?.label} down`} disabled={index === page.sections.length - 1} onClick={() => move(index, 1)} />
                                                <IconButton icon={Trash2Icon} label={`Remove ${blocks[item.type]?.label}`} danger onClick={() => remove(item)} />
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                            {onSections && page.sections.length < 20 && (
                                <div className="mt-4">
                                    <button type="button" onClick={() => setAdding(!adding)} aria-expanded={adding} className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"><PlusIcon size={16} /> Add section</button>
                                    {adding && (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {addable.map(([type, { label }]) => <button key={type} type="button" onClick={() => add(type)} className="rounded-lg border border-slate-200 px-3 py-2 text-slate-600 hover:border-green-400 hover:text-green-700">{label}</button>)}
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
            <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-2">
                    <DeviceToggle device={device} onChange={setDevice} />
                    {toolbar}
                </div>
                <SiteFrame device={device} className="h-[60dvh] lg:h-auto lg:flex-1">
                    <StoreSite store={store} page={page} edit={{ selected, onSelect: open }} />
                </SiteFrame>
            </div>
        </div>
    )
}

export default SiteEditor
