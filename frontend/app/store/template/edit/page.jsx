'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { useNavigate } from "@/lib/navigation"
import { ArrowLeftIcon } from "lucide-react"
import Loading from "@/components/Loading"
import PublishDrawer from "@/components/site/PublishDrawer"
import SiteEditor from "@/components/site/SiteEditor"
import SitePreview from "@/components/site/SitePreview"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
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
    const [failed, setFailed] = useState('')
    const [saving, setSaving] = useState(false)
    const [preview, setPreview] = useState(false)
    const [publishing, setPublishing] = useState(false)

    const show = (loaded) => {
        setSite(loaded)
        setContent(loaded.draft.content)
    }

    useEffect(() => {
        const slug = getStoredUser().store.username
        Promise.all([api('/api/vendor/site'), api(`/api/stores/${slug}`)])
            .then(([loaded, shown]) => {
                if (!loaded.draft) return navigate('/store/template', { replace: true })
                setStore(shown)
                show(loaded)
            })
            .catch((error) => setFailed(error.message))
    }, [])

    const dirty = Boolean(site) && JSON.stringify(content) !== JSON.stringify(site.draft.content)
    useUnsavedWarning(dirty)

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!site) return <Loading />

    const { draft, plan } = site
    const page = mergePage(draft.page, content)
    const open = openQuestions(site.blocks, page, store).filter(({ type }) => type !== 'play-products').map(({ type }) => site.blocks[type].label)

    const setField = (id, key, value) => setContent((current) => ({ ...current, [id]: { ...current[id], [key]: value } }))
    const resetField = (id, key) => setContent((current) => {
        const { [key]: _, ...rest } = current[id]
        return { ...current, [id]: rest }
    })

    const sendDraft = async (written = content) => api('/api/vendor/site/draft', { method: 'PUT', body: { templateId: draft.templateId, content: await images.upload(written) } })

    const save = async () => {
        setSaving(true)
        const saved = await notify(sendDraft(), 'Saving draft...', 'Draft saved')
        setSaving(false)
        if (saved) show(saved)
    }

    const favorites = favoritesOf(site.blocks, page, store)

    const publish = async (note, picked) => {
        const written = picked ? { ...content, [favorites.id]: { ...content[favorites.id], [favorites.key]: picked } } : content
        const send = async () => {
            if (dirty || picked) show(await sendDraft(written))
            return api('/api/vendor/site/publish', { method: 'POST', body: { note } })
        }
        const saved = await notify(send(), 'Publishing...', 'Your store page is live')
        if (!saved) return
        show(saved)
        setPublishing(false)
    }

    return (
        <div className="text-sm text-slate-500">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link href="/store/template" aria-label="Back to templates" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ArrowLeftIcon size={18} /></Link>
                    <div>
                        <h2 className="text-base font-medium text-slate-800">{draft.templateName}</h2>
                        <p className="text-xs text-slate-400">{dirty ? 'Unsaved changes' : draft.changed ? 'Draft saved. Shoppers do not see it yet.' : 'This is the live page'}</p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={() => setPreview(true)} className={gray}>Preview</button>
                    <button type="button" disabled={!dirty || saving} onClick={save} className={gray}>Save draft</button>
                    <button type="button" disabled={saving || !draft.allowed || (!dirty && !draft.changed)} onClick={() => setPublishing(true)} className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400">Publish</button>
                </div>
            </div>
            {!draft.allowed && <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">{draft.templateName} is not available on your {plan.name} plan. You can save this draft, but not publish it.</p>}

            <SiteEditor
                title={`${draft.templateName} draft`}
                blocks={site.blocks}
                page={page}
                store={store}
                addImage={images.add}
                onField={setField}
                isChanged={(id, key) => content[id]?.[key] !== undefined}
                onReset={resetField}
                setup
            />

            {preview && <SitePreview title={`${draft.templateName} draft`} store={store} page={page} onClose={() => setPreview(false)} />}
            {publishing && <PublishDrawer store={store} favorites={favorites} text={`Shoppers see this page at /b/${store.slug} right away. You can go back to an earlier version at any time.${open.length ? ` Not filled in yet: ${open.join(', ')}. Shoppers do not see what is empty.` : ''}`} onPublish={publish} onClose={() => setPublishing(false)} />}
        </div>
    )
}
