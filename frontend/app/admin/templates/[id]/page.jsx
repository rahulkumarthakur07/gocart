'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"
import { drawerField as control } from "@/components/dashboard/Drawer"
import SiteEditor, { ImageInput } from "@/components/site/SiteEditor"
import TemplateThumb, { hasPicture } from "@/components/site/TemplateThumb"
import { api } from "@/lib/api"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { useHistory } from "@/lib/history"
import { notify } from "@/lib/notify"
import { useSiteImages, useUnsavedWarning } from "@/lib/site"
import Required from "@/components/Required"

const gray = "rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-60"
const startWith = ['header', 'hero', 'products', 'contact', 'footer']
// Whoever uses the editor for a style or a new kind of section wants the designed look.
const designed = (blocks, page) => !page.theme && !page.design && page.sections.some(({ type, style }) => style || blocks[type].designed) ? { ...page, design: {} } : page

// A page to start from, with every field empty and the first of each choice. A theme starts with
// all of its sections.
const newPage = (blocks, theme) => ({
    ...(theme ? { theme } : {}),
    sections: (theme ? Object.keys(blocks).filter((type) => blocks[type].theme === theme) : startWith).map((type) => ({
        id: type,
        type,
        props: Object.fromEntries(Object.entries(blocks[type].fields).map(([key, field]) => [key, field.kind === 'choice' ? Object.keys(field.options)[0] : ''])),
    })),
})
const editable = ({ name, description, thumbnail, planIds, draft }) => ({ name, description, thumbnail, planIds, page: draft })

