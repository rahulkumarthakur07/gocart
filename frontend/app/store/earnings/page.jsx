'use client'
import { useRef } from "react"
import { CircleDollarSignIcon, PackageCheckIcon, ShoppingBagIcon, TruckIcon } from "lucide-react"
import Loading from "@/components/Loading"
import OtherCurrencyNote from "@/components/dashboard/OtherCurrencyNote"
import PageAction from "@/components/dashboard/PageAction"
import RangePicker from "@/components/dashboard/RangePicker"
import StatCards from "@/components/dashboard/StatCards"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { formatMoney } from "@/lib/money"
import { paymentFilter, statusFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { presets, rangeQuery, useRange } from "@/lib/range"

// The totals and the table cover the same orders. All of them, unless dates are chosen.
const options = { all: 'All time', ...presets }

const columns = [
    { label: 'Date', sort: 'created', desc: true },
    { label: 'Order ID', className: 'hidden lg:table-cell' },
    { label: 'Payment', sort: 'payment', className: 'hidden md:table-cell' },
    { label: 'Subtotal', sort: 'subtotal', desc: true, className: 'hidden md:table-cell' },
    { label: 'Discounts', className: 'hidden md:table-cell' },
    { label: 'Delivery', className: 'hidden lg:table-cell' },
    { label: 'Total', sort: 'total', desc: true },
    { label: 'Status', sort: 'status' },
]
// Cancelled orders are not in here.
const filters = [{ ...statusFilter, options: statusFilter.options.filter(({ value }) => value !== 'CANCELLED') }, paymentFilter]

export default function StoreEarnings() {

    const [range, setRange] = useRange('all', options)
    const all = range?.range === 'all'
    const list = useList(range && `/api/vendor/earnings${all ? '' : `?${rangeQuery(range)}`}`, { sort: 'created', dir: 'desc' })
    const { data, failed } = list
    // The dates the totals on the screen are for. Another page of the table keeps them.
    const counted = useRef(null)
    if (list.fresh) counted.current = rangeQuery(range)
    const pick = (next) => {
        setRange(next)
        list.choose({})
    }

    if (!range) return <Loading />
    if (!data) return (
        <div className="flex flex-col gap-6 text-slate-500">
            <PageAction><RangePicker compact range={range} onChange={pick} options={options} /></PageAction>
            {failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />}
        </div>
    )

    const earnings = data.totals
    const current = counted.current === rangeQuery(range)
    const amount = (value) => current ? formatMoney(value, earnings.currency) : '…'

    return (
        <div className="flex flex-col gap-6 text-slate-500">
            <PageAction><RangePicker compact range={range} onChange={pick} options={options} period={current ? earnings : null} /></PageAction>
            <StatCards cards={[
                { title: all ? 'Total Earnings' : 'Earnings', value: amount(earnings.total), icon: CircleDollarSignIcon },
                { title: 'Delivered', value: amount(earnings.delivered), icon: PackageCheckIcon },
                { title: 'In Progress', value: amount(earnings.inProgress), icon: TruckIcon },
                { title: 'Delivered Orders', value: current ? earnings.deliveredOrders : '…', icon: ShoppingBagIcon },
            ]} />
            <p className="text-sm">Order values after discounts, with delivery charges and without refunds. Cancelled orders are left out. Online payouts are not available yet, so this is not a record of money you have received.</p>
            <OtherCurrencyNote count={earnings.otherCurrencyOrders} currency={earnings.currency} />
            <TableCard
                list={list}
                filters={filters}
                noun="orders"
                columns={columns}
                empty={all ? 'No orders found' : 'No orders in this period'}
                renderRow={(order) => {
                    const discount = order.offerDiscount + order.couponDiscount
                    return (
                        <tr key={order.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="whitespace-nowrap px-4 py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                            <td className="hidden lg:table-cell px-4 py-3 text-xs text-slate-600">{order.id}</td>
                            <td className="hidden md:table-cell px-4 py-3 text-slate-600">{order.paymentMethod}</td>
                            <td className="hidden md:table-cell px-4 py-3 text-slate-600">{formatMoney(order.subtotal, order.currency)}</td>
                            <td className="hidden md:table-cell px-4 py-3 text-slate-600">{discount > 0 ? `-${formatMoney(discount, order.currency)}` : '—'}</td>
                            <td className="hidden lg:table-cell px-4 py-3 text-slate-600">{order.deliveryFee > 0 ? formatMoney(order.deliveryFee, order.currency) : '—'}</td>
                            <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(order.total, order.currency)}{order.refunded > 0 && <p className="text-xs font-normal text-slate-400">-{formatMoney(order.refunded, order.currency)} refunded</p>}</td>
                            <td className="px-4 py-3"><StatusPill value={order.status} /></td>
                        </tr>
                    )
                }}
            />
        </div>
    )
}
