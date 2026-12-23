'use client'
import OrdersAreaChart from "@/components/OrdersAreaChart"
import Rating from "@/components/Rating"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import RangePicker from "@/components/dashboard/RangePicker"
import StatCards from "@/components/dashboard/StatCards"
import { getStoredUser } from "@/lib/auth-client"
import { formatMoney } from "@/lib/money"
import { can, isStaff } from "@/lib/permissions"
import { useLoaded } from "@/lib/loaded"
import { rangeQuery, useRange } from "@/lib/range"
import { salesCards } from "@/lib/sales-cards"
import Loading from "@/components/Loading"
import { CircleDollarSignIcon, EyeIcon, PackageIcon, ShoppingBasketIcon, TagsIcon, TriangleAlertIcon, UsersIcon } from "lucide-react"
import Link from "@/components/Link"

const card = "rounded-xl border border-slate-100 p-5"
const more = "shrink-0 font-medium text-green-700 hover:underline"

// The most important figures only. Analytics, Earnings, Inventory and Reviews have the rest.
export default function Dashboard() {

    const [range, setRange] = useRange('week')
    const query = range && rangeQuery(range)
    const { data: dashboardData, fresh, failed } = useLoaded(query && `/api/vendor/dashboard?${query}`)
    const { data: report, fresh: reportFresh, failed: reportFailed } = useLoaded(query && dashboardData?.features.salesReports && `/api/vendor/reports?${query}`)
    const { data: reviews } = useLoaded(can('reviews.read') && '/api/vendor/reviews?page=1&pageSize=3&sort=created&dir=desc')

    if (!dashboardData) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    // The API sends null for what this staff member may not see.
    const { traffic, period, currency, lowStock, lowStockProducts, totalProducts, totalOrders, totalEarnings, features } = dashboardData
    const owner = !isStaff(getStoredUser())

    // With orders: the chosen dates, or all-time totals where the plan has no sales reports.
    const totals = [
        { title: 'Total Earnings', value: totalEarnings === null ? null : formatMoney(totalEarnings, currency), icon: CircleDollarSignIcon },
        { title: 'Total Orders', value: totalOrders, icon: TagsIcon },
    ]
    const cards = (traffic ? [
        ...(period ? salesCards(period, range, currency, fresh) : totals),
        { title: 'Visitors', value: fresh ? traffic.visitors : '…', icon: UsersIcon },
        { title: 'Product Views', value: fresh ? traffic.productViews : '…', icon: EyeIcon },
    ] : [
        { title: 'Total Products', value: totalProducts, icon: ShoppingBasketIcon },
        { title: 'Low Stock', value: lowStock, icon: PackageIcon },
    ]).filter(({ value }) => value !== null)

    const named = lowStockProducts.slice(0, 3).map(({ name, quantity }) => `${name} (${quantity} left)`)
    const unnamed = lowStock - named.length
    const discounts = reportFresh ? report.offerDiscount + report.couponDiscount : 0

    return (
        <div className="flex flex-col gap-6 text-sm text-slate-500">
            {traffic && <RangePicker range={range} onChange={setRange} period={fresh ? traffic : null} />}
            {traffic && failed ? <p className="py-6 text-center text-slate-400">{failed}</p>
                : cards.length ? <StatCards cards={cards} />
                : <p>Use the menu to open the pages you have access to.</p>}
            {fresh && <OtherCurrencyNote count={(period || dashboardData).otherCurrencyOrders} currency={currency} />}

            {lowStock > 0 && (
                <div className="flex items-center gap-3 rounded-xl bg-amber-50 px-5 py-3">
                    <TriangleAlertIcon size={16} className="shrink-0 text-amber-600" />
                    <p className="min-w-0 flex-1 text-slate-700">
                        {named.length ? `Low stock: ${named.join(', ')}${unnamed > 0 ? ` and ${unnamed} more` : ''}` : lowStock === 1 ? '1 product is low on stock' : `${lowStock} products are low on stock`}
                    </p>
                    {can('inventory.read') && <Link href="/store/inventory" className={more}>Update stock</Link>}
                </div>
            )}

            {owner && !features.salesReports && (
                <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
                    <p>Low stock alerts and sales reports come with the Growth plan.</p>
                    <Link href="/store/billing" className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">See plans</Link>
                </div>
            )}

            <div className={`grid gap-6 ${features.salesReports && reviews ? 'xl:grid-cols-3' : ''}`}>
                {features.salesReports && (
                    <div className={`${card} min-h-80 min-w-0 xl:col-span-2`}>
                        {!reportFresh ? <p className="py-32 text-center text-slate-400">{reportFailed || 'Loading...'}</p> : <>
                            <OrdersAreaChart series={report.series} />
                            {discounts > 0 && <p className="mt-3 text-xs text-slate-400">{formatMoney(discounts, report.currency)} given in offers and coupons</p>}
                        </>}
                    </div>
                )}
                {reviews && (
                    <div className={`${card} min-w-0`}>
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="font-medium text-slate-800">Latest reviews</h2>
                            {reviews.total > 0 && <Link href="/store/reviews" className={more}>See all {reviews.total}</Link>}
                        </div>
                        {reviews.items.length ? (
                            <ul className="mt-2 divide-y divide-slate-100">
                                {reviews.items.map((review) => (
                                    <li key={review.id} className="py-3">
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="truncate font-medium text-slate-800">{review.product.name}</p>
                                            <Rating value={review.rating} />
                                        </div>
                                        <p className="mt-1 line-clamp-2 text-slate-600">{review.review}</p>
                                        <p className="mt-1 text-xs text-slate-400">{review.user.name}, {new Date(review.createdAt).toLocaleDateString()}</p>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="py-12 text-center text-slate-400">No reviews yet</p>}
                    </div>
                )}
            </div>
        </div>
    )
}
