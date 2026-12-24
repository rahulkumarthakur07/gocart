'use client'
import { useState } from "react"
import { useParams } from "next/navigation"
import { ArrowLeftIcon, CircleDollarSignIcon, CopyIcon, ExternalLinkIcon, MousePointerClickIcon, PauseIcon, PencilIcon, PercentIcon, PlayIcon, TagsIcon, Trash2Icon, UsersIcon } from "lucide-react"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import DailyAreaChart from "@/components/dashboard/DailyAreaChart"
import { Fact } from "@/components/dashboard/Drawer"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import PageAction from "@/components/dashboard/PageAction"
import PlanNote from "@/components/dashboard/PlanNote"
import RangePicker from "@/components/dashboard/RangePicker"
import StatCards from "@/components/dashboard/StatCards"
import StatusPill from "@/components/dashboard/StatusPill"
import LinkDrawer from "@/components/store/LinkDrawer"
import LinkFigure from "@/components/store/LinkFigure"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { useLoaded } from "@/lib/loaded"
import { formatMoney } from "@/lib/money"
import { useNavigate } from "@/lib/navigation"
import { notify } from "@/lib/notify"
import { isStaff } from "@/lib/permissions"
import { rangeQuery, useRange } from "@/lib/range"
import { copyLink } from "@/lib/share-links"

const card = "rounded-xl bg-white border border-slate-100 p-5"
const softButton = "inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"

export default function StoreLink() {

    const { id } = useParams()
    const navigate = useNavigate()
    const [range, setRange] = useRange('30d')
    const [deleted, setDeleted] = useState(false)
    const [editing, setEditing] = useState(false)
    const path = `/api/vendor/links/${id}`
    // Once it is deleted there is nothing to load again while the list opens.
    const { data: link, fresh, failed } = useLoaded(range && !deleted ? `${path}?${rangeQuery(range)}` : null)
    const owner = !isStaff(getStoredUser())

    if (!range) return <Loading />
    if (failed) return (
        <div className="flex flex-col gap-6 text-sm text-slate-500">
            <PageAction><RangePicker compact range={range} onChange={setRange} /></PageAction>
            <p className="py-20 text-center text-slate-400">{failed}</p>
        </div>
    )
    if (!link || deleted) return (
        <>
            <PageAction><RangePicker compact range={range} onChange={setRange} /></PageAction>
            <Loading />
        </>
    )

    const { features, currency, series } = link
    const toggleActive = () => notify(
        api(path, { method: 'PATCH', body: { isActive: !link.isActive } }),
        'Updating data...', link.isActive ? 'Link paused' : 'Link resumed',
    )
    const remove = async () => {
        if (!confirm(`Delete ${link.name}? Its clicks are deleted too, and the link stops working. Pause it to keep them.`)) return
        setDeleted(true)
        if (await notify(api(path, { method: 'DELETE' }), 'Deleting link...', 'Link deleted')) navigate('/store/links', { replace: true })
        else setDeleted(false)
    }

    return (
        <div className="flex flex-col gap-6 text-sm text-slate-500">
            <Link href="/store/links" className="flex w-fit items-center gap-2 text-slate-600 hover:text-slate-800">
                <ArrowLeftIcon size={16} /> Back to links
            </Link>

            <div className={`${card} flex flex-col gap-5`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-medium text-slate-800">{link.name}</h2>
                            <StatusPill value={link.isActive ? 'Active' : 'Paused'} />
                        </div>
                        <p className="mt-1 break-all text-slate-600">{link.url}</p>
                        {link.note && <p className="mt-1">{link.note}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => copyLink(link.url)} className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800"><CopyIcon size={16} /> Copy link</button>
                        {link.destination && <Link href={link.destination} target="_blank" className={softButton}><ExternalLinkIcon size={16} /> Open destination</Link>}
                        {owner && (
                            <>
                                <button type="button" onClick={() => setEditing(true)} className={softButton}><PencilIcon size={16} /> Edit</button>
                                <button type="button" onClick={toggleActive} className={softButton}>{link.isActive ? <><PauseIcon size={16} /> Pause</> : <><PlayIcon size={16} /> Resume</>}</button>
                                <button type="button" onClick={remove} className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-red-500 hover:bg-red-50"><Trash2Icon size={16} /> Delete</button>
                            </>
                        )}
                    </div>
                </div>
                <dl className="flex flex-wrap gap-x-10 gap-y-3">
                    <Fact label="Leads to">{link.kind === 'STORE' ? 'Your store' : link.product?.name || 'Deleted product'}</Fact>
                    <Fact label="Created">{new Date(link.createdAt).toLocaleDateString()}</Fact>
                    {features.clicks && <Fact label="Last clicked">{link.lastClickedAt ? new Date(link.lastClickedAt).toLocaleString() : 'Never'}</Fact>}
                    {link.lifetime && <Fact label="All time">{link.lifetime.clicks} {link.lifetime.clicks === 1 ? 'click' : 'clicks'}, {link.lifetime.people} {link.lifetime.people === 1 ? 'person' : 'people'}</Fact>}
                </dl>
            </div>

            <PageAction><RangePicker compact range={range} onChange={setRange} period={fresh ? link.period : null} /></PageAction>

            <div className={`flex flex-col gap-6 transition-opacity ${fresh ? '' : 'opacity-50'}`}>
                <StatCards cards={[
                    { title: 'Clicks', value: <LinkFigure size={18} locked={!features.clicks}>{link.clicks}</LinkFigure>, icon: MousePointerClickIcon },
                    { title: 'People', value: <LinkFigure size={18} locked={!features.clicks}>{link.people}</LinkFigure>, icon: UsersIcon },
                    { title: 'Orders', value: <LinkFigure size={18} locked={!features.orders}>{link.orders}</LinkFigure>, icon: TagsIcon },
                    { title: 'Conversion', value: <LinkFigure size={18} locked={!features.orders}>{link.conversion === null ? '—' : `${link.conversion}%`}</LinkFigure>, icon: PercentIcon },
                    ...(features.sales ? [{ title: 'Sales', value: formatMoney(link.sales, currency), icon: CircleDollarSignIcon }] : []),
                ]} />

                <div className="grid gap-6 xl:grid-cols-2">
                    {features.clicks && <div className={card}><DailyAreaChart title="Clicks / Day" data={series} dataKey="clicks" empty="No clicks in this period" /></div>}
                    {features.clicks && <div className={card}><DailyAreaChart title="People / Day" data={series} dataKey="people" empty="No clicks in this period" /></div>}
                    {features.orders && <div className={card}><DailyAreaChart title="Orders / Day" data={series} dataKey="orders" empty="No orders in this period" /></div>}
                    {features.sales && <div className={card}><DailyAreaChart title="Sales / Day" data={series} dataKey="sales" empty="No orders in this period" format={(value) => formatMoney(value, currency)} /></div>}
                </div>

                <OtherCurrencyNote count={link.otherCurrencyOrders} currency={currency} />
                {!features.orders && <PlanNote>Orders, sales and conversion of your links come with a higher plan.</PlanNote>}
            </div>

            {editing && <LinkDrawer link={link} onClose={() => setEditing(false)} />}
        </div>
    )
}
