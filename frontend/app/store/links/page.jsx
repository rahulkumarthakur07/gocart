'use client'
import { useState } from "react"
import { CopyIcon, EyeIcon, LinkIcon, MousePointerClickIcon, PauseIcon, PencilIcon, PlayIcon, TagsIcon, Trash2Icon, UsersIcon } from "lucide-react"
import Loading from "@/components/Loading"
import IconButton from "@/components/dashboard/IconButton"
import PageAction from "@/components/dashboard/PageAction"
import PlanNote from "@/components/dashboard/PlanNote"
import RangePicker from "@/components/dashboard/RangePicker"
import RowMenu from "@/components/dashboard/RowMenu"
import StatCards from "@/components/dashboard/StatCards"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import LinkDrawer from "@/components/store/LinkDrawer"
import LinkFigure from "@/components/store/LinkFigure"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { useList } from "@/lib/list"
import { useNavigate } from "@/lib/navigation"
import { notify } from "@/lib/notify"
import { isStaff } from "@/lib/permissions"
import { rangeQuery, useRange } from "@/lib/range"
import { copyLink } from "@/lib/share-links"

const columns = [
    { label: 'Name', sort: 'name' },
    { label: 'Type', className: 'hidden md:table-cell' },
    { label: 'Destination', className: 'hidden lg:table-cell' },
    { label: 'Clicks' },
    { label: 'People' },
    { label: 'Orders', className: 'hidden sm:table-cell' },
    { label: 'Conversion', className: 'hidden md:table-cell' },
    { label: 'Status', className: 'hidden sm:table-cell' },
    { label: 'Copy' },
    { label: 'Action' },
]
const filters = [
    { name: 'kind', label: 'Any type', options: [{ value: 'STORE', label: 'Store' }, { value: 'PRODUCT', label: 'Product' }] },
    { name: 'status', label: 'Any status', pills: 'All', options: [{ value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' }] },
]

export default function StoreLinks() {

    const navigate = useNavigate()
    const [range, setRange] = useRange('30d')
    const list = useList(range && `/api/vendor/links?${rangeQuery(range)}`, { sort: 'created', dir: 'desc' })
    // The link in the sidebar: one of the list, 'new', or null.
    const [open, setOpen] = useState(null)
    const owner = !isStaff(getStoredUser())

    if (!range) return <Loading />

    const { data, fresh } = list
    const full = Boolean(data) && data.maxShareLinks !== null && data.totals.links >= data.maxShareLinks

    const view = (link) => navigate(`/store/links/${link.id}?${rangeQuery(range)}`)
    const toggleActive = (link) => notify(
        api(`/api/vendor/links/${link.id}`, { method: 'PATCH', body: { isActive: !link.isActive } }),
        'Updating data...', link.isActive ? 'Link paused' : 'Link resumed',
    )
    const deleteLink = (link) => {
        if (!confirm(`Delete ${link.name}? Its clicks are deleted too, and the link stops working. Pause it to keep them.`)) return
        notify(api(`/api/vendor/links/${link.id}`, { method: 'DELETE' }), 'Deleting link...', 'Link deleted')
    }
    const createButton = (
        <button type="button" disabled={full} onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:bg-slate-200 disabled:text-slate-400">Create link</button>
    )

    return (
        <div className="flex flex-col gap-6 text-sm text-slate-500">
            <PageAction>
                <div className="flex flex-wrap items-center justify-end gap-2">
                    <RangePicker compact range={range} onChange={setRange} period={fresh ? data?.period : null} />
                    {owner && createButton}
                </div>
            </PageAction>

            {data && (
                <>
                    <div className={`transition-opacity ${fresh ? '' : 'opacity-50'}`}>
                        <StatCards cards={[
                            { title: 'Links', value: data.totals.links, icon: LinkIcon },
                            { title: 'Clicks', value: <LinkFigure size={18} locked={!data.features.clicks}>{data.totals.clicks}</LinkFigure>, icon: MousePointerClickIcon },
                            { title: 'People', value: <LinkFigure size={18} locked={!data.features.clicks}>{data.totals.people}</LinkFigure>, icon: UsersIcon },
                            { title: 'Orders', value: <LinkFigure size={18} locked={!data.features.orders}>{data.totals.orders}</LinkFigure>, icon: TagsIcon },
                        ]} />
                    </div>
                    {full && <PlanNote>Your plan includes {data.maxShareLinks} tracked {data.maxShareLinks === 1 ? 'link' : 'links'}, counting paused ones. Delete one or upgrade to create more.</PlanNote>}
                    {!data.features.orders && <PlanNote>Orders, sales and conversion of your links come with a higher plan.</PlanNote>}
                    <p>
                        Share a link. You will see who opened it and which orders came from it.
                        {data.totals.lifetime && ` All time: ${data.totals.lifetime.clicks} ${data.totals.lifetime.clicks === 1 ? 'click' : 'clicks'} from ${data.totals.lifetime.people} ${data.totals.lifetime.people === 1 ? 'person' : 'people'}.`}
                    </p>
                </>
            )}

            <TableCard
                list={list}
                filters={filters}
                noun={data?.total === 1 ? 'link' : 'links'}
                columns={columns}
                empty={<span className="flex flex-col items-center gap-4">No links yet{owner && createButton}</span>}
                renderRow={(link) => (
                    <tr key={link.id} onClick={() => view(link)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <p className="font-medium text-slate-800">{link.name}</p>
                            {link.note && <p className="mt-0.5 max-w-52 truncate text-xs text-slate-400">{link.note}</p>}
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{link.kind === 'STORE' ? 'Store' : 'Product'}</td>
                        <td className="hidden max-w-52 truncate px-4 py-3 text-slate-600 lg:table-cell">{link.kind === 'STORE' ? 'Your store' : link.product?.name || 'Deleted product'}</td>
                        <td className="px-4 py-3 text-slate-800"><LinkFigure locked={!data.features.clicks}>{link.clicks}</LinkFigure></td>
                        <td className="px-4 py-3 text-slate-800"><LinkFigure locked={!data.features.clicks}>{link.people}</LinkFigure></td>
                        <td className="hidden px-4 py-3 text-slate-800 sm:table-cell"><LinkFigure locked={!data.features.orders}>{link.orders}</LinkFigure></td>
                        <td className="hidden px-4 py-3 text-slate-800 md:table-cell"><LinkFigure locked={!data.features.orders}>{link.conversion === null ? '—' : `${link.conversion}%`}</LinkFigure></td>
                        <td className="hidden px-4 py-3 sm:table-cell"><StatusPill value={link.isActive ? 'Active' : 'Paused'} /></td>
                        <td className="px-4 py-3"><IconButton icon={CopyIcon} label={`Copy ${link.name}`} onClick={() => copyLink(link.url)} /></td>
                        <td className="px-4 py-3">
                            <RowMenu label={`Actions for ${link.name}`} items={[
                                { label: 'View', icon: EyeIcon, onClick: () => view(link) },
                                owner && { label: 'Edit', icon: PencilIcon, onClick: () => setOpen(link) },
                                owner && { label: link.isActive ? 'Pause' : 'Resume', icon: link.isActive ? PauseIcon : PlayIcon, onClick: () => toggleActive(link) },
                                owner && { label: 'Delete', icon: Trash2Icon, onClick: () => deleteLink(link) },
                            ]} />
                        </td>
                    </tr>
                )}
            />
            {open && <LinkDrawer link={open === 'new' ? null : open} onClose={() => setOpen(null)} />}
        </div>
    )
}
