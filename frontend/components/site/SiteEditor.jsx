'use client'
import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, ChevronRightIcon, CopyIcon, EyeOffIcon, GripVerticalIcon, PlusIcon, RedoIcon, SparklesIcon, Trash2Icon, UndoIcon } from "lucide-react"
import { useImageCropper } from "@/components/ImageCropper"
import { drawerField as control } from "@/components/dashboard/Drawer"
import IconButton from "@/components/dashboard/IconButton"
import { thumbUrl } from "@/lib/images"
import { openQuestions, storeCategories } from "@/lib/site"
import { adoptSection, copyNode, copySection, countNodes, detachComponent, findNode, insertNodes, isFree, listAround, makeComponent, moveNode, newNode, removeNode, settle, updateNode } from "@/lib/site-nodes"
import Link from "@/components/Link"
import CssPanel from "./CssPanel"
import DesignPanel, { DesignField, withValue } from "./DesignPanel"
import toast from "react-hot-toast"
import DeviceToggle from "./DeviceToggle"
import FreePanel, { StartPanel, TokensPanel } from "./FreePanel"
import NodePanel from "./NodePanel"
import ProductPicker from "./ProductPicker"
import NewTabButton from "./NewTabButton"
import SiteFrame from "./SiteFrame"
import SiteSetup from "./SiteSetup"
import StoreSite from "./StoreSite"

