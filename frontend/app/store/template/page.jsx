'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { useNavigate } from "@/lib/navigation"
import { EyeIcon, EyeOffIcon, LockIcon, Undo2Icon } from "lucide-react"
import Loading from "@/components/Loading"
import IconButton from "@/components/dashboard/IconButton"
import PageAction from "@/components/dashboard/PageAction"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import NewTabButton from "@/components/site/NewTabButton"
import PublishDrawer from "@/components/site/PublishDrawer"
import SitePreview from "@/components/site/SitePreview"
import SubscribersCard from "@/components/site/SubscribersCard"
import TemplateThumb from "@/components/site/TemplateThumb"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { notify } from "@/lib/notify"
import { favoritesOf, mergePage, openQuestions } from "@/lib/site"

const columns = [
    { label: 'Version', sort: (version) => version.number, desc: true },
    { label: 'Published' },
    { label: 'By', className: 'hidden md:table-cell', sort: (version) => version.publishedBy },
    { label: 'Template', className: 'hidden sm:table-cell', sort: (version) => version.templateName },
    { label: 'Note', className: 'hidden lg:table-cell' },
    { label: 'Action' },
]
const filters = [{ label: 'Date', date: (version) => version.createdAt }]
const black = "rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800"
const gray = "rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"
const warning = "rounded-lg bg-amber-50 px-3 py-2 text-amber-600"

