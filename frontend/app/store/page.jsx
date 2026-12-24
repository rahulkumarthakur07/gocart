'use client'
import { useEffect, useState } from "react"
import { ChevronRight } from "lucide-react"
import Avatar from "@/components/Avatar"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import PlanNote from "@/components/dashboard/PlanNote"
import RangePicker from "@/components/dashboard/RangePicker"
import KpiStrip from "@/components/dashboard/KpiStrip"
import DailyAreaChart from "@/components/dashboard/DailyAreaChart"
import PageAction from "@/components/dashboard/PageAction"
import StatusPill from "@/components/dashboard/StatusPill"
import { LATEST_ORDERS } from "@/components/store/StoreLayout"
import OrderDrawer from "@/components/store/OrderDrawer"
import { getStoredUser } from "@/lib/auth-client"
import { formatMoney } from "@/lib/money"
import { can, isStaff } from "@/lib/permissions"
import { useLoaded } from "@/lib/loaded"
import { rangeQuery, useRange } from "@/lib/range"
import { startTour, tourRuns, tourSeen } from "@/lib/tour"
import Loading from "@/components/Loading"
import Link from "@/components/Link"
import ProductImage from "@/components/ProductImage"

const panel = "overflow-hidden rounded-[14px] border border-slate-200 bg-white"
const more = "text-sm font-medium text-green-700 hover:underline"

