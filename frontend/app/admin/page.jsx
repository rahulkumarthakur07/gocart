'use client'
import Loading from "@/components/Loading"
import OrdersAreaChart from "@/components/OrdersAreaChart"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import RangePicker from "@/components/dashboard/RangePicker"
import StatCards from "@/components/dashboard/StatCards"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { formatMoney } from "@/lib/money"
import { useLoaded } from "@/lib/loaded"
import { rangeQuery, useRange } from "@/lib/range"
import { salesCards } from "@/lib/sales-cards"
import { CircleDollarSignIcon, ShoppingBasketIcon, StoreIcon, TagsIcon } from "lucide-react"
import Link from "@/components/Link"

export default function AdminDashboard() {

    const currency = useDefaultCurrency()
    const [range, setRange] = useRange('week')
    const { data: dashboardData, fresh, failed } = useLoaded(range && `/api/admin/dashboard?${rangeQuery(range)}`)

    if (!dashboardData) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const { pendingStores, planRequests, period } = dashboardData

    return (
        <div className="text-slate-500">
            {dashboardData.emailReady === false && (
                <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">Email is not set up, so shoppers cannot confirm their address and nobody can place an order. <Link href="/admin/settings" className="font-medium underline">Set up email</Link></p>
            )}
            <StatCards cards={[
                { title: 'Total Products', value: dashboardData.products, icon: ShoppingBasketIcon },
                { title: currency ? `Total Revenue (${currency.code})` : 'Total Revenue', value: formatMoney(dashboardData.revenue, currency), icon: CircleDollarSignIcon },
                { title: 'Total Orders', value: dashboardData.orders, icon: TagsIcon },
                { title: 'Total Stores', value: dashboardData.stores, icon: StoreIcon },
            ]} />
            <OtherCurrencyNote count={dashboardData.otherCurrencyOrders} currency={currency} />

            {pendingStores + planRequests > 0 && (
                <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 rounded-xl bg-white border border-slate-100 p-5 text-sm">
                    <p className="font-medium text-slate-800">Waiting for you</p>
                    {pendingStores > 0 && <Link href="/admin/approve" className="text-green-700">{pendingStores} store {pendingStores === 1 ? 'application' : 'applications'}</Link>}
                    {planRequests > 0 && <Link href="/admin/subscriptions" className="text-green-700">{planRequests} plan {planRequests === 1 ? 'request' : 'requests'}</Link>}
                </div>
            )}

            <div className="mt-6 flex flex-col gap-4">
                <RangePicker range={range} onChange={setRange} period={fresh ? period : null} />
                {failed ? <p className="py-6 text-center text-slate-400">{failed}</p> : <StatCards cards={salesCards(period, range, currency, fresh)} />}
                {fresh && <OtherCurrencyNote count={period.otherCurrencyOrders} currency={currency} />}
                <div className="min-h-80 rounded-xl bg-white border border-slate-100 p-5">
                    {fresh ? <OrdersAreaChart series={dashboardData.series} /> : <p className="py-32 text-center text-sm text-slate-400">{failed ? '' : 'Loading...'}</p>}
                </div>
            </div>
        </div>
    )
}