export default function StoreTemplate() {

    const navigate = useNavigate()
    const [site, setSite] = useState(null)
    const [store, setStore] = useState(null)
    const [failed, setFailed] = useState('')
    const [preview, setPreview] = useState(null)
    const [publishing, setPublishing] = useState(false)
    const [name, setName] = useState('')

    useEffect(() => {
        const slug = getStoredUser().store.username
        Promise.all([api('/api/vendor/site'), api(`/api/stores/${slug}`)])
            .then(([loaded, shown]) => { setStore(shown); setSite(loaded); setName(loaded.name) })
            .catch((error) => setFailed(error.message))
        const poll = setInterval(() => {
            api('/api/vendor/site').then((loaded) => setSite(loaded)).catch(() => {})
        }, 8000)
        return () => clearInterval(poll)
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!site) return <Loading />

    const { draft, live, templates, versions, plan, publishAsk, control } = site
    const nextVersion = (versions[0]?.number ?? 0) + 1

    const change = async (path, method, body, loading, success) => {
        const saved = await notify(api(`/api/vendor/site${path}`, { method, body }), loading, success)
        if (saved) { setSite(saved); setName(saved.name) }
        return saved
    }
    const saveName = () => name.trim() !== site.name && change('/name', 'PUT', { name }, 'Saving name...', 'Template name saved')
    // The editor opens on the questions the store does not answer yet.
    const choose = async (template) => {
        if (await change('/template', 'PUT', { templateId: template.id }, 'Choosing template...', `${template.name} is ready to edit`)) navigate('/store/template/edit')
    }
    const open = draft ? openQuestions(site.blocks, mergePage(draft.page, draft.content), store).length : 0
    const update = () => {
        if (confirm('Move your draft to the newest version of this template? Your own texts, images, colors and CSS stay. Its sections replace yours, so sections you added or moved are lost from the draft. Shoppers see it once you publish.')) change('/draft/update', 'POST', {}, 'Updating draft...', 'Draft updated')
    }
    const favorites = draft && favoritesOf(site.blocks, mergePage(draft.page, draft.content), store)
    const publish = async (note, picked) => {
        const send = async () => {
            if (picked) await api('/api/vendor/site/draft', { method: 'PUT', body: { templateId: draft.templateId, content: { ...draft.content, [favorites.id]: { ...draft.content[favorites.id], [favorites.key]: picked } } } })
            return api('/api/vendor/site/publish', { method: 'POST', body: { note } })
        }
        const saved = await notify(send(), 'Publishing...', 'Your store page is live')
        if (!saved) return
        setSite(saved)
        setPublishing(false)
    }
    const revert = ({ number }) => {
        if (confirm(`Make version ${number} live again? It is published as version ${nextVersion}, and nothing is removed from the log.`)) change(`/versions/${number}/revert`, 'POST', {}, 'Publishing...', `Version ${number} is live again`)
    }
    const unpublish = () => {
        if (confirm('Take the published page down? Shoppers see the standard page. Every version stays in the log.')) change('/unpublish', 'POST', {}, 'Unpublishing...', 'The store shows the standard page')
    }
    const answerAsk = (yes) => change('/publish-ask', 'POST', { yes }, yes ? 'Publishing...' : 'Saving...', yes ? 'Your store page is live' : 'Publish request declined')
    const showVersion = async ({ number }) => {
        const loaded = await notify(api(`/api/vendor/site/versions/${number}`), 'Loading version...', 'Version loaded')
        if (loaded) setPreview({ title: `Version ${number}`, page: loaded.page })
    }

    return (
        <div className="flex flex-col gap-6 text-sm text-slate-500">
            <PageAction>
                <div className="flex flex-wrap items-center justify-end gap-2">
                    {draft && (
                        <>
                            <button type="button" onClick={() => setPreview({ title: `${draft.templateName} draft`, page: { ...mergePage(draft.page, draft.content), styles: draft.styles } })} className={gray}>Preview draft</button>
                            <Link href="/store/template/edit" className={gray}>Edit</Link>
                            <button type="button" disabled={!draft.changed || !draft.allowed} onClick={() => setPublishing(true)} className={`${black} disabled:bg-slate-100 disabled:text-slate-400`}>Publish</button>
                            {live && <button type="button" onClick={unpublish} className={gray}>Unpublish</button>}
                        </>
                    )}
                    {!draft && live && <button type="button" onClick={unpublish} className={gray}>Unpublish</button>}
                </div>
            </PageAction>
            <div className="rounded-xl bg-white border border-slate-100 p-5">
                <label className="block text-slate-800">Template name
                    <span className="mt-2 flex flex-wrap items-center gap-3">
                        <input value={name} onChange={(event) => setName(event.target.value)} onBlur={saveName} maxLength={40} className="w-full max-w-sm rounded border border-slate-200 p-2 px-4 outline-none" />
                        <button type="button" disabled={name.trim() === site.name} onClick={saveName} className={`${black} disabled:bg-slate-100 disabled:text-slate-400`}>Save name</button>
                    </span>
                </label>
                <div className="mt-4">
                    <h2 className="text-base font-medium text-slate-800">{live ? `Version ${live.number} is live, made with ${live.templateName}` : 'Your store shows the standard page'}</h2>
                    <p className="mt-1">
                        {!draft ? 'Choose a template below to make it your own.'
                            : draft.changed ? `Your ${draft.templateName} draft has changes that are not published.` : 'Your draft is the same as the live page.'}
                        {' '}<Link href={`/b/${store.slug}`} target="_blank" className="text-green-700 hover:underline">View store</Link>
                    </p>
                </div>
                <div className="mt-4 space-y-2 empty:hidden">
                    {control.suspended && <p className={warning}>An admin has taken your store page down{control.reason ? `: ${control.reason}` : ''}. Shoppers see the standard page.</p>}
                    {publishAsk && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-green-50 px-3 py-2 text-green-700">
                            <p>{publishAsk.askedBy} asked to publish{publishAsk.note ? `: ${publishAsk.note}` : ''}. Shoppers still see the current page until you press Yes.</p>
                            <span className="flex gap-3">
                                <button type="button" onClick={() => answerAsk(true)} className={black}>Yes</button>
                                <button type="button" onClick={() => answerAsk(false)} className={gray}>No</button>
                            </span>
                        </div>
                    )}
                    {open > 0 && draft.allowed && <p className="rounded-lg bg-green-50 px-3 py-2 text-green-700">{open === 1 ? 'One part of your page still needs' : `${open} parts of your page still need`} your answer. <Link href="/store/template/edit" className="font-medium hover:underline">Continue the setup</Link></p>}
                    {live && !live.allowed && <p className={warning}>{live.templateName} is not available on your {plan.name} plan any more. Your published page stays online. To publish changes, choose another template or change your plan.</p>}
                    {draft && !draft.allowed && draft.basedOn !== live?.templateName && <p className={warning}>{draft.basedOn} is not available on your {plan.name} plan. Your draft is kept, but you cannot publish it.</p>}
                    {draft?.updateAvailable && draft.allowed && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-green-50 px-3 py-2 text-green-700">
                            <p>There is a newer version of {draft.basedOn}. Your live page does not change until you publish.</p>
                            <button type="button" onClick={update} className="font-medium hover:underline">Update my draft</button>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {templates.map((template) => (
                    <div key={template.id} className={`flex flex-col rounded-xl bg-white border p-5 ${template.selected ? 'border-green-600' : 'border-slate-100'}`}>
                        <TemplateThumb template={template} page={template.page} className={`w-full ${template.allowed ? '' : 'opacity-60'}`} />
                        <div className="mt-4 flex items-center justify-between gap-3">
                            <h3 className="text-base font-medium text-slate-800">{template.name}</h3>
                            {template.selected && <StatusPill value="Selected" tone="active" />}
                        </div>
                        <p className="mt-1 flex-1">{template.description}</p>
                        {!template.allowed && (
                            <p className="mt-3 flex items-center gap-2"><LockIcon size={14} className="shrink-0" /> {template.available && template.plans.length ? `Included in ${template.plans.map(({ name }) => name).join(' and ')}` : 'Not offered any more'}</p>
                        )}
                        <div className="mt-4 flex flex-wrap gap-3">
                            {template.selected ? <Link href="/store/template/edit" className={black}>Edit</Link>
                                : template.allowed ? <button type="button" onClick={() => choose(template)} className={black}>Use template</button>
                                    : template.available && template.plans.length > 0 && <Link href="/store/billing" className={black}>See plans</Link>}
                            {template.page && <button type="button" onClick={() => setPreview({ title: `${template.name} template`, page: template.page })} className={gray}>Preview</button>}
                            {template.page && <NewTabButton title={`${template.name} template`} store={store} page={template.page} />}
                        </div>
                    </div>
                ))}
            </div>

            <SubscribersCard />

            <div>
                <h2 className="mb-3 text-base font-medium text-slate-800">Publish log</h2>
                <TableCard
                    items={versions}
                    noun={versions.length === 1 ? 'version' : 'versions'}
                    columns={columns}
                    filters={filters}
                    empty="Nothing published yet"
                    searchText={(version) => [version.number, version.templateName, version.publishedBy, version.note].join(' ')}
                    renderRow={(version) => (
                        <tr key={version.number} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-2 font-medium text-slate-800">{version.number} {version.number === live?.number && <StatusPill value="Live" tone="active" />}</div>
                                {version.revertedFrom && <p className="mt-0.5 text-xs text-slate-400">Reverted to version {version.revertedFrom}</p>}
                            </td>
                            <td className="px-4 py-3 text-slate-600">{new Date(version.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{version.publishedBy}</td>
                            <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{version.templateName}</td>
                            <td className="hidden max-w-xs px-4 py-3 text-slate-600 lg:table-cell"><p className="line-clamp-2">{version.note || '—'}</p></td>
                            <td className="px-4 py-3">
                                <div className="flex">
                                    <IconButton icon={EyeIcon} label={`Preview version ${version.number}`} onClick={() => showVersion(version)} />
                                    {version.live && <IconButton icon={EyeOffIcon} label={`Unpublish version ${version.number}`} onClick={unpublish} />}
                                    {version.canRevert && <IconButton icon={Undo2Icon} label={`Publish version ${version.number}`} onClick={() => revert(version)} />}
                                </div>
                            </td>
                        </tr>
                    )}
                />
            </div>

            {preview && <SitePreview title={preview.title} store={store} page={preview.page} onClose={() => setPreview(null)} />}
            {publishing && <PublishDrawer store={store} favorites={favorites} text={`Shoppers see your ${draft.templateName} draft at /b/${store.slug} right away. You can go back to an earlier version at any time.`} onPublish={publish} onClose={() => setPublishing(false)} />}
        </div>
    )
}