const day = (value) => new Date(value).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// The key figures, what is waiting for the seller, the latest orders and the products running out.
export default function Dashboard() {

    const [range, setRange] = useRange('30d')
    const [open, setOpen] = useState(null)
    const [kpi, setKpi] = useState('sales')
    const query = range && rangeQuery(range)
    const { data: dashboardData, fresh, failed } = useLoaded(query && `/api/vendor/dashboard?${query}`)
    const { data: report, fresh: reportFresh, failed: reportFailed } = useLoaded(query && dashboardData?.features.salesReports && `/api/vendor/reports?${query}`)
    const { data: visits } = useLoaded(query && kpi === 'visitors' && `/api/vendor/analytics?${query}`)
    const { data: unanswered } = useLoaded(can('reviews.read') && '/api/vendor/reviews?page=1&pageSize=1&reply=no')
    const seesOrders = can('orders.read')
    const { data: orders, failed: ordersFailed } = useLoaded(can('orders.read', 'shipping.write') && LATEST_ORDERS)

    const isNew = dashboardData?.totalProducts === 0 && !isStaff(getStoredUser())
    useEffect(() => {
        if (isNew && !tourRuns() && !tourSeen(getStoredUser().store.id)) startTour()
    }, [isNew])

    if (!dashboardData) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const { traffic, period, currency, lowStock, lowStockProducts, totalProducts, totalOrders, totalEarnings, features } = dashboardData
    const owner = !isStaff(getStoredUser())
    const inStatus = (status) => orders ? orders.counts[status] || 0 : '…'
    const ordersPage = (status) => seesOrders ? `/store/orders?status=${status}` : '/store/shipping'
    const waiting = [
        ...(can('orders.read', 'shipping.write') ? [
            { count: inStatus('ORDER_PLACED'), label: 'New orders', hint: 'Start packing', href: ordersPage('ORDER_PLACED') },
            { count: inStatus('PROCESSING'), label: 'Being packed', hint: 'Hand to a courier', href: ordersPage('PROCESSING') },
        ] : []),
        ...(seesOrders ? [{ count: orders ? orders.newReturns || 0 : '…', label: 'Return requests', hint: 'Approve or decline', href: '/store/returns?status=REQUESTED' }] : []),
        ...(can('reviews.read') ? [{ count: unanswered ? unanswered.total : '…', label: 'Reviews to answer', hint: 'Write a reply', href: '/store/reviews?reply=no' }] : []),
        ...(can('inventory.read') ? [{ count: lowStock, label: 'Products running out', hint: 'Add stock', href: '/store/inventory' }] : []),
    ]

    const avg = period?.sales ? period.revenue / period.sales : 0
    const prevAvg = period?.previous?.sales ? period.previous.revenue / period.previous.sales : 0
    const kpis = [
        period?.revenue !== null && period && { id: 'sales', label: 'Sales', value: fresh ? formatMoney(period.revenue, currency) : '…', now: period.revenue, before: period.previous?.revenue },
        period && { id: 'orders', label: 'Orders', value: fresh ? period.sales : '…', now: period.sales, before: period.previous?.sales },
        traffic && { id: 'visitors', label: 'Visitors', value: fresh ? traffic.visitors : '…' },
        period?.revenue !== null && period && { id: 'avg', label: 'Average order', value: fresh ? formatMoney(avg, currency) : '…', now: avg, before: prevAvg },
        !period && totalEarnings !== null && { id: 'sales', label: 'Total earnings', value: formatMoney(totalEarnings, currency) },
        !period && totalOrders !== null && { id: 'orders', label: 'Total orders', value: totalOrders },
        !traffic && { id: 'products', label: 'Total products', value: totalProducts },
        !traffic && { id: 'low', label: 'Low stock', value: lowStock },
    ].filter(Boolean)

    const chartKey = kpi === 'visitors' ? 'visitors' : kpi === 'sales' || kpi === 'avg' ? 'sales' : 'orders'
    const chartMoney = chartKey === 'sales' && period?.revenue !== null
    const chartRows = chartKey === 'visitors' ? visits?.series : report?.series

    return (
        <div className="flex flex-col gap-4 text-[15px] text-slate-500">
            {traffic && <PageAction><RangePicker compact range={range} onChange={setRange} period={fresh ? traffic : null} /></PageAction>}
            {isNew && (
                <div className={`${panel} flex flex-wrap items-center justify-between gap-3 p-5`}>
                    <div>
                        <p className="font-medium text-slate-800">Your store has no products yet</p>
                        <p className="mt-0.5">We can help you add your first category and product, step by step.</p>
                    </div>
                    <button type="button" onClick={() => startTour('to-categories')} className="rounded-[10px] bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800">Show me how</button>
                </div>
            )}

            <div className={`grid items-start gap-4 ${waiting.length ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : ''}`}>
                {kpis.length ? (
                    <section className={panel}>
                        {traffic && failed ? <p className="py-10 text-center text-slate-400">{failed}</p> : (
                            <>
                                <KpiStrip items={kpis} value={kpi} onPick={features.salesReports ? setKpi : undefined} />
                                {seesOrders && features.salesReports && (
                                    <div className="px-3 pb-2 pt-2">
                                        {chartKey !== 'visitors' && !reportFresh ? <p className="py-24 text-center text-slate-400">{reportFailed || 'Loading...'}</p> : chartRows ? (
                                            <DailyAreaChart data={chartRows} dataKey={chartKey} height={260} empty={chartKey === 'visitors' ? 'No visitors in this period' : 'No orders in this period'} format={chartMoney ? (value) => formatMoney(value, currency) : undefined} />
                                        ) : <p className="py-24 text-center text-slate-400">Loading...</p>}
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                ) : !waiting.length && <p>Use the menu to open the pages you have access to.</p>}

                {waiting.length > 0 && (
                    <section data-tour="todo" className={`${panel} flex flex-col py-4`}>
                        <h2 className="px-5 pb-3 text-[17px] font-semibold text-slate-800">Waiting for you</h2>
                        <nav aria-label="Waiting for you" className="flex flex-1 flex-col">
                            {waiting.map(({ count, label, hint, href }) => (
                                <Link key={label} href={href} className="flex flex-1 items-center gap-3.5 border-t border-slate-200 px-5 py-3 text-slate-800 hover:bg-slate-50">
                                    <strong className="min-w-11 text-[30px] font-semibold leading-none tabular-nums">{count}</strong>
                                    <span className="min-w-0 flex-1 leading-snug">{label}<small className="mt-0.5 block text-[13px] text-slate-500">{count ? hint : 'All done'}</small></span>
                                    <ChevronRight size={18} className="text-slate-400" />
                                </Link>
                            ))}
                        </nav>
                    </section>
                )}
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                {seesOrders && (
                    <section className={panel}>
                        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
                            <h2 className="text-[17px] font-semibold text-slate-800">Latest orders</h2>
                            {orders?.total > 0 && <Link href="/store/orders" className={more}>See all orders</Link>}
                        </div>
                        {orders?.items.length ? (
                            <div className="overflow-x-auto">
                                <table className="dash-table min-w-full text-sm">
                                    <thead className="text-[13px] text-slate-500">
                                        <tr>
                                            <th className="h-[42px] px-5 text-left font-medium">Customer</th>
                                            <th className="h-[42px] px-3 text-left font-medium">Order</th>
                                            <th className="h-[42px] px-3 text-left font-medium">Status</th>
                                            <th className="h-[42px] px-5 text-right font-medium">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.items.map((order) => (
                                            <tr key={order.id} className="border-t border-slate-200 hover:bg-slate-50">
                                                <td className="px-5 py-2.5">
                                                    <button type="button" onClick={() => setOpen(order)} className="flex items-center gap-3 text-left">
                                                        <Avatar src={order.user?.image} name={order.user?.name} size={36} />
                                                        <span>
                                                            <span className="block font-medium text-slate-800">{order.user?.name}</span>
                                                            <span className="block text-[13px] text-slate-500">{day(order.createdAt)}</span>
                                                        </span>
                                                    </button>
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <button type="button" onClick={() => setOpen(order)} className="font-semibold tabular-nums text-slate-800 hover:underline">#{String(order.id).slice(-6)}</button>
                                                </td>
                                                <td className="px-3 py-2.5"><StatusPill value={order.status} /></td>
                                                <td className="px-5 py-2.5 text-right font-semibold tabular-nums text-slate-800">{order.total != null ? formatMoney(order.total, order.currency) : '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : <p className="px-5 py-12 text-center text-slate-400">{ordersFailed || (orders ? 'No orders yet' : 'Loading...')}</p>}
                    </section>
                )}

                {can('inventory.read') && (
                    <section className={panel}>
                        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
                            <h2 className="text-[17px] font-semibold text-slate-800">Running out</h2>
                            <Link href="/store/inventory" className={more}>Open inventory</Link>
                        </div>
                        {lowStockProducts.length ? (
                            <ul>
                                {lowStockProducts.slice(0, 5).map((product) => (
                                    <li key={product.id} className="flex items-center gap-3 border-t border-slate-200 px-5 py-2.5">
                                        <ProductImage width={42} height={42} className="size-[42px] rounded-[9px] object-cover" src={product.images?.[0]} />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium text-slate-800">{product.name}</p>
                                            <p className="text-[13px] text-slate-500">{product.quantity ? `${product.quantity} left` : 'Out of stock'}</p>
                                        </div>
                                        <Link href={`/store/inventory/${product.id}`} className="rounded-[10px] border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50">Add stock</Link>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="px-5 py-12 text-center text-slate-400">{lowStock ? `${lowStock} products are low on stock.` : 'Every product has enough stock.'}</p>}
                    </section>
                )}
            </div>

            {fresh && <OtherCurrencyNote count={(period || dashboardData).otherCurrencyOrders} currency={currency} />}
            {owner && !features.salesReports && <PlanNote>Low stock alerts and sales reports come with a higher plan.</PlanNote>}
            {open && <OrderDrawer order={open} onChange={setOpen} onClose={() => setOpen(null)} />}
        </div>
    )
}
