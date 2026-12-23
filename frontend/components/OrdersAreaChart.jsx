'use client'
import DailyAreaChart from './dashboard/DailyAreaChart'

// series: one { date, orders } per day of the chosen dates.
export default function OrdersAreaChart({ series }) {
    return <DailyAreaChart title="Orders / Day" data={series} dataKey="orders" empty="No orders in this period" />
}
