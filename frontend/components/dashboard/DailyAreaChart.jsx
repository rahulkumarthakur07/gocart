'use client'
import { useId } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const GREEN = '#00A63E'
const tick = { fill: '#56655d', fontSize: 12 }

// The days are UTC, as the API counts them.
const dayName = (options) => {
    const format = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC', ...options })
    return (date) => format.format(new Date(date))
}
const shortDay = dayName()
const longDay = dayName({ weekday: 'short' })

// 1 order, 20 orders, or an amount of money.
const one = (dataKey) => dataKey === 'people' ? 'person' : dataKey.slice(0, -1)
const amount = (value, dataKey, format) => format ? format(value) : `${value.toLocaleString()} ${value === 1 ? one(dataKey) : dataKey}`

const DayTooltip = ({ active, payload, label, dataKey, format }) => {
    if (!active || !payload?.length) return null
    return (
        <div className="rounded-lg border border-slate-100 bg-white px-3 py-2 shadow-lg">
            <p className="text-sm font-medium text-slate-800">{amount(payload[0].value, dataKey, format)}</p>
            <p className="mt-0.5 text-xs text-slate-500">{longDay(label)}</p>
        </div>
    )
}

// One number per day. data: [{ date, [dataKey] }]. format is for amounts of money. `empty` is
// shown instead of a flat line when every day is 0. A single day is no line, only its number.
export default function DailyAreaChart({ title, data, dataKey, format, empty, height = 320 }) {
    const fill = useId()
    // A dot per day while they are few enough to tell apart.
    const dot = data.length <= 14 && { r: 4, fill: GREEN, fillOpacity: 1, stroke: '#fff', strokeWidth: 2 }

    return (
        <div className="flex w-full flex-col" style={{ height }}>
            {title && <h3 className="mb-4 text-sm font-medium text-slate-800">{title}</h3>}
            {empty && data.every((row) => !row[dataKey]) ? (
                <p className="flex flex-1 items-center justify-center text-sm text-slate-400">{empty}</p>
            ) : data.length === 1 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-1">
                    <b className="text-2xl font-semibold text-slate-800">{amount(data[0][dataKey], dataKey, format)}</b>
                    <p className="text-sm text-slate-500">{longDay(data[0].date)}</p>
                </div>
            ) : (
                <div className="min-h-0 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                            <defs>
                                <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={GREEN} stopOpacity={0.16} />
                                    <stop offset="100%" stopColor={GREEN} stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} stroke="#e6ebe8" />
                            <XAxis dataKey="date" tick={tick} tickFormatter={shortDay} tickLine={false} axisLine={false} tickMargin={10} minTickGap={32} padding={{ left: 24, right: 24 }} />
                            <YAxis allowDecimals={false} tick={tick} tickFormatter={format || ((value) => value.toLocaleString())} tickLine={false} axisLine={false} width="auto" />
                            <Tooltip content={<DayTooltip dataKey={dataKey} format={format} />} cursor={{ stroke: '#b9c4be' }} />
                            <Area type="monotone" dataKey={dataKey} stroke={GREEN} strokeWidth={2} strokeLinecap="round" fill={`url(#${fill})`} fillOpacity={1} dot={dot} activeDot={{ r: 5, fill: GREEN, stroke: '#fff', strokeWidth: 2 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    )
}
