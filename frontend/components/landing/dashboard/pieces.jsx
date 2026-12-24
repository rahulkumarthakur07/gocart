'use client'
import { useState } from 'react'
import { formatMoney } from '@/lib/money'
import { days, daysBefore, drawings } from './data'

export const money = (value) => formatMoney(value)
const whole = (value) => Math.round(value).toLocaleString('en-US')
const sum = (list) => list.reduce((total, value) => total + value, 0)

export const lowAt = 5
export const statuses = ['Placed', 'Processing', 'Shipped', 'Delivered']

export const panel = 'min-w-0 rounded-xl border border-slate-200 bg-white'
export const small = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 font-medium text-slate-800 transition hover:bg-slate-50'
export const textLink = 'font-medium text-green-700 hover:underline'

export const Panel = ({ title, action, className = '', children }) => (
    <section className={`${panel} ${className}`}>
        <div className='flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5'>
            <h4 className='text-base font-semibold text-slate-800'>{title}</h4>
            {action}
        </div>
        {children}
    </section>
)

export const Drawing = ({ product: { drawing, color } }) => {
    const line = drawing === 'headphones'
    return (
        <svg viewBox='0 0 48 48' aria-hidden='true' className='size-10 shrink-0 rounded-lg'>
            <rect width='48' height='48' fill={color} opacity='.16' />
            <path d={drawings[drawing]} fill={line ? 'none' : color} stroke={color} strokeWidth={line ? 3.4 : 2.4} strokeLinejoin='round' />
            {!line && <path d={drawings[drawing]} fill='none' stroke='#fff' strokeOpacity='.45' strokeWidth='.9' />}
        </svg>
    )
}

const tones = { green: 'bg-green-50 text-green-800', amber: 'bg-amber-50 text-amber-600', blue: 'bg-sky-50 text-sky-600', red: 'bg-red-50 text-red-500', gray: 'bg-slate-100 text-slate-600' }
const Pill = ({ tone, children }) => <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]}`}><span className='size-1.5 rounded-full bg-current' />{children}</span>
export const Status = ({ value }) => <Pill tone={['amber', 'blue', 'blue', 'green'][value]}>{statuses[value]}</Pill>
export const Stock = ({ left }) => left > lowAt ? <Pill tone='green'>In stock</Pill> : left ? <Pill tone='amber'>Low stock</Pill> : <Pill tone='red'>Out of stock</Pill>
export const OnOff = ({ on }) => on ? <Pill tone='green'>Active</Pill> : <Pill tone='gray'>Paused</Pill>

export const Initials = ({ name }) => <span aria-hidden='true' className='grid size-9 shrink-0 place-items-center rounded-full bg-green-50 text-xs font-semibold text-green-800'>{name.split(' ').map((word) => word[0]).join('')}</span>

export const Switch = ({ on, label, onChange }) => (
    <button type='button' role='switch' aria-checked={on} aria-label={label} onClick={onChange} className={`relative h-6 w-10 shrink-0 rounded-full transition ${on ? 'bg-green-600' : 'bg-slate-300'}`}>
        <span className={`absolute top-1 left-1 size-4 rounded-full bg-white transition ${on ? 'translate-x-4' : ''}`} />
    </button>
)

// Round filter buttons. options: [name, count]
export const Filters = ({ options, value, onChange }) => (
    <div role='group' aria-label='Filter' className='flex flex-wrap gap-2'>
        {options.map(([name, count]) => (
            <button key={name} type='button' aria-pressed={value === name} onClick={() => onChange(name)} className={`min-h-9 rounded-full border px-3.5 transition ${value === name ? 'border-green-700 bg-green-50 font-medium text-green-800' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>{name} <span className='ml-0.5 tabular-nums'>{count}</span></button>
        ))}
    </div>
)

// Figures side by side in one panel. items: [label, value, note]
export const Figures = ({ items }) => (
    <dl className={`${panel} grid grid-cols-2 overflow-hidden lg:grid-cols-4`}>
        {items.map(([label, value, note]) => (
            <div key={label} className='-mt-px -ml-px border-t border-l border-slate-200 p-4'>
                <dt>{label}</dt>
                <dd className='text-xl font-semibold text-slate-800 tabular-nums'>{value}</dd>
                <dd className='text-xs'>{note}</dd>
            </div>
        ))}
    </dl>
)