export default function EditTemplate() {

    const { id } = useParams()
    const router = useRouter()
    const currency = useDefaultCurrency()
    const images = useSiteImages()
    const [data, setData] = useState(null)
    // The template as last saved, or null for a new one.
    const [saved, setSaved] = useState(null)
    const [form, setForm] = useState(null)
    const [clean, setClean] = useState('')
    const [stores, setStores] = useState([])
    const [store, setStore] = useState(null)
    const [tab, setTab] = useState('Sections')
    const [failed, setFailed] = useState('')
    const [saving, setSaving] = useState(false)

    const history = useHistory(form, setForm)

    const show = (template) => {
        history.skip()
        const next = editable(template)
        setSaved(template)
        setForm(next)
        setClean(JSON.stringify(next))
    }
    // Real products and offers make the preview honest. The store itself is not changed.
    const pickStore = (slug) => api(`/api/stores/${slug}`).then(setStore).catch((error) => toast.error(error.message))

    useEffect(() => {
        Promise.all([api('/api/admin/templates'), api('/api/stores')])
            .then(([loaded, live]) => {
                setData(loaded)
                setStores(live)
                if (live.length) pickStore(live[0].slug)
                if (id === 'new') {
                    const blank = { name: '', description: '', thumbnail: '', planIds: [], page: newPage(loaded.blocks) }
                    setForm(blank)
                    setClean(JSON.stringify(blank))
                    return
                }
                const template = loaded.templates.find((item) => item.id === id)
                if (template) show(template)
                else setFailed('Template not found')
            })
            .catch((error) => setFailed(error.message))
    }, [id])

    const dirty = Boolean(form) && JSON.stringify(form) !== clean
    useUnsavedWarning(dirty)

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!form) return <Loading />

    const sample = store || {
        id: '', name: 'Store name', description: 'The description of the store.', logo: '', address: 'Address', email: 'email@example.com', contact: 'Phone number',
        products: [], offers: [], rating: { count: 0, average: 0 }, currency,
    }
    const set = (change) => setForm((current) => ({ ...current, ...change }))
    const setSections = (sections, more) => set({ page: designed(data.blocks, { ...form.page, sections, ...more }) })
    const setTheme = (theme) => {
        if (JSON.stringify(form.page) !== JSON.stringify(newPage(data.blocks, form.page.theme)) && !confirm('Start over with this look? The sections you have now are removed.')) return
        set({ page: newPage(data.blocks, theme) })
    }
    const setField = (sectionId, key, value) => setForm((current) => ({
        ...current,
        page: { ...current.page, sections: current.page.sections.map((section) => section.id === sectionId ? { ...section, props: { ...section.props, [key]: value } } : section) },
    }))

    const send = async () => {
        const body = await images.upload(form)
        return saved ? api(`/api/admin/templates/${saved.id}`, { method: 'PATCH', body }) : api('/api/admin/templates', { method: 'POST', body })
    }
    const finish = (template) => {
        show(template)
        if (id === 'new') router.replace(`/admin/templates/${template.id}`)
    }
    const named = () => {
        if (form.name.trim()) return true
        setTab('Details')
        toast.error('Give the template a name')
        return false
    }

    const save = async () => {
        if (!named()) return
        setSaving(true)
        const template = await notify(send(), 'Saving template...', 'Template saved')
        setSaving(false)
        if (template) finish(template)
    }

    const publish = async () => {
        if (!named() || !confirm(`Publish ${form.name}? Vendors on its plans can choose it. Stores that already use it keep their page until they update it themselves.`)) return
        const run = async () => {
            const template = dirty || !saved ? await send() : saved
            show(template)
            return template.isPublished && !template.changed ? template : api(`/api/admin/templates/${template.id}/publish`, { method: 'POST' })
        }
        setSaving(true)
        const template = await notify(run(), 'Publishing...', 'Template published')
        setSaving(false)
        if (template) finish(template)
    }

    const togglePlan = (planId) => set({ planIds: form.planIds.includes(planId) ? form.planIds.filter((item) => item !== planId) : [...form.planIds, planId] })

    const details = (
        <div className="space-y-5">
            <p className="text-slate-400">These apply as soon as you save. The page itself waits until you publish.</p>
            <label className="block">Name<Required /><input type="text" aria-required name="name" maxLength={60} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Template name" className={control} /></label>
            <label className="block">Description<textarea name="description" rows={3} maxLength={200} value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="What kind of store it suits" className={`${control} resize-none`} /></label>
            {!saved && (
                <label className="block">Look
                    <select value={form.page.theme || ''} onChange={(e) => setTheme(e.target.value)} className={control}>
                        <option value="">Standard</option>
                        {Object.entries(data.themes).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                    <span className="mt-1 block text-xs text-slate-400">You cannot change it after the first save.</span>
                </label>
            )}
            <fieldset>
                <legend>Plans that include it</legend>
                {data.plans.map((plan) => (
                    <label key={plan.id} className="mt-2 flex items-center gap-2 text-slate-700">
                        <input type="checkbox" checked={form.planIds.includes(plan.id)} onChange={() => togglePlan(plan.id)} className="accent-green-600" /> {plan.name}
                    </label>
                ))}
            </fieldset>
            <div>
                <p>Thumbnail</p>
                <TemplateThumb template={{ id: saved?.id, name: form.name, thumbnail: form.thumbnail }} page={form.page} className="mt-2 w-full" />
                <p className="mt-1 text-xs text-slate-400">{form.thumbnail ? 'Your own picture.' : hasPicture({ id: saved?.id }) ? 'The picture that comes with this template.' : 'There is no picture yet, so lists show this sketch of the sections.'} Admins and vendors see it when they choose a template.</p>
            </div>
            <ImageInput bare name="thumbnail" label="Choose your own (4 to 3, at best 800 by 600)" value={form.thumbnail} aspect={4 / 3} onChange={(thumbnail) => set({ thumbnail })} addImage={images.add} />
        </div>
    )

    return (
        <div data-fills className="text-sm text-slate-500 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link href="/admin/templates" aria-label="Back to templates" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ArrowLeftIcon size={18} /></Link>
                    <button type="button" onClick={() => setTab('Details')} title="Change the thumbnail" aria-label="Change the thumbnail" className="max-sm:hidden"><TemplateThumb template={{ id: saved?.id, name: form.name, thumbnail: form.thumbnail }} page={form.page} className="w-14" /></button>
                    <div>
                        <h2 className="text-base font-medium text-slate-800">{form.name.trim() || 'New template'}</h2>
                        <p className="text-xs text-slate-400">{dirty ? 'Unsaved changes' : !saved ? 'Not saved yet' : !saved.isPublished ? 'Draft. Vendors cannot choose it yet.' : saved.changed ? 'Saved. Vendors still get the last published version.' : 'Published'}</p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button type="button" disabled={saving || (saved && !dirty)} onClick={save} className={gray}>Save draft</button>
                    <button type="button" disabled={saving || (saved?.isPublished && !saved.changed && !dirty)} onClick={publish} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:bg-slate-100 disabled:text-slate-400">Publish template</button>
                </div>
            </div>
            <SiteEditor
                title={`${form.name.trim() || 'New'} template`}
                blocks={data.blocks}
                page={form.page}
                store={sample}
                addImage={images.add}
                onField={setField}
                onSections={setSections}
                builder={data.builder}
                history={history}
                design={{ groups: data.design, presets: data.presets, sectionStyle: data.sectionStyle, onChange: (design) => set({ page: { ...form.page, design } }) }}
                details={details}
                tab={tab}
                onTab={setTab}
                toolbar={stores.length > 0 && (
                    <label className="flex items-center gap-2">Preview with
                        <select value={store?.slug || ''} onChange={(e) => pickStore(e.target.value)} className="max-w-48 rounded-lg bg-slate-50 px-3 py-2 text-slate-600 outline-none">
                            {stores.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
                        </select>
                    </label>
                )}
            />
        </div>
    )
}
