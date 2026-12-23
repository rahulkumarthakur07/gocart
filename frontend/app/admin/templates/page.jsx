'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { EyeOffIcon, SquarePenIcon, Trash2Icon, UploadIcon } from "lucide-react"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import TemplateThumb from "@/components/site/TemplateThumb"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Template' },
    { label: 'Plans', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Stores', className: 'hidden lg:table-cell' },
    { label: 'Action' },
]

export default function AdminTemplates() {

    const [data, setData] = useState(null)

    useEffect(() => {
        api('/api/admin/templates').then(setData).catch((error) => { toast.error(error.message); setData({ templates: [], plans: [] }) })
    }, [])

    if (!data) return <Loading />

    const setTemplates = (change) => setData((current) => ({ ...current, templates: change(current.templates) }))
    const send = async (template, action, loading, success) => {
        const saved = await notify(api(`/api/admin/templates/${template.id}/${action}`, { method: 'POST' }), loading, success)
        if (saved) setTemplates((list) => list.map((item) => item.id === saved.id ? saved : item))
    }
    const publish = (template) => {
        if (confirm(`Publish ${template.name}? Vendors on its plans can choose it. Stores that already use it keep their page until they update it themselves.`)) send(template, 'publish', 'Publishing...', 'Template published')
    }
    const unpublish = (template) => {
        if (confirm(`Take ${template.name} back? Vendors cannot choose it any more. Pages published with it stay online.`)) send(template, 'unpublish', 'Taking back...', 'Template is a draft again')
    }
    const remove = async (template) => {
        if (!confirm(`Delete ${template.name}?`)) return
        const done = await notify(api(`/api/admin/templates/${template.id}`, { method: 'DELETE' }), 'Deleting template...', 'Template deleted')
        if (done) setTemplates((list) => list.filter((item) => item.id !== template.id))
    }

    return (
        <TableCard
            items={data.templates}
            noun={data.templates.length === 1 ? 'template' : 'templates'}
            columns={columns}
            empty="No templates yet"
            searchText={(template) => `${template.name} ${template.description}`}
            action={<Link href="/admin/templates/new" className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Create template</Link>}
            renderRow={(template) => {
                const plans = data.plans.filter((plan) => template.planIds.includes(plan.id))
                return (
                    <tr key={template.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-4">
                                <TemplateThumb template={template} page={template.draft} className="h-20 w-28 shrink-0" />
                                <div>
                                    <p className="font-medium text-slate-800">{template.name}</p>
                                    <p className="mt-0.5 max-w-xs text-xs text-slate-400">{template.description}</p>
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
    )
}
