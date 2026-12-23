'use client'
import { useEffect, useState } from "react"
import { CircleDollarSignIcon, PackageCheckIcon, ShoppingBagIcon, TruckIcon } from "lucide-react"
import Loading from "@/components/Loading"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import StatCards from "@/components/dashboard/StatCards"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Date' },
    { label: 'Order ID', className: 'hidden lg:table-cell' },
    { label: 'Payment', className: 'hidden md:table-cell' },
    { label: 'Subtotal', className: 'hidden md:table-cell' },
    { label: 'Discounts', className: 'hidden md:table-cell' },
    { label: 'Total' },
    { label: 'Status' },
]

export default function StoreEarnings() {

    const [earnings, setEarnings] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api('/api/vendor/earnings').then(setEarnings).catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!earnings) return <Loading />

    return (
        <div className="flex flex-col gap-6 text-slate-500">
            <StatCards cards={[
                { title: 'Total Earnings', value: formatMoney(earnings.total, earnings.currency), icon: CircleDollarSignIcon },
                { title: 'Delivered', value: formatMoney(earnings.delivered, earnings.currency), icon: PackageCheckIcon },
                { title: 'In Progress', value: formatMoney(earnings.inProgress, earnings.currency), icon: TruckIcon },
                { title: 'Delivered Orders', value: earnings.deliveredOrders, icon: ShoppingBagIcon },
            ]} />
            <p className="text-sm">Order values after discounts. Cancelled orders are left out. Online payouts are not available yet, so this is not a record of money you have received.</p>
            <OtherCurrencyNote count={earnings.otherCurrencyOrders} currency={earnings.currency} />
            <TableCard
                items={earnings.orders}
                noun="orders"
                columns={columns}
                empty="No orders found"
                searchText={(order) => [order.id, order.paymentMethod, order.status.replaceAll('_', ' ')].join(' ')}
                renderRow={(order) => {
                    const discount = order.offerDiscount + order.couponDiscount
                    return (
                        <tr key={order.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                            <td className="hidden lg:table-cell px-4 py-3 text-xs text-slate-600">{order.id}</td>
                            <td className="hidden md:table-cell px-4 py-3 text-slate-600">{order.paymentMethod}</td>
                            <td className="hidden md:table-cell px-4 py-3 text-slate-600">{formatMoney(order.subtotal, order.currency)}</td>
                            <td className="hidden md:table-cell px-4 py-3 text-slate-600">{discount > 0 ? `-${formatMoney(discount, order.currency)}` : '—'}</td>
                            <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(order.total, order.currency)}</td>
                            <td className="px-4 py-3"><StatusPill value={order.status} /></td>
                        </tr>
                    )
                }}
            />
        </div>
    )
}
