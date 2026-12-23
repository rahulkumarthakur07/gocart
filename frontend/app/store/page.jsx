'use client'
import { useEffect, useState } from "react"
import Avatar from "@/components/Avatar"
import OrdersAreaChart from "@/components/OrdersAreaChart"
import Rating from "@/components/Rating"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import RangePicker from "@/components/dashboard/RangePicker"
import StatCards from "@/components/dashboard/StatCards"
import StatusPill from "@/components/dashboard/StatusPill"
import OrderDrawer from "@/components/store/OrderDrawer"
import { getStoredUser } from "@/lib/auth-client"
import { formatMoney } from "@/lib/money"
import { can, isStaff } from "@/lib/permissions"
import { useLoaded } from "@/lib/loaded"
import { rangeQuery, useRange } from "@/lib/range"
import { salesCards } from "@/lib/sales-cards"
import { startTour, tourRuns, tourSeen } from "@/lib/tour"
import Loading from "@/components/Loading"
import { CircleDollarSignIcon, EyeIcon, PackageIcon, ShoppingBasketIcon, TagsIcon, UsersIcon } from "lucide-react"
import Link from "@/components/Link"

const card = "rounded-xl border border-slate-100 p-5"
const more = "shrink-0 font-medium text-green-700 hover:underline"

const Panel = ({ title, link, children, ...props }) => (
    <section {...props} className={`${card} min-w-0`}>
        <div className="flex items-center justify-between gap-3">
            <h2 className="font-medium text-slate-800">{title}</h2>
            {link}
        </div>
        {children}
    </section>
)

