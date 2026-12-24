'use client'
import Link from "@/components/Link"
import { EyeOffIcon, SquarePenIcon, Trash2Icon, UploadIcon } from "lucide-react"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import TemplateThumb, { hasPicture } from "@/components/site/TemplateThumb"
import { api } from "@/lib/api"
import { useLoaded } from "@/lib/loaded"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Template', sort: (template) => template.name },
    { label: 'Plans', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Stores', sort: (template) => template.stores, desc: true, className: 'hidden lg:table-cell' },
    { label: 'Action' },
]
const filters = [{ label: 'Any status', options: [{ label: 'Published', test: (template) => template.isPublished }, { label: 'Draft', test: (template) => !template.isPublished }] }]

export default function AdminTemplates() {

    const { data, failed } = useLoaded('/api/admin/templates')

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const send = (template, action, loading, success) => notify(api(`/api/admin/templates/${template.id}/${action}`, { method: 'POST' }), loading, success)
    const publish = (template) => {
        if (confirm(`Publish ${template.name}? Vendors on its plans can choose it. Stores that already use it keep their page until they update it themselves.`)) send(template, 'publish', 'Publishing...', 'Template published')
    }
    const unpublish = (template) => {
        if (confirm(`Take ${template.name} back? Vendors cannot choose it any more. Pages published with it stay online.`)) send(template, 'unpublish', 'Taking back...', 'Template is a draft again')
    }
    const remove = async (template) => {
        if (!confirm(`Delete ${template.name}?`)) return
        await notify(api(`/api/admin/templates/${template.id}`, { method: 'DELETE' }), 'Deleting template...', 'Template deleted')
    }

    return (
        <>
            <AdminTabs group="Templates" />
            <TableCard
                items={data.templates}
                noun={data.templates.length === 1 ? 'template' : 'templates'}
                columns={columns}
                filters={filters}
                empty="No templates yet"
                searchText={(template) => `${template.name} ${template.description}`}
                action={<Link href="/admin/templates/new" className="rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Create template</Link>}
                renderRow={(template) => {
                    const plans = data.plans.filter((plan) => template.planIds.includes(plan.id))
                    return (
                        <tr key={template.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                                <div className="flex gap-4 max-sm:flex-col sm:items-center">
                                    <Link href={`/admin/templates/${template.id}`} aria-label={`Edit ${template.name}`} className="shrink-0"><TemplateThumb template={template} page={template.draft} className="w-24 transition hover:border-green-500 sm:w-44" /></Link>
                                    <div>
                                        <p className="font-medium text-slate-800">{template.name}</p>
                                        <p className="mt-0.5 max-w-xs text-xs text-slate-400">{template.description}</p>
                                        {!hasPicture(template) && <p className="mt-1 text-xs text-amber-600">No preview image yet. This is a sketch of its sections.</p>}
                                    </div>
                                </div>
                            </td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{plans.map((plan) => plan.name).join(', ') || 'None'}</td>
                            <td className="px-4 py-3">
                                <StatusPill value={template.isPublished ? 'Published' : 'Draft'} tone={template.isPublished ? 'active' : 'inactive'} />
                                {template.isPublished && template.changed && <p className="mt-1 text-xs text-amber-600">Has unpublished changes</p>}
                            </td>
                            <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{template.stores}</td>
                            <td className="px-4 py-3">
                                <div className="flex">
                                    <IconButton icon={SquarePenIcon} label={`Edit ${template.name}`} href={`/admin/templates/${template.id}`} />
                                    {(!template.isPublished || template.changed) && <IconButton icon={UploadIcon} label={`Publish ${template.name}`} onClick={() => publish(template)} />}
                                    {template.isPublished && <IconButton icon={EyeOffIcon} label={`Unpublish ${template.name}`} onClick={() => unpublish(template)} />}
                                    {template.stores === 0 && <IconButton icon={Trash2Icon} label={`Delete ${template.name}`} danger onClick={() => remove(template)} />}
                                </div>
                            </td>
                        </tr>
                    )
                }}
            />
        </>
    )
}
