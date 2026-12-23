'use client'
import Loading from "@/components/Loading"
import OrdersAreaChart from "@/components/OrdersAreaChart"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import StatCards from "@/components/dashboard/StatCards"
import { api } from "@/lib/api"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { formatMoney } from "@/lib/money"
import { CircleDollarSignIcon, ShoppingBasketIcon, StoreIcon, TagsIcon } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function AdminDashboard() {

    const currency = useDefaultCurrency()
    const [dashboardData, setDashboardData] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api('/api/admin/dashboard').then(setDashboardData).catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!dashboardData) return <Loading />

    const { pendingStores, planRequests } = dashboardData

    return (
        <div className="text-slate-500">
            <StatCards cards={[
                { title: 'Total Products', value: dashboardData.products, icon: ShoppingBasketIcon },
                { title: currency ? `Total Revenue (${currency.code})` : 'Total Revenue', value: formatMoney(dashboardData.revenue, currency), icon: CircleDollarSignIcon },
                { title: 'Total Orders', value: dashboardData.orders, icon: TagsIcon },
                { title: 'Total Stores', value: dashboardData.stores, icon: StoreIcon },
            ]} />
            <OtherCurrencyNote count={dashboardData.otherCurrencyOrders} currency={currency} />

            {pendingStores + planRequests > 0 && (
                <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 rounded-xl border border-slate-100 p-5 text-sm">
                    <p className="font-medium text-slate-800">Waiting for you</p>
                    {pendingStores > 0 && <Link href="/admin/approve" className="text-green-700">{pendingStores} store {pendingStores === 1 ? 'application' : 'applications'}</Link>}
                    {planRequests > 0 && <Link href="/admin/subscriptions" className="text-green-700">{planRequests} plan {planRequests === 1 ? 'request' : 'requests'}</Link>}
                </div>
            )}

            <div className="mt-6 rounded-xl border border-slate-100 p-5">
                {dashboardData.allOrders.length ? <OrdersAreaChart allOrders={dashboardData.allOrders} /> : <p className="py-20 text-center text-sm text-slate-400">No orders yet</p>}
            </div>
        </div>
    )
}
