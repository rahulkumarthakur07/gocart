'use client'
import Link from "@/components/Link"
import { EyeIcon, PercentIcon, TagsIcon, UsersIcon } from "lucide-react"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import DailyAreaChart from "@/components/dashboard/DailyAreaChart"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import RangePicker from "@/components/dashboard/RangePicker"
import StatCards from "@/components/dashboard/StatCards"
import { getStoredUser } from "@/lib/auth-client"
import { formatMoney } from "@/lib/money"
import { isStaff } from "@/lib/permissions"
import { useLoaded } from "@/lib/loaded"
import { rangeQuery, useRange } from "@/lib/range"

const card = "rounded-xl border border-slate-100 p-5"

const PlanNote = ({ children }) => (
    <div className={`${card} flex flex-wrap items-center justify-between gap-3 text-sm`}>
        <p>{children}</p>
        {!isStaff(getStoredUser()) && <Link href="/store/billing" className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">See plans</Link>}
    </div>
)

export default function StoreAnalytics() {

    const [range, setRange] = useRange('30d')
    const { data: loaded, fresh, failed } = useLoaded(range && `/api/vendor/analytics?${rangeQuery(range)}`)
    const data = fresh ? loaded : null

    if (!range) return <Loading />
    if (!data) return (
        <div className="flex flex-col gap-6 text-slate-500">
            <RangePicker range={range} onChange={setRange} />
            {failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />}
        </div>
    )

    const { currency, features, series, topProducts } = data
    // Null for staff: sales figures are for the owner only.
    const seesSales = series.some((row) => row.sales !== null)
    const steps = [
        ['Visited your store', data.visitors],
        ['Looked at a product', data.productVisitors],
        ['Orders', data.trackedOrders],
    ]
    const widest = Math.max(1, ...steps.map(([, count]) => count))

    return (
        <div className="flex flex-col gap-6 text-slate-500">
            <RangePicker range={range} onChange={setRange} period={data} />

            <StatCards cards={[
                { title: 'Visitors', value: data.visitors, icon: UsersIcon },
                { title: 'Product Views', value: data.productViews, icon: EyeIcon },
                { title: 'Orders', value: data.orders, icon: TagsIcon },
                { title: 'Orders per 100 Visitors', value: data.conversion ?? '—', icon: PercentIcon },
            ]} />

            <div className="grid gap-6 xl:grid-cols-2">
                <div className={card}><DailyAreaChart title="Visitors / Day" data={series} dataKey="visitors" empty="No visitors in this period" /></div>
                {features.salesReports && <div className={card}><DailyAreaChart title="Orders / Day" data={series} dataKey="orders" empty="No orders in this period" /></div>}
                {seesSales && <div className={card}><DailyAreaChart title="Sales / Day" data={series} dataKey="sales" empty="No orders in this period" format={(value) => formatMoney(value, currency)} /></div>}

                <div className={`${card} text-sm`}>
                    <h2 className="font-medium text-slate-800">Visitors to orders</h2>
                    <ul className="mt-4 space-y-4">
                        {steps.map(([label, count]) => (
                            <li key={label}>
                                <div className="flex justify-between"><span>{label}</span><span className="font-medium text-slate-800">{count}</span></div>
                                <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-green-600" style={{ width: `${count / widest * 100}%` }} /></div>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-4 text-xs text-slate-400">
                        {data.trackedSince ? `Visitors are counted since ${new Date(data.trackedSince).toLocaleDateString(undefined, { timeZone: 'UTC' })}. Orders from before that are left out here.` : 'Nobody has visited your store since visitors started being counted.'}
                    </p>
                </div>

                {topProducts && (
                    <div className={`${card} text-sm`}>
                        <h2 className="font-medium text-slate-800">Most selling products</h2>
                        {topProducts.length ? (
                            <ul className="mt-4 space-y-3">
                                {topProducts.map((product) => (
                                    <li key={product.id} className="flex items-center gap-3">
                                        <ProductImage width={28} height={28} className="h-7 w-7 rounded-md object-cover" src={product.image} />
                                        <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{product.name}</span>
                                        <span className="shrink-0">{product.units} sold{product.sales !== null && `, ${formatMoney(product.sales, currency)}`}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="mt-4 text-slate-400">No orders in this period</p>}
                    </div>
                )}
            </div>

            <OtherCurrencyNote count={data.otherCurrencyOrders} currency={currency} />
            {!features.salesReports ? <PlanNote>Orders and sales per day come with the Growth plan, and your most selling products with the Business plan.</PlanNote>
                : !features.advancedReports && <PlanNote>Your most selling products come with the Business plan.</PlanNote>}
        </div>
    )
}