// `bare` leaves the picture out, for a form that shows it another way.
export const ImageInput = ({ name, label, value, aspect, onChange, addImage, bare }) => {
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
            {value && !bare && <img src={thumbUrl(value)} alt="" className="mt-2 w-full rounded-lg border border-slate-200" />}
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

const example = (field) => field.fallback || (field.example && `For example: ${field.example}`)

const Field = ({ name, field, value, categories, store, onChange, onReset, addImage, asking }) => (
    <div>
        {asking && field.ask && <p className="mb-2 font-medium text-slate-800">{field.ask}</p>}
        {field.kind === 'image' ? (
            <ImageInput name={name} label={field.label} value={value} aspect={field.aspect} onChange={onChange} addImage={addImage} />
        ) : field.kind === 'products' ? (
            <ProductPicker label={field.label} store={store} value={value} max={field.max} onChange={onChange} />
        ) : (
            <label className="block">{field.label}
                {field.kind === 'choice' ? (
                    <select name={name} value={value} onChange={(e) => onChange(e.target.value)} className={control}>
                        {Object.entries(field.options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                ) : field.kind === 'category' ? (
                    <select name={name} value={value || ''} onChange={(e) => onChange(e.target.value)} className={control}>
                        <option value="">Choose automatically</option>
                        {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                        {value && !categories.includes(value) && <option value={value}>{value} (no products)</option>}
                    </select>
                ) : field.multiline ? (
                    <textarea name={name} rows={5} maxLength={field.max} value={value || ''} placeholder={example(field)} onChange={(e) => onChange(e.target.value)} className={`${control} resize-none`} />
                ) : (
                    <input type={field.kind === 'link' ? 'url' : 'text'} name={name} maxLength={field.max} value={value || ''} placeholder={example(field)} onChange={(e) => onChange(e.target.value)} className={control} />
                )}
            </label>
        )}
        {field.hint && <p className="mt-1 text-xs text-slate-400">{field.hint}</p>}
        {onReset && <button type="button" onClick={onReset} className="mt-1 text-xs font-medium text-green-700 hover:underline">Use the one from the template</button>}
    </div>
)

// The page next to its sections. Clicking a text or image on the page opens its field.
// onField(sectionId, key, value) changes one. With onSections the sections can also be added,
// moved, copied, removed and laid out. isChanged and onReset are for content over a template.
// `design` is { groups, presets, sectionStyle, onChange(design) } for the Design tab, and `css` is
// { value, max, onChange, onStyles } for the CSS tab. `max` is how many sections fit.
// `builder` (from the API) is what free sections are made of, and `history` undoes and redoes.
// onSections(sections, more) also gets the other parts of the page that changed with them:
// { tokens, components, design }. `aiHref` leads to where an AI app is connected.
// `title` names the page in its preview tab. `details` is an extra tab. With `setup` it opens on the questions the store left open, if any.
const SiteEditor = ({ title, blocks, page, store, addImage, onField, onSections, onCopy, isChanged, onReset, setup, details, design, css, max = 20, tab: asked, onTab, toolbar, builder, history, aiHref }) => {

    const [own, setOwn] = useState('Sections')
    const tab = asked ?? own
    const setTab = onTab ?? setOwn
    const tabs = ['Sections', design && 'Design', css && 'CSS', details && 'Details'].filter(Boolean)
    // The section that is being dragged, and the place it would go to.
    const [drag, setDrag] = useState(null)
    const [selected, setSelected] = useState(null)
    const [focus, setFocus] = useState(null)
    const [adding, setAdding] = useState(false)
    const [device, setDevice] = useState(() => window.innerWidth < 640 ? 'mobile' : 'desktop')
    const panel = useRef(null)
    const canvas = useRef(null)
    const added = useRef(null)
    const questions = openQuestions(blocks, page, store)
    // The steps are fixed when the setup opens, so an answer does not make its field disappear.
    const [guide, setGuide] = useState(() => setup && questions.length ? { steps: questions, step: 0 } : null)

    // The element that is picked, the one that was copied, and the one that is dragged with the place it would go to.
    const [picked, setPickedId] = useState(null)
    const [copied, setCopied] = useState(null)
    // On windows too narrow for both, the list of elements and the fields of one take turns.
    const [listed, setListed] = useState(false)
    const [moving, setMoving] = useState(null)
    // The component whose own elements are being changed.
    const [component, setComponent] = useState(null)
    const setPicked = (id) => {
        setPickedId(id)
        setListed(false)
    }
    const canFree = Boolean(builder && onSections && !page.theme)
    const found = canFree && picked ? findNode(page, picked) : null

    const section = page.sections.find(({ id }) => id === selected)
    const block = section && blocks[section.type]

    const open = (id, field) => {
        setTab('Sections')
        setGuide(null)
        setSelected(id)
        setPicked(null)
        setComponent(null)
        setFocus({ field })
    }
    const pick = (id) => {
        const at = findNode(page, id)
        if (!at) return
        setTab('Sections')
        setGuide(null)
        setPicked(id)
        setComponent(at.component ?? null)
        if (at.section) setSelected(at.section.id)
    }
    const change = (next) => onSections(next.sections, { tokens: next.tokens, components: next.components })
    const fits = (next) => {
        if (countNodes(next) <= builder.limits.nodes) return true
        toast.error(`A page can have up to ${builder.limits.nodes} elements`)
        return false
    }
    // Next to the picked element, in it if it holds others, or at the end of the section.
    const spot = () => {
        if (!found) return component ? { parent: page.components[component]?.node.id } : { section: section?.id }
        if (builder.nodes[found.node.type].holds) return { parent: found.node.id }
        return { parent: found.parent?.id, section: found.section?.id, index: found.index + 1 }
    }
    const around = listAround(found ? [...found.path, ...(builder.nodes[found.node.type].holds ? [found.node] : [])] : component && page.components[component] ? [page.components[component].node] : [])
    const put = (nodes, at = spot()) => {
        // The one element a component is made of has no place next to it.
        if (!at.parent && !at.section) return toast.error('Pick a container in the component first')
        const next = insertNodes(page, at, settle(page, nodes))
        if (!fits(next)) return
        change(next)
        setPicked(nodes[0].id)
        added.current = nodes[0].id
    }
    const actions = found && {
        copy: () => { setCopied(found.node); toast.success('Copied') },
        paste: () => copied && put([copyNode(copied)]),
        ...(!(found.component && !found.parent) && {
            duplicate: () => put([copyNode(found.node)], { parent: found.parent?.id, section: found.section?.id, index: found.index + 1 }),
            remove: () => { change(removeNode(page, picked)); setPicked(found.parent?.id ?? null) },
        }),
        ...(found.section && found.node.type !== 'component' && Object.keys(page.components || {}).length < builder.limits.components && {
            makeComponent: () => {
                const name = prompt('Name of the component')?.trim().slice(0, 40)
                const made = name && makeComponent(page, picked, name)
                if (!made) return
                change(made.page)
                setPicked(null)
            },
        }),
        ...(found.node.type === 'component' && page.components?.[found.node.props?.component] && {
            detach: () => { const next = detachComponent(page, picked); if (fits(next)) { change(next); setPicked(null) } },
            editComponent: () => pick(page.components[found.node.props.component].node.id),
        }),
    }
    const nodeDrag = {
        start: (event, id) => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', ''); setMoving({ id, over: null }) },
        // Beside each other the left half means before, below each other the upper one.
        over: (event, id, holds, only) => {
            if (!moving) return
            event.preventDefault()
            const box = event.currentTarget.getBoundingClientRect()
            const around = event.currentTarget.ownerDocument.defaultView.getComputedStyle(event.currentTarget.parentElement)
            const across = (around.display === 'flex' && around.flexDirection === 'row') || (around.display === 'grid' && around.gridTemplateColumns.includes(' '))
            const part = across ? (event.clientX - box.left) / box.width : (event.clientY - box.top) / box.height
            const place = only || (holds && part > 0.25 && part < 0.75) ? 'inside' : part < 0.5 ? 'before' : 'after'
            if (moving.over?.id !== id || moving.over.place !== place) setMoving({ ...moving, over: { id, place } })
        },
        drop: () => {
            if (moving?.over) {
                const next = moveNode(page, moving.id, moving.over.id, moving.over.place)
                if (next !== page) change(next)
                setPicked(moving.id)
            }
            setMoving(null)
        },
        end: () => setMoving(null),
    }

    const keys = useRef(null)
    keys.current = (event) => {
        if (event.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return
        const key = event.key.toLowerCase()
        const run = event.ctrlKey || event.metaKey
            ? { z: () => event.shiftKey ? history?.redo() : history?.undo(), y: () => history?.redo(), d: actions?.duplicate, v: copied && section && isFree(section) ? () => put([copyNode(copied)]) : null,
                // Text that is marked is what should be copied.
                c: event.view?.getSelection()?.toString() ? null : actions?.copy }[key]
            : { delete: actions?.remove, backspace: actions?.remove, escape: picked && (() => setPicked(null)) }[key]
        if (!run) return
        event.preventDefault()
        run()
    }
    const onKey = useCallback((event) => keys.current(event), [])
    useEffect(() => {
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onKey])


    useEffect(() => {
        if (focus?.field) panel.current?.querySelector(`[name="${focus.field}"]`)?.focus()
    }, [focus])

    // Brings a section into view when it is picked in the panel.
    const reveal = (id) => {
        const page = canvas.current?.querySelector('iframe')?.contentDocument
        const element = page?.getElementById(id) ?? page?.querySelector(`[data-n="${id}"]`)
        if (element) page.defaultView.scrollTo({ top: element.getBoundingClientRect().top + page.defaultView.scrollY - 100, behavior: 'smooth' })
    }
    // What was just added, once it is on the page.
    useEffect(() => {
        if (added.current) reveal(added.current)
        added.current = null
    }, [picked, selected])
    const goTo = (step) => {
        setGuide({ ...guide, step })
        setSelected(guide.steps[step - 1]?.id ?? null)
        if (step) reveal(guide.steps[step - 1].id)
    }
    const endSetup = () => {
        setGuide(null)
        setSelected(null)
    }
    const categories = storeCategories(store).map(({ name }) => name)
    const fields = ({ id, type, props }, keys, asking) => keys.map((key) => (
        <Field
            key={`${id} ${key}`}
            name={key}
            field={blocks[type].fields[key]}
            value={props[key]}
            categories={categories}
            store={store}
            onChange={(value) => onField(id, key, value)}
            onReset={!asking && blocks[type].fields[key].kind !== 'products' && isChanged?.(id, key) ? () => onReset(id, key) : null}
            addImage={addImage}
            asking={asking}
        />
    ))

    const moveTo = (index, to) => {
        const next = [...page.sections]
        next.splice(to, 0, ...next.splice(index, 1))
        onSections(next)
    }
    const newId = (type) => `${type.slice(0, 24)}-${Math.random().toString(36).slice(2, 8)}`
    // The copy goes right below. onCopy(from, to) copies what the store wrote over the template.
    const copy = (item, index) => {
        const made = isFree(item) ? copySection(item) : { ...structuredClone(item), id: newId(item.type) }
        if (made.nodes) made.nodes = settle(page, made.nodes)
        const sections = page.sections.toSpliced(index + 1, 0, made)
        if (builder && !fits({ ...page, sections })) return
        onSections(sections)
        onCopy?.(item.id, made.id)
        reveal(item.id)
    }
    const drop = () => {
        if (drag && drag.to !== null && drag.to !== drag.from) moveTo(drag.from, drag.to)
        setDrag(null)
    }
    const setStyle = (id, key, value) => onSections(page.sections.map((item) => {
        if (item.id !== id) return item
        const { style, ...rest } = item
        const next = withValue(style, key, value === '' || (key === 'height' && !value) ? undefined : value)
        return Object.keys(next).length ? { ...rest, style: next } : rest
    }))
    const styleFields = ({ type }) => Object.entries(design?.sectionStyle ?? {}).filter(([key, field]) =>
        (!page.theme || field.themes) && (field.only !== 'products' || blocks[type].lists) && !(key === 'hide' && blocks[type].always))
    const remove = ({ id, type }) => {
        if (!confirm(`Remove the ${blocks[type].label} section?`)) return
        onSections(page.sections.filter((item) => item.id !== id))
        if (selected === id) setSelected(null)
    }
    const add = (type) => {
        const props = Object.fromEntries(Object.entries(blocks[type].fields).map(([key, field]) => [key, field.kind === 'choice' ? Object.keys(field.options)[0] : field.kind === 'products' ? [] : '']))
        const id = newId(type)
        place({ id, type, props, ...(type === 'free' && { nodes: [] }) })
    }
    // Before the footer, if there is one. A header goes to the top.
    const place = (made) => {
        const last = page.sections.at(-1)
        const at = made.props.place === 'header' ? 0
            : !made.type.endsWith('footer') && made.props.place !== 'footer' && (last?.type.endsWith('footer') || last?.props.place === 'footer') ? page.sections.length - 1 : page.sections.length
        const sections = page.sections.toSpliced(at, 0, made)
        if (builder && !fits({ ...page, sections })) return
        onSections(sections)
        setAdding(false)
        open(made.id)
        added.current = made.id
    }
    // Everything on the page makes room for a ready one.
    const start = ({ label, page: ready }) => {
        if (!confirm(`Start from ${label}? It takes the place of the sections, colors and components of this draft. Nothing changes for shoppers until you publish.`)) return
        onSections(structuredClone(ready.sections), { tokens: ready.tokens, components: ready.components, design: ready.design ?? {} })
        setSelected(null)
        setPicked(null)
        setComponent(null)
    }
    const addable = Object.entries(blocks).filter(([, { theme, blocked }]) => theme === page.theme && !blocked).filter(([type, { once }]) => !once || !page.sections.some((item) => item.type === type))

    return (
        <div className={`grid gap-4 text-sm text-slate-500 lg:min-h-0 lg:flex-1 lg:grid-rows-[minmax(0,1fr)] ${found ? 'lg:grid-cols-[20rem_1fr] 2xl:grid-cols-[18rem_1fr_20rem]' : 'lg:grid-cols-[20rem_1fr]'}`}>
            <div ref={panel} className={`${found && !listed ? 'max-2xl:hidden' : ''} flex min-h-0 flex-col rounded-xl bg-white border border-slate-100 max-lg:order-2`}>
                {tabs.length > 1 && (
                    <div className="flex gap-1 border-b border-slate-100 px-4 py-2">
                        {tabs.map((name) => (
                            <button key={name} type="button" onClick={() => setTab(name)} aria-pressed={name === tab} className={`rounded-lg px-3 py-2 transition ${name === tab ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}>{name}</button>
                        ))}
                    </div>
                )}
                {/* relative: it holds the hidden file inputs, which would make the whole page longer. */}
                <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
                    {tab === 'Details' ? details : tab === 'Design' ? (
                        <>
                            <DesignPanel groups={design.groups} presets={design.presets} theme={page.theme} design={page.design} onChange={design.onChange} />
                            {canFree && <TokensPanel page={page} onChange={change} />}
                        </>
                    ) : tab === 'CSS' ? <CssPanel theme={page.theme} {...css} /> : guide ? (
                        <SiteSetup store={store} blocks={blocks} steps={guide.steps} step={guide.step} onStep={goTo} onDone={endSetup}>
                            {({ id, keys }) => fields(page.sections.find((item) => item.id === id), keys, true)}
                        </SiteSetup>
                    ) : component && canFree && page.components?.[component] ? (
                        <FreePanel key={component} page={page} builder={builder} component={component} picked={picked} onPick={(id) => { pick(id); reveal(id) }} drag={nodeDrag} over={moving?.over} around={around} onAdd={(type, props) => put([newNode(page, type, props)])} onChange={change} onComponent={(id) => pick(page.components[id].node.id)} onBack={() => { setComponent(null); setPicked(null) }} />
                    ) : block ? (
                        <div className="space-y-5">
                            <div>
                                <button type="button" onClick={() => setSelected(null)} className="flex items-center gap-1 font-medium text-green-700 hover:underline"><ArrowLeftIcon size={14} /> All sections</button>
                                <h2 className="mt-3 text-base font-medium text-slate-800">{block.label}</h2>
                                {block.hint && <p className="mt-1 text-slate-400">{block.hint}</p>}
                            </div>
                            {fields(section, Object.keys(block.fields).filter((key) => onSections ? setup || block.fields[key].kind !== 'products' : !block.fields[key].layout))}
                            {canFree && isFree(section) && <FreePanel key={component || section.id} page={page} builder={builder} section={section} picked={picked} onPick={(id) => { pick(id); reveal(id) }} drag={nodeDrag} over={moving?.over} around={around} onAdd={(type, props) => put([newNode(page, type, props)])} onChange={change} onComponent={(id) => pick(page.components[id].node.id)} />}
                            {onSections && styleFields(section).length > 0 && (
                                <div className="space-y-4 border-t border-slate-100 pt-5">
                                    <h3 className="font-medium text-slate-800">This section</h3>
                                    {styleFields(section).map(([key, field]) => <DesignField key={`${section.id} ${key}`} name={key} field={field} value={section.style?.[key]} onChange={(value) => setStyle(section.id, key, value)} />)}
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            {setup && questions.length > 0 && (
                                <button type="button" onClick={() => setGuide({ steps: questions, step: 0 })} className="mb-4 w-full rounded-lg bg-green-50 px-3 py-2.5 text-left text-green-700 hover:bg-green-100">
                                    <span className="font-medium">{questions.length === 1 ? 'One part still needs' : `${questions.length} parts still need`} your answer.</span> Continue the setup
                                </button>
                            )}
                            <p className="mb-3 text-slate-400">Click a text or image on the page, or pick a section.{onSections && ' Drag a section to move it.'}</p>
                            <ul className="space-y-1">
                                {page.sections.map((item, index) => (
                                    <li
                                        key={item.id}
                                        draggable={Boolean(onSections)}
                                        onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); setDrag({ from: index, to: null }) }}
                                        onDragOver={(e) => { if (!drag) return; e.preventDefault(); if (drag.to !== index) setDrag({ ...drag, to: index }) }}
                                        onDrop={(e) => { e.preventDefault(); drop() }}
                                        onDragEnd={() => setDrag(null)}
                                        className={`flex items-center rounded-lg border ${drag?.from === index ? 'opacity-40' : ''} ${drag && drag.to === index && drag.from !== index ? 'border-green-500 bg-green-50' : 'border-slate-100'}`}
                                    >
                                        {onSections && <GripVerticalIcon size={16} aria-hidden="true" className="ml-1.5 shrink-0 cursor-grab text-slate-300" />}
                                        <button type="button" onClick={() => { open(item.id); reveal(item.id) }} className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-slate-700 hover:bg-slate-50">
                                            <span className="flex min-w-0 items-center gap-2"><span className="truncate">{(isFree(item) && item.props.title) || blocks[item.type]?.label}</span>{item.style?.hide && <EyeOffIcon size={14} aria-label={item.style.hide === 'mobile' ? 'Hidden on phones' : 'Only on phones'} className="shrink-0 text-slate-400" />}</span>
                                            {!onSections && <ChevronRightIcon size={16} className="shrink-0 text-slate-400" />}
                                        </button>
                                        {onSections && (
                                            <div className="flex shrink-0">
                                                <IconButton icon={ArrowUpIcon} label={`Move ${blocks[item.type]?.label} up`} disabled={!index} onClick={() => moveTo(index, index - 1)} />
                                                <IconButton icon={ArrowDownIcon} label={`Move ${blocks[item.type]?.label} down`} disabled={index === page.sections.length - 1} onClick={() => moveTo(index, index + 1)} />
                                                {!blocks[item.type]?.once && page.sections.length < max && <IconButton icon={CopyIcon} label={`Copy ${blocks[item.type]?.label}`} onClick={() => copy(item, index)} />}
                                                <IconButton icon={Trash2Icon} label={`Remove ${blocks[item.type]?.label}`} danger onClick={() => remove(item)} />
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                            {onSections && page.sections.length < max && (
                                <div className="mt-4">
                                    <button type="button" onClick={() => setAdding(!adding)} aria-expanded={adding} className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"><PlusIcon size={16} /> Add section</button>
                                    {adding && (
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {addable.map(([type, { label }]) => <button key={type} type="button" onClick={() => add(type)} className="rounded-lg border border-slate-200 px-3 py-2 text-slate-600 hover:border-green-400 hover:text-green-700">{label}</button>)}
                                        </div>
                                    )}
                                </div>
                            )}
                            {canFree && <StartPanel page={page} starters={builder.starters} full={page.sections.length >= max} onSection={(item, from) => place(adoptSection(item, from))} onStart={start} />}
                            {aiHref && canFree && (
                                <div className="mt-6 rounded-lg bg-slate-50 p-3">
                                    <p className="flex items-center gap-2 font-medium text-slate-800"><SparklesIcon size={16} /> Let an AI app design it</p>
                                    <p className="mt-1">Connect Claude or another AI app, and ask it for example: “Redesign my store page like a quiet fashion magazine, with my products in two large columns.” It changes this draft. You look at it and publish.</p>
                                    <Link href={aiHref} className="mt-2 inline-block font-medium text-green-700 hover:underline">Connect an AI app</Link>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
            <div ref={canvas} className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl bg-white border border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-2">
                    <div className="flex items-center gap-1">
                        <DeviceToggle device={device} onChange={setDevice} />
                        {history && (
                            <>
                                <IconButton icon={UndoIcon} label="Undo" disabled={!history.canUndo} onClick={history.undo} />
                                <IconButton icon={RedoIcon} label="Redo" disabled={!history.canRedo} onClick={history.redo} />
                            </>
                        )}
                        <NewTabButton title={title} store={store} page={page} />
                    </div>
                    {toolbar}
                </div>
                <SiteFrame device={device} onKey={onKey} className="h-[60dvh] lg:h-auto lg:min-h-0 lg:flex-1">
                    <StoreSite store={store} page={page} edit={{ selected, onSelect: open, node: picked, onNode: canFree ? pick : () => {}, over: moving?.over, drag: canFree ? nodeDrag : null }} />
                </SiteFrame>
            </div>
            {found && (
                <div className={`${listed ? 'max-2xl:hidden' : ''} relative min-h-0 overflow-y-auto overscroll-contain rounded-xl bg-white border border-slate-100 p-4 max-2xl:order-first max-lg:order-2`}>
                    <button type="button" onClick={() => setListed(true)} className="mb-3 flex items-center gap-1 font-medium text-green-700 hover:underline 2xl:hidden"><ArrowLeftIcon size={14} /> All elements, and add one</button>
                    {found.path.length > 0 && (
                        <p className="mb-3 flex flex-wrap items-center gap-1 text-xs">
                            {found.path.map((one) => <button key={one.id} type="button" onClick={() => pick(one.id)} className="flex items-center gap-1 text-slate-500 hover:text-green-700">{builder.nodes[one.type].label} <ChevronRightIcon size={12} /></button>)}
                        </p>
                    )}
                    <NodePanel key={picked} found={found} page={page} store={store} builder={{ ...builder, sectionNames: Object.fromEntries(Object.entries(blocks).map(([type, { label }]) => [type, label])) }} device={device} onDevice={setDevice} categories={categories} addImage={addImage} ImageInput={ImageInput} actions={actions} canPaste={Boolean(copied)} onChange={(node) => change(updateNode(page, picked, () => node))} />
                </div>
            )}
        </div>
    )
}

export default SiteEditor
