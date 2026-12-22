'use client'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function OrdersAreaChart({ allOrders }) {

    // Group orders by date
    const ordersPerDay = allOrders.reduce((acc, order) => {
        const date = new Date(order.createdAt).toISOString().split('T')[0] // format: YYYY-MM-DD
        acc[date] = (acc[date] || 0) + 1
        return acc
    }, {})

    // Convert to array for Recharts
    const chartData = Object.entries(ordersPerDay).map(([date, count]) => ({
        date,
        orders: count
    }))

    return (
        <div className="h-[320px] w-full text-xs">
            <h3 className="mb-4 text-sm font-medium text-slate-800">Orders / Day</h3>
            <ResponsiveContainer width="100%" height="90%"> 
                <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="date" tick={{ fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#64748B' }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="orders" stroke="#7C3AED" fill="#C4B5FD" strokeWidth={2} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
