'use client'
import { useState } from "react"
import { EyeIcon, SlidersHorizontalIcon, Undo2Icon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import Drawer, { drawerField } from "@/components/dashboard/Drawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import Toggle from "@/components/dashboard/Toggle"
import SitePreview from "@/components/site/SitePreview"
import { api } from "@/lib/api"
import { useLoaded } from "@/lib/loaded"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Store', sort: (store) => store.name },
    { label: 'Page' },
    { label: 'Last published', className: 'hidden md:table-cell', sort: (store) => store.publishedAt || '', desc: true },
    { label: 'Refused in 30 days', className: 'hidden lg:table-cell', sort: (store) => store.refused, desc: true },
    { label: 'Action' },
]
const filters = [{ label: 'Any state', options: [
    { label: 'Taken down', test: ({ control }) => control.suspended },
    { label: 'Restricted', test: ({ control }) => !control.customization || !control.customCss },
    { label: 'Something refused', test: ({ refused }) => refused > 0 },
] }]
const kinds = { published: 'Published', reverted: 'Went back', unpublished: 'Unpublished', changed: 'Changed', refused: 'Refused', control: 'Admin' }
const when = (date) => new Date(date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const looks = { null: 'Standard', playful: 'Playful', loom: 'Loom', stride: 'Stride', blocks: 'Blocks', notch: 'Notch', bloom: 'Bloom', market: 'Market', drop: 'Drop' }

const Row = ({ title, text, ...toggle }) => (
    <div className="flex items-start justify-between gap-4">
        <div><p className="text-slate-800">{title}</p><p className="mt-0.5 text-xs text-slate-400">{text}</p></div>
        <Toggle label={title} {...toggle} />
    </div>
)

// The limits every store has.
const Limits = ({ settings, sections, onClose }) => {
    const [form, setForm] = useState(settings)
    const [saving, setSaving] = useState(false)
    const set = (change) => setForm({ ...form, ...change })
    const flip = (type) => set({ blockedSections: form.blockedSections.includes(type) ? form.blockedSections.filter((item) => item !== type) : [...form.blockedSections, type] })
    const save = async () => {
        setSaving(true)
        const body = { ...form, maxSections: Number(form.maxSections), maxCssBytes: Number(form.maxCssBytes) }
        const saved = await notify(api('/api/admin/storefronts/settings', { method: 'PUT', body }), 'Saving...', 'Limits saved')
        setSaving(false)
        if (saved) onClose()
    }
    return (
        <Drawer title="Limits" text="For the pages of all stores" onClose={onClose} onSubmit={save} saving={saving} dirty={JSON.stringify(form) !== JSON.stringify(settings)}>
            <div className="space-y-5">
                <Row title="Stores can change the design" text="Off: only texts and images. Published pages stay as they are." checked={form.customization} onChange={() => set({ customization: !form.customization })} />
                <Row title="Custom CSS" text="Off: it stops working on all pages right away, and is kept." checked={form.customCss} onChange={() => set({ customCss: !form.customCss })} />
                <label className="block">Sections on a page<input type="number" min={5} max={40} value={form.maxSections} onChange={(e) => set({ maxSections: e.target.value })} className={drawerField} /></label>
                <label className="block">Size of custom CSS, in bytes<input type="number" min={1000} max={50000} step={1000} value={form.maxCssBytes} onChange={(e) => set({ maxCssBytes: e.target.value })} className={drawerField} /></label>
                <fieldset>
                    <legend className="text-slate-800">Sections stores can use</legend>
                    <p className="mt-0.5 text-xs text-slate-400">One you turn off is gone from published pages too.</p>
                    {Object.entries(looks).map(([theme, label]) => (
                        <div key={theme} className="mt-3">
                            <p className="text-xs font-medium text-slate-500">{label}</p>
                            {sections.filter((section) => String(section.theme) === theme).map((section) => (
                                <label key={section.type} className="mt-1.5 flex items-center gap-2 text-slate-700">
                                    <input type="checkbox" checked={!form.blockedSections.includes(section.type)} onChange={() => flip(section.type)} className="accent-green-600" /> {section.label}
                                </label>
                            ))}
                        </div>
                    ))}
                </fieldset>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs">Stores cannot add HTML or JavaScript of their own. There is no switch for it, because it would need a web address apart from this site to be safe.</p>
            </div>
        </Drawer>
    )
}

// One store: what it may do, its versions, and what happened.
const StoreSheet = ({ id, onClose }) => {
    const { data, failed } = useLoaded(`/api/admin/storefronts/${id}`)
    const [reason, setReason] = useState(null)
    const [preview, setPreview] = useState(null)
    const save = (body, success) => notify(api(`/api/admin/storefronts/${id}`, { method: 'PUT', body }), 'Saving...', success)
    const flip = (key, on, off, question) => {
        const value = !data.control[key]
        if (question && value === question.at && !confirm(question.text)) return
        save({ [key]: value, ...(reason !== null && { reason }) }, value ? on : off)
    }
    const show = async (number) => {
        const [version, store] = await notify(Promise.all([api(`/api/admin/storefronts/${id}/versions/${number}`), api(`/api/stores/${data.slug}`)]), 'Loading version...', 'Version loaded') || []
        if (version) setPreview({ title: `${data.name}, version ${number}`, page: version.page, store })
    }
    const revert = (number) => {
        if (confirm(`Make version ${number} of ${data.name} live again? The owner sees it in the publish log.`)) notify(api(`/api/admin/storefronts/${id}/versions/${number}/revert`, { method: 'POST' }), 'Publishing...', `Version ${number} is live again`)
    }

    return (
        <Drawer wide title={data?.name || 'Store page'} text={data && `/b/${data.slug}`} onClose={onClose}>
            {!data ? (failed ? <p>{failed}</p> : <Loading />) : (
                <div className="space-y-6">
                    <div className="space-y-5">
                        <Row title="Page taken down" text="Shoppers see the standard page. The store and its orders go on." checked={data.control.suspended} onChange={() => flip('suspended', 'The page is taken down', 'The page is back', { at: true, text: `Take the page of ${data.name} down? Shoppers see the standard page right away.` })} />
                        <Row title="Can change the design" text="Off: only texts and images, and no going back to older versions." checked={data.control.customization} onChange={() => flip('customization', 'Design is on', 'Design is off')} />
                        <Row title="Custom CSS" text="Off: it stops working on the published page too." checked={data.control.customCss} onChange={() => flip('customCss', 'Custom CSS is on', 'Custom CSS is off')} />
                        <label className="block">Reason, which the owner can read
                            <input type="text" maxLength={300} value={reason ?? data.control.reason} onChange={(e) => setReason(e.target.value)} onBlur={() => reason !== null && reason !== data.control.reason && save({ reason }, 'Reason saved')} className={drawerField} />
                        </label>
                    </div>
                    <div>
                        <h3 className="mb-2 font-medium text-slate-800">Versions</h3>
                        {data.versions.length ? (
                            <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-100">
                                {data.versions.map((version) => (
                                    <li key={version.number} className="flex items-center justify-between gap-3 px-3 py-2">
                                        <span className="min-w-0"><span className="font-medium text-slate-800">{version.number}</span> {version.live && <StatusPill value="Live" tone="active" />}<span className="block truncate text-xs text-slate-400">{when(version.createdAt)}, {version.publishedBy}{version.note && `: ${version.note}`}</span></span>
                                        <span className="flex shrink-0">
                                            <IconButton icon={EyeIcon} label={`Preview version ${version.number}`} onClick={() => show(version.number)} />
                                            {version.canRevert && <IconButton icon={Undo2Icon} label={`Make version ${version.number} live`} onClick={() => revert(version.number)} />}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-slate-400">Nothing published yet</p>}
                    </div>
                    <div>
                        <h3 className="mb-2 font-medium text-slate-800">Log</h3>
                        {data.events.length ? (
                            <ul className="space-y-3">
                                {data.events.map((event) => (
                                    <li key={event.id}>
                                        <StatusPill value={kinds[event.kind] || event.kind} tone={{ refused: 'pending', published: 'active' }[event.kind] || 'off'} /> <span className="break-words text-slate-700">{event.detail}</span>
                                        <span className="block text-xs text-slate-400">{when(event.createdAt)}, {event.actor}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-slate-400">Nothing happened yet</p>}
                    </div>
                </div>
            )}
            {preview && <SitePreview title={preview.title} store={preview.store} page={preview.page} onClose={() => setPreview(null)} />}
        </Drawer>
    )
}

export default function StorePages() {

    const { data, failed } = useLoaded('/api/admin/storefronts')
    const [open, setOpen] = useState(null)
    const [limits, setLimits] = useState(false)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const state = ({ control, live }) => control.suspended ? ['Taken down', 'pending'] : live ? [`Version ${live}`, 'active'] : ['Standard page', 'off']

    return (
        <>
            <AdminTabs group="Templates" />
            <TableCard
                items={data.stores}
                noun={data.stores.length === 1 ? 'store' : 'stores'}
                columns={columns}
                filters={filters}
                empty="No store has made a page yet"
                searchText={(store) => `${store.name} ${store.slug}`}
                action={<button type="button" onClick={() => setLimits(true)} className="rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Limits</button>}
                renderRow={(store) => {
                    const [label, tone] = state(store)
                    return (
                        <tr key={store.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="px-4 py-3"><p className="font-medium text-slate-800">{store.name}</p><Link href={`/b/${store.slug}`} target="_blank" className="text-xs text-green-700 hover:underline">/b/{store.slug}</Link></td>
                            <td className="px-4 py-3">
                                <StatusPill value={label} tone={tone} />
                                {!store.control.suspended && (!store.control.customization || !store.control.customCss) && <p className="mt-1 text-xs text-amber-600">Restricted</p>}
                            </td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{store.publishedAt ? when(store.publishedAt) : '—'}</td>
                            <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{store.refused || '—'}</td>
                            <td className="px-4 py-3"><IconButton icon={SlidersHorizontalIcon} label={`Manage the page of ${store.name}`} onClick={() => setOpen(store.id)} /></td>
                        </tr>
                    )
                }}
            />
            {limits && <Limits settings={data.settings} sections={data.sections} onClose={() => setLimits(false)} />}
            {open && <StoreSheet id={open} onClose={() => setOpen(null)} />}
        </>
    )
}