const average = (list) => sum(list.sales) / sum(list.orders)
const measures = [
    { name: 'Sales', key: 'sales', show: money, now: sum(days.sales), before: sum(daysBefore.sales) },
    { name: 'Orders', key: 'orders', show: whole, now: sum(days.orders), before: sum(daysBefore.orders) },
    { name: 'Visitors', key: 'visitors', show: whole, now: sum(days.visitors), before: sum(daysBefore.visitors) },
    { name: 'Average order', show: money, now: average(days), before: average(daysBefore) },
]
const dayName = (index) => new Date(Date.UTC(2026, 10, 25 + index)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const scale = (most) => {
    const power = 10 ** Math.floor(Math.log10(most))
    return [1, 2, 4, 5, 10].map((step) => step * power).find((step) => step >= most)
}

// The figures of the last 30 days. Pressing one shows it by day.
export const SalesPanel = () => {
    const [measure, setMeasure] = useState(measures[0])
    const [at, setAt] = useState(null)

    const now = days[measure.key]
    const before = daysBefore[measure.key]
    const top = scale(Math.max(...now, ...before))
    const path = (list) => list.map((value, index) => `${index ? 'L' : 'M'}${(index / 29 * 100).toFixed(2)} ${(100 - value / top * 100).toFixed(2)}`).join('')
    const unit = measure.key === 'sales' ? '$' : ''

    const point = (event) => {
        const box = event.currentTarget.getBoundingClientRect()
        setAt(Math.max(0, Math.min(29, Math.round((event.clientX - box.left) / box.width * 29))))
    }

    return (
        <section className={`${panel} overflow-hidden`}>
            <div role='group' aria-label='Figures of the last 30 days' className='grid grid-cols-2 lg:grid-cols-4'>
                {measures.map((item) => {
                    const look = `-ml-px border-l border-b border-slate-200 p-4 text-left ${item === measure ? 'shadow-[inset_0_-3px_0_var(--color-green-600)]' : ''}`
                    const inside = <>
                        <span className='block'>{item.name}</span>
                        <span className='block text-xl font-semibold text-slate-800 tabular-nums'>{item.show(item.now)}</span>
                        <span className='block text-xs font-medium text-green-700'>Up {Math.round((item.now / item.before - 1) * 100)}%</span>
                    </>
                    return item.key ? <button key={item.name} type='button' aria-pressed={item === measure} onClick={() => setMeasure(item)} className={`${look} hover:bg-slate-50`}>{inside}</button> : <div key={item.name} className={look}>{inside}</div>
                })}
            </div>
            <div className='p-4'>
                <p className='flex flex-wrap gap-x-5 text-xs'>
                    <span className='flex items-center gap-2'><span className='h-0.5 w-4 bg-green-600' />{measure.name} per day</span>
                    <span className='flex items-center gap-2'><span className='h-0.5 w-4 bg-slate-300' />Period before</span>
                </p>
                <div className='mt-4 flex gap-3'>
                    <div aria-hidden='true' className='-my-2 flex h-48 flex-col justify-between text-right text-xs tabular-nums'>{[1, 0.75, 0.5, 0.25, 0].map((part) => <span key={part}>{unit}{whole(top * part)}</span>)}</div>
                    <div className='relative h-44 min-w-0 flex-1' onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)}>
                        <svg viewBox='0 0 100 100' preserveAspectRatio='none' role='img' aria-label={`${measure.name} by day, for the last 30 days`} className='h-full w-full overflow-visible' fill='none' strokeWidth='2' strokeLinejoin='round'>
                            {[0, 25, 50, 75, 100].map((y) => <path key={y} d={`M0 ${y}H100`} strokeWidth='1' vectorEffect='non-scaling-stroke' className='stroke-slate-200' />)}
                            <path d={`${path(now)}V100H0Z`} className='fill-green-600/10' />
                            <path d={path(before)} vectorEffect='non-scaling-stroke' className='stroke-slate-300' />
                            <path d={path(now)} vectorEffect='non-scaling-stroke' className='stroke-green-600' />
                        </svg>
                        {at !== null && <>
                            <span className='pointer-events-none absolute size-3 -translate-1/2 rounded-full border-2 border-white bg-green-600' style={{ left: `${at / 29 * 100}%`, top: `${100 - now[at] / top * 100}%` }} />
                            <p className={`pointer-events-none absolute top-0 z-10 rounded-lg bg-slate-800 px-3 py-2 text-xs whitespace-nowrap text-white ${at > 14 ? '-translate-x-[calc(100%+0.75rem)]' : 'translate-x-3'}`} style={{ left: `${at / 29 * 100}%` }}>{dayName(at)}<br /><b>{measure.show(now[at])}</b><br />Before: {measure.show(before[at])}</p>
                        </>}
                    </div>
                </div>
                <p aria-hidden='true' className='mt-3 flex justify-between pl-12 text-xs'>{[0, 10, 20, 29].map((index) => <span key={index}>{dayName(index)}</span>)}</p>
            </div>
        </section>
    )
}

// rows: [label, note, value, share of the widest in %]
export const Bars = ({ rows }) => (
    <ul className='space-y-4 p-4'>
        {rows.map(([label, note, value, width]) => (
            <li key={label}>
                <p className='flex justify-between gap-3'><span className='text-slate-800'>{label} <span className='text-xs text-slate-600'>{note}</span></span><b className='font-semibold text-slate-800 tabular-nums'>{value}</b></p>
                <span className='mt-1.5 block h-2 rounded-full bg-slate-100'><span className='block h-full rounded-full bg-green-600' style={{ width: `${width}%` }} /></span>
            </li>
        ))}
    </ul>
)