// The key figures, what is waiting for the seller, and the latest orders and reviews.
// Analytics, Earnings, Inventory and Reviews have the rest.
export default function Dashboard() {

    const [range, setRange] = useRange('week')
    const query = range && rangeQuery(range)
    const { data: dashboardData, fresh, failed } = useLoaded(query && `/api/vendor/dashboard?${query}`)
    const { data: report, fresh: reportFresh, failed: reportFailed } = useLoaded(query && dashboardData?.features.salesReports && `/api/vendor/reports?${query}`)
    const { data: reviews } = useLoaded(can('reviews.read') && '/api/vendor/reviews?page=1&pageSize=3&sort=created&dir=desc')
    const { data: unanswered } = useLoaded(can('reviews.read') && '/api/vendor/reviews?page=1&pageSize=1&reply=no')
    const seesOrders = can('orders.read')
    const { data: orders, failed: ordersFailed } = useLoaded(can('orders.read', 'shipping.write') && '/api/vendor/orders?page=1&pageSize=5&sort=created&dir=desc')
    // The order in the sidebar, or null.
    const [open, setOpen] = useState(null)

    // An owner without products gets the tour, once.
    const isNew = dashboardData?.totalProducts === 0 && !isStaff(getStoredUser())
    useEffect(() => {
        if (isNew && !tourRuns() && !tourSeen(getStoredUser().store.id)) startTour()
    }, [isNew])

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

    const named = lowStockProducts.slice(0, 3).map(({ name, quantity }) => `${name} (${quantity} left)`).join(', ')
    const inStatus = (status) => orders ? orders.counts[status] || 0 : '…'
    const ordersPage = (status) => seesOrders ? `/store/orders?status=${status}` : '/store/shipping'
    const waiting = [
        ...(can('orders.read', 'shipping.write') ? [
            { label: 'New orders', count: inStatus('ORDER_PLACED'), href: ordersPage('ORDER_PLACED') },
            { label: 'Orders to ship', count: inStatus('PROCESSING'), href: ordersPage('PROCESSING') },
            { label: 'Orders to mark delivered', count: inStatus('SHIPPED'), href: ordersPage('SHIPPED') },
        ] : []),
        ...(seesOrders ? [{ label: 'Returns to answer', count: orders ? orders.newReturns : '…', href: '/store/returns?status=REQUESTED' }] : []),
        // Sold out products count too, so no filter: the lowest stock is on top there.
        ...(can('inventory.read') ? [{ label: 'Products low on stock', count: lowStock, href: '/store/inventory', note: named }] : []),
        ...(can('reviews.read') ? [{ label: 'Reviews without a reply', count: unanswered ? unanswered.total : '…', href: '/store/reviews?reply=no' }] : []),
    ]
    const discounts = reportFresh ? report.offerDiscount + report.couponDiscount : 0

    // Without a chart the reviews fill the wide column.
    const reviewsLeft = seesOrders && !features.salesReports
    const latestReviews = reviews && (
        <Panel title="Latest reviews" link={reviews.total > 0 && <Link href="/store/reviews" className={more}>See all</Link>}>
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
        </Panel>
    )

    return (
        <div className="flex flex-col gap-6 text-sm text-slate-500">
            {isNew && (
                <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
                    <div>
                        <p className="font-medium text-slate-800">Your store has no products yet</p>
                        <p className="mt-0.5">We can help you add your first category and product, step by step.</p>
                    </div>
                    <button type="button" onClick={() => startTour('to-categories')} className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">Show me how</button>
                </div>
            )}
            {traffic && <RangePicker range={range} onChange={setRange} period={fresh ? traffic : null} />}
            {traffic && failed ? <p className="py-6 text-center text-slate-400">{failed}</p>
                : cards.length ? <StatCards cards={cards} />
                : !waiting.length && <p>Use the menu to open the pages you have access to.</p>}
            {fresh && <OtherCurrencyNote count={(period || dashboardData).otherCurrencyOrders} currency={currency} />}

            {owner && !features.salesReports && (
                <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
                    <p>Low stock alerts and sales reports come with the Growth plan.</p>
                    <Link href="/store/billing" className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">See plans</Link>
                </div>
            )}

            <div className={`grid items-start gap-6 ${seesOrders ? 'xl:grid-cols-3' : 'xl:grid-cols-2'}`}>
                {seesOrders && (
                    <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
                        {features.salesReports && (
                            <div className={`${card} min-h-80 min-w-0`}>
                                {!reportFresh ? <p className="py-32 text-center text-slate-400">{reportFailed || 'Loading...'}</p> : <>
                                    <OrdersAreaChart series={report.series} />
                                    {discounts > 0 && <p className="mt-3 text-xs text-slate-400">{formatMoney(discounts, report.currency)} given in offers and coupons</p>}
                                </>}
                            </div>
                        )}
                        <Panel title="Recent orders" link={orders?.total > 0 && <Link href="/store/orders" className={more}>See all</Link>}>
                            {orders?.items.length ? (
                                <ul className="mt-2 divide-y divide-slate-100">
                                    {orders.items.map((order) => (
                                        <li key={order.id}>
                                            <button type="button" onClick={() => setOpen(order)} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-slate-50">
                                                <Avatar src={order.user.image} name={order.user.name} size={32} />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate font-medium text-slate-800">{order.user.name}</span>
                                                    <span className="block text-xs text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                                                </span>
                                                <span className="shrink-0 font-medium text-slate-800">{formatMoney(order.total, order.currency)}</span>
                                                <span className="flex w-28 shrink-0 justify-end"><StatusPill value={order.status} /></span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : <p className="py-12 text-center text-slate-400">{ordersFailed || (orders ? 'No orders yet' : 'Loading...')}</p>}
                        </Panel>
                        {reviewsLeft && latestReviews}
                    </div>
                )}
                <div className={seesOrders ? 'flex min-w-0 flex-col gap-6' : 'contents'}>
                    {waiting.length > 0 && (
                        <Panel title="To do" data-tour="todo">
                            <ul className="mt-2 divide-y divide-slate-100">
                                {waiting.map(({ label, count, href, note }) => (
                                    <li key={label}>
                                        <Link href={href} className="-mx-2 block rounded-lg px-2 py-3 hover:bg-slate-50">
                                            <span className="flex items-center justify-between gap-3">
                                                <span className="text-slate-600">{label}</span>
                                                <span className={count ? 'font-medium text-slate-800' : 'text-slate-400'}>{count}</span>
                                            </span>
                                            {note && <span className="mt-0.5 line-clamp-2 text-xs text-amber-600">{note}</span>}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}
                    {!reviewsLeft && latestReviews}
                </div>
            </div>
            {open && <OrderDrawer order={open} onChange={setOpen} onClose={() => setOpen(null)} />}
        </div>
    )
}
