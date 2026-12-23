'use client'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

// One number per day. data: [{ date, [dataKey] }]. format is for amounts of money. `empty` is
// shown instead of a flat line when every day is 0.
export default function DailyAreaChart({ title, data, dataKey, format, empty }) {
    return (
        <div className="h-[320px] w-full text-xs">
            <h3 className="mb-4 text-sm font-medium text-slate-800">{title}</h3>
            {empty && data.every((row) => !row[dataKey]) ? (
                <p className="flex h-[90%] items-center justify-center text-sm text-slate-400">{empty}</p>
            ) : (
                <ResponsiveContainer width="100%" height="90%">
                    <AreaChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fill: '#64748B' }} />
                        <YAxis allowDecimals={false} tick={{ fill: '#64748B' }} tickFormatter={format} width={format ? 80 : 60} />
                        <Tooltip formatter={format} />
                        <Area type="monotone" dataKey={dataKey} stroke="#00A63E" fill="#B9F8CF" strokeWidth={2} dot={data.length === 1} />
                    </AreaChart>
                </ResponsiveContainer>
            )}
        </div>
    )
}
