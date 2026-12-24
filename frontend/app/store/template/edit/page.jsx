'use client'
import { useEffect, useMemo, useState } from "react"
import Link from "@/components/Link"
import { useNavigate } from "@/lib/navigation"
import { ArrowLeftIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"
import PageAction from "@/components/dashboard/PageAction"
import PublishDrawer from "@/components/site/PublishDrawer"
import SiteEditor from "@/components/site/SiteEditor"
import SitePreview from "@/components/site/SitePreview"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { useHistory } from "@/lib/history"
import { notify } from "@/lib/notify"
import { favoritesOf, mergePage, openQuestions, useSiteImages, useUnsavedWarning } from "@/lib/site"

const gray = "rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-60"

export default function EditTemplate() {

    const navigate = useNavigate()
    const images = useSiteImages()
    const [site, setSite] = useState(null)
    const [store, setStore] = useState(null)
    // What the store wrote over the template: { [section id]: { [field]: value } }.
    const [content, setContent] = useState({})
    // The page itself: its sections, design and CSS. `styles` is what the API made of the CSS.
    const [base, setBase] = useState(null)
    const [css, setCss] = useState({ styles: '', issues: [] })
    const [failed, setFailed] = useState('')
    const [saving, setSaving] = useState(false)
    const [preview, setPreview] = useState(false)
    const [publishing, setPublishing] = useState(false)

    // What the page can be made of. Only loading the site sends it.
    const [builder, setBuilder] = useState(null)
    const work = useMemo(() => ({ base, content }), [base, content])
    const history = useHistory(work, (before) => {
        setBase(before.base)
        setContent(before.content)
    })

    const show = (loaded) => {
        history.skip()
        setSite(loaded)
        setContent(loaded.draft.content)
        setBase(loaded.draft.page)
        setCss({ styles: loaded.draft.styles, issues: [] })
    }

    useEffect(() => {
        const slug = getStoredUser().store.username
        Promise.all([api('/api/vendor/site'), api(`/api/stores/${slug}`)])
            .then(([loaded, shown]) => {
                if (!loaded.draft) return navigate('/store/template', { replace: true })
                setStore(shown)
                setBuilder(loaded.builder)
                show(loaded)
            })
            .catch((error) => setFailed(error.message))
    }, [])

    const dirty = Boolean(site) && (JSON.stringify(content) !== JSON.stringify(site.draft.content) || JSON.stringify(base) !== JSON.stringify(site.draft.page))
    useUnsavedWarning(dirty)

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!site) return <Loading />

    const { draft, plan, control } = site
    // Without it only texts and images can be changed.
    const designs = control.customization && !control.suspended && draft.allowed
    const page = { ...mergePage(base, content), styles: control.customCss ? css.styles : '' }
    const open = openQuestions(site.blocks, page, store).filter(({ type }) => type !== 'play-products').map(({ type }) => site.blocks[type].label)

    const setPage = (change) => setBase((current) => ({ ...current, ...change }))
    // Texts and images are kept apart from the page, so a new version of the template keeps them.
    const setField = (id, key, value) => {
        const { type } = base.sections.find((section) => section.id === id)
        if (!site.blocks[type].fields[key].layout) return setContent((current) => ({ ...current, [id]: { ...current[id], [key]: value } }))
        setPage({ sections: base.sections.map((section) => section.id === id ? { ...section, props: { ...section.props, [key]: value } } : section) })
    }
    // The editor hands over the sections with the content in them. Only their order, style and
    // which there are is new.
    const setSections = (sections, more) => {
        const known = new Map(base.sections.map((section) => [section.id, section.props]))
        const next = sections.map((section) => ({ ...section, props: known.get(section.id) ?? section.props }))
        // On the standard page a style or a new kind of section needs the designed look.
        const designed = !base.theme && next.some(({ type, style }) => style || site.blocks[type].designed)
        setPage({ sections: next, ...(designed && !base.design ? { design: {} } : {}), ...more })
    }
    const copyContent = (from, to) => setContent((current) => current[from] ? { ...current, [to]: structuredClone(current[from]) } : current)
    const resetField = (id, key) => setContent((current) => {
        const { [key]: _, ...rest } = current[id]
        return { ...current, [id]: rest }
    })

    const sendDraft = async (written = content) => {
        if (!designs) return api('/api/vendor/site/draft', { method: 'PUT', body: { templateId: draft.templateId, content: await images.upload(written) } })
        // Pictures of a section that was added or copied are in the page.
        const body = await images.upload({ page: base, content: written })
        const ids = new Set(base.sections.map(({ id }) => id))
        body.content = Object.fromEntries(Object.entries(body.content).filter(([id]) => ids.has(id)))
        return api('/api/vendor/site/design', { method: 'PUT', body: { templateId: draft.templateId, updatedAt: draft.updatedAt, ...body } })
    }

    const save = async () => {
        if (css.issues.length) return toast.error(`CSS line ${css.issues[0].line}: ${css.issues[0].message}`)
        setSaving(true)
        const saved = await notify(sendDraft(), 'Saving draft...', 'Draft saved')
        setSaving(false)
        if (saved) show(saved)
    }

    // Those an admin turned off cannot be added. One that is on the page already stays known.
    const openBlocks = Object.fromEntries(Object.entries(site.blocks).map(([type, block]) => [type, control.blockedSections.includes(type) ? { ...block, blocked: true } : block]))
    const favorites = favoritesOf(site.blocks, page, store)

    const publish = async (note, picked) => {
        const written = picked ? { ...content, [favorites.id]: { ...content[favorites.id], [favorites.key]: picked } } : content
        const send = async () => {
            if (css.issues.length) throw new Error(`CSS line ${css.issues[0].line}: ${css.issues[0].message}`)
            if (dirty || picked) show(await sendDraft(written))
            return api('/api/vendor/site/publish', { method: 'POST', body: { note } })
        }
        const saved = await notify(send(), 'Publishing...', 'Your store page is live')
        if (!saved) return
        show(saved)
        setPublishing(false)
    }

    return (
        <div data-fills className="text-sm text-slate-500 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
            <PageAction>
                <div className="flex flex-wrap items-center justify-end gap-2">
                    <button type="button" onClick={() => setPreview(true)} className={gray}>Preview</button>
                    <button type="button" disabled={!dirty || saving} onClick={save} className={gray}>Save draft</button>
                    <button type="button" disabled={saving || !draft.allowed || (!dirty && !draft.changed)} onClick={() => setPublishing(true)} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:bg-slate-100 disabled:text-slate-400">Publish</button>
                </div>
            </PageAction>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link href="/store/template" aria-label="Back to templates" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ArrowLeftIcon size={18} /></Link>
                    <div>
                        <h2 className="text-base font-medium text-slate-800">{draft.templateName}</h2>
                        <p className="text-xs text-slate-400">{dirty ? 'Unsaved changes' : draft.changed ? 'Draft saved. Shoppers do not see it yet.' : 'This is the live page'}</p>
                    </div>
                </div>
            </div>
            {!draft.allowed && <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">{draft.basedOn} is not available on your {plan.name} plan. You can save this draft, but not publish it.</p>}
            {control.suspended ? <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">An admin has taken your store page down{control.reason ? `: ${control.reason}` : ''}. Shoppers see the standard page.</p>
                : !control.customization && <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">Changing the design is turned off at the moment. You can still change texts and images.</p>}

            <SiteEditor
                title={`${draft.templateName} draft`}
                page={page}
                store={store}
                addImage={images.add}
                onField={setField}
                isChanged={(id, key) => content[id]?.[key] !== undefined}
                onReset={resetField}
                {...(designs && {
                    onSections: setSections,
                    onCopy: copyContent,
                    builder,
                    aiHref: '/store/integrations/ai',
                    max: control.maxSections,
                    design: { groups: site.design, presets: site.presets, sectionStyle: site.sectionStyle, onChange: (design) => setPage({ design }) },
                    ...(control.customCss && { css: {
                        value: base.css || '',
                        max: control.maxCssBytes,
                        onChange: (value) => {
                            const { css: _, ...rest } = base
                            setBase(value ? { ...rest, ...(base.theme || base.design ? {} : { design: {} }), css: value } : rest)
                        },
                        onStyles: ({ styles, issues }) => setCss((old) => ({ styles: issues.length ? old.styles : styles, issues })),
                    } }),
                })}
                blocks={openBlocks}
                history={history}
                setup
            />

            {preview && <SitePreview title={`${draft.templateName} draft`} store={store} page={page} onClose={() => setPreview(false)} />}
            {publishing && <PublishDrawer store={store} favorites={favorites} text={`Shoppers see this page at /b/${store.slug} right away. You can go back to an earlier version at any time.${open.length ? ` Not filled in yet: ${open.join(', ')}. Shoppers do not see what is empty.` : ''}`} onPublish={publish} onClose={() => setPublishing(false)} />}
        </div>
    )
}
