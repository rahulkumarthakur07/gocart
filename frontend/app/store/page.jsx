'use client'
import Avatar from "@/components/Avatar"
import OrdersAreaChart from "@/components/OrdersAreaChart"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import StatCards from "@/components/dashboard/StatCards"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { formatMoney } from "@/lib/money"
import { can, isStaff } from "@/lib/permissions"
import DashboardPagination, { paginate } from "@/components/dashboard/DashboardPagination"
import Loading from "@/components/Loading"
import { ChartNoAxesColumnIcon, CircleDollarSignIcon, EyeIcon, PackageIcon, PercentIcon, ShoppingBasketIcon, StarIcon, TagsIcon, UsersIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function Dashboard() {

    const router = useRouter()

    const [failed, setFailed] = useState('')
    const [page, setPage] = useState(1)
    const [dashboardData, setDashboardData] = useState(null)
    const [report, setReport] = useState(null)

    useEffect(() => {
        api('/api/vendor/dashboard')
            .then((data) => {
                setDashboardData(data)
                if (data.features.salesReports) return api('/api/vendor/reports').then(setReport)
            })
            .catch((error) => setFailed(error.message))
    }, [])

    if (!dashboardData) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const { lowStockProducts } = dashboardData
    const { ratings, traffic } = dashboardData
    const paged = paginate(ratings || [], page, 5)
    const owner = !isStaff(getStoredUser())
    // The API sends null for what this staff member may not see.
    const cards = [
        { title: 'Total Products', value: dashboardData.totalProducts, icon: ShoppingBasketIcon },
        { title: 'Total Earnings', value: dashboardData.totalEarnings === null ? null : formatMoney(dashboardData.totalEarnings, dashboardData.currency), icon: CircleDollarSignIcon },
        { title: 'Total Orders', value: dashboardData.totalOrders, icon: TagsIcon },
        { title: 'Low Stock', value: dashboardData.lowStock, icon: PackageIcon },
        ...(traffic ? [
            { title: `Visitors (${traffic.days} days)`, value: traffic.visitors, icon: UsersIcon },
            { title: `Product Views (${traffic.days} days)`, value: traffic.productViews, icon: EyeIcon },
            { title: `Orders (${traffic.days} days)`, value: traffic.orders, icon: ChartNoAxesColumnIcon },
            { title: 'Orders per 100 Visitors', value: traffic.conversion ?? '—', icon: PercentIcon },
        ] : []),
    ].filter((card) => card.value !== null)

    return (
        <div className="text-slate-500">
            {cards.length ? <StatCards cards={cards} /> : <p className="text-sm">Use the menu to open the pages you have access to.</p>}
            <OtherCurrencyNote count={dashboardData.otherCurrencyOrders} currency={dashboardData.currency} />

            {lowStockProducts.length > 0 && (
                <div className="mt-6 rounded-xl border border-slate-100 p-5 text-sm">
                    <div className="flex items-center justify-between">
                        <h2 className="font-medium text-slate-800">Low stock alerts</h2>
                        {can('inventory.read') && <Link href="/store/inventory" className="font-medium text-green-700">Update stock</Link>}
                    </div>
                    <ul className="mt-3 space-y-2">
                        {lowStockProducts.slice(0, 5).map((product) => (
                            <li key={product.id} className="flex justify-between"><span>{product.name}</span><span className="text-amber-600">{product.quantity} left</span></li>
                        ))}
                    </ul>
                </div>
            )}

            {report ? (
                <div className="mt-6 rounded-xl border border-slate-100 p-5">
                    <div className="mb-5 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                        <p className="font-medium text-slate-800">Last {report.days} days</p>
                        <p>Revenue <span className="font-medium text-slate-800">{formatMoney(report.revenue, report.currency)}</span></p>
                        <p>Offer discounts <span className="font-medium text-slate-800">{formatMoney(report.offerDiscount, report.currency)}</span></p>
                        <p>Coupon discounts <span className="font-medium text-slate-800">{formatMoney(report.couponDiscount, report.currency)}</span></p>
                    </div>
                    {report.orders.length ? <OrdersAreaChart allOrders={report.orders} /> : <p className="py-10 text-center text-sm text-slate-400">No orders in this period</p>}
                    {report.topProducts?.length > 0 && (
                        <div className="mt-5 border-t border-slate-100 pt-5 text-sm">
                            <h3 className="font-medium text-slate-800">Top products</h3>
                            <ul className="mt-3 space-y-2">
                                {report.topProducts.map((product) => (
                                    <li key={product.id} className="flex justify-between"><span>{product.name}</span><span>{product.units} sold, {formatMoney(product.sales, report.currency)}</span></li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ) : owner && !dashboardData.features.salesReports && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-5 text-sm">
                    <p>Low stock alerts and sales reports come with the Growth plan.</p>
                    <Link href="/store/billing" className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-slate-800">See plans</Link>
                </div>
            )}

            {ratings && <div className="mt-6 overflow-hidden rounded-xl border border-slate-100">
                <div className="border-b border-slate-100 px-4 py-3">
                    <h2 className="text-sm font-medium text-slate-800">Total Reviews ({ratings.length})</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50/80 text-slate-500">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">Customer</th>
                                <th className="hidden px-4 py-3 text-left font-medium md:table-cell">Review</th>
                                <th className="hidden px-4 py-3 text-left font-medium lg:table-cell">Product</th>
                                <th className="px-4 py-3 text-left font-medium">Rating</th>
                                <th className="px-4 py-3 text-left font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!paged.items.length && <tr><td colSpan={5} className="px-4 py-12 text-center text-slate-400">No reviews yet</td></tr>}
                            {paged.items.map((review) => (
                                <tr key={review.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <Avatar src={review.user.image} name={review.user.name} />
                                            <div>
                                                <p className="font-medium text-slate-800">{review.user.name}</p>
                                                <p className="text-xs text-slate-400">{new Date(review.createdAt).toDateString()}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden max-w-xs px-4 py-3 text-slate-600 md:table-cell">
                                        <p className="line-clamp-2">{review.review}</p>
                                    </td>
                                    <td className="hidden px-4 py-3 lg:table-cell">
                                        <p className="font-medium text-slate-800">{review.product?.name}</p>
                                        <p className="text-xs text-slate-400">{review.product?.category}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center">
                                            {Array(5).fill('').map((_, index) => (
                                                <StarIcon key={index} size={14} className='text-transparent' fill={review.rating >= index + 1 ? "#00C950" : "#D1D5DB"} />
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => router.push(`/product/${review.product.id}`)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-200">View Product</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
            </div>}
        </div>
    )
}
