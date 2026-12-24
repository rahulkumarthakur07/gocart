'use client'
import Image from 'next/image'
import { Check, RotateCcw, Star, Tag as TagIcon } from 'lucide-react'
import { assets } from '@/assets/assets'
import { useDefaultCurrency } from '@/lib/features/currency/currencySlice'
import { formatMoney } from '@/lib/money'
import { Card, Heading, Tag } from './parts'

const days = [30, 44, 36, 58, 49, 72, 64, 88, 70, 96, 82, 104]
const line = days.map((value, index) => `${index ? 'L' : 'M'}${index * 40} ${120 - value}`).join('')
const links = [['Instagram bio', 7, 100], ['Facebook page', 5, 71], ['Newsletter', 2, 29]]

const Report = () => {
    const currency = useDefaultCurrency()
    return (
        <Card className='grid gap-6 p-5! sm:grid-cols-[1.4fr_1fr]'>
            <div>
                <p className='text-slate-500'>Sales</p>
                <p className='text-2xl font-semibold'>{formatMoney(4560, currency)}</p>
                <svg viewBox='0 0 440 120' preserveAspectRatio='none' className='mt-4 h-32 w-full'>
                    <path d={`${line}V120H0Z`} className='fill-green-100' />
                    <path d={line} fill='none' strokeWidth='2.5' vectorEffect='non-scaling-stroke' strokeLinejoin='round' className='stroke-green-600' />
                </svg>
            </div>
            <div>
                <p className='text-slate-500'>Orders by link</p>
                <ul className='mt-4 space-y-4'>
                    {links.map(([name, orders, width]) => (
                        <li key={name}>
                            <p className='flex justify-between'><span>{name}</span><span className='font-medium'>{orders}</span></p>
                            <span className='mt-1.5 block h-2 rounded-full bg-slate-100'><span className='block h-full rounded-full bg-green-600' style={{ width: `${width}%` }} /></span>
                        </li>
                    ))}
                </ul>
            </div>
        </Card>
    )
}

const Stock = () => (
    <Card className='space-y-3 p-4!'>
        {[[assets.headphones, 'Headphones', '12 left', 'green', 'In stock'], [assets.lamp, 'Table lamp', '3 left', 'amber', 'Low stock'], [assets.mouse, 'Mouse', '0 left', 'red', 'Sold out']].map(([image, name, left, tone, label]) => (
            <div key={name} className='flex items-center gap-3'>
                <span className='grid size-11 shrink-0 place-items-center rounded-lg bg-slate-100'><Image src={image} alt='' className='max-h-8 w-auto max-w-8 object-contain' /></span>
                <div className='flex-1'><p>{name}</p><p className='text-xs text-slate-500'>{left}</p></div>
                <Tag tone={tone}>{label}</Tag>
            </div>
        ))}
    </Card>
)

// Three of the designs a store can pick: Studio, Loom and Playful.
const Designs = () => (
    <div aria-hidden='true' className='grid grid-cols-3 gap-3'>
        <div className='h-44 space-y-2 rounded-lg bg-white p-2'><div className='h-14 rounded bg-slate-200' /><div className='grid grid-cols-2 gap-1.5'>{[0, 1, 2, 3].map((n) => <div key={n} className='h-11 rounded bg-slate-100' />)}</div></div>
        <div className='h-44 space-y-2 overflow-hidden rounded-lg bg-[#f5f8f6]'><div className='grid h-20 grid-cols-2 bg-[#12382f]'><span className='m-2 mt-auto h-1.5 rounded bg-[#f2b134]' /><span className='bg-[#c22c45]' /></div><div className='grid grid-cols-2 gap-1.5 px-2'>{[0, 1, 2, 3].map((n) => <div key={n} className='h-9 bg-[#d3e4de]' />)}</div></div>
        <div className='h-44 space-y-2 rounded-lg bg-play-cream p-2'><div className='flex h-16 items-center justify-end rounded-xl bg-play-yellow p-2'><span className='size-10 rounded-full bg-play-lilac' /></div><div className='grid grid-cols-2 gap-1.5'>{['bg-play-peach', 'bg-play-mint', 'bg-play-pink', 'bg-play-mist'].map((color) => <div key={color} className={`h-10 rounded-lg ${color}`} />)}</div></div>
    </div>
)

const Team = () => (
    <Card className='p-4!'>
        <div className='flex items-center gap-3'><span className='grid size-9 place-items-center rounded-full bg-green-100 font-medium text-green-800'>B</span><div><p className='font-medium'>Bikash</p><p className='text-xs text-slate-500'>Packs the orders</p></div></div>
        <ul className='mt-4 space-y-2.5'>
            {[['See orders', true], ['Ship orders', true], ['Edit products', false]].map(([name, on]) => (
                <li key={name} className='flex items-center gap-2.5'><span className={`grid size-4.5 place-items-center rounded ${on ? 'bg-green-700 text-white' : 'border border-slate-300'}`}>{on && <Check size={12} strokeWidth={3} />}</span>{name}</li>
            ))}
        </ul>
    </Card>
)

const After = () => (
    <div className='space-y-3'>
        <Card className='flex items-center gap-3'><TagIcon size={18} className='text-green-700' /><span className='flex-1'>Weekend offer</span><Tag>20% off</Tag></Card>
        <Card className='flex items-center gap-3'><Star size={18} className='fill-amber-400 text-amber-400' /><span className='flex-1'>New review</span><span className='font-medium text-green-700'>Reply</span></Card>
        <Card className='flex items-center gap-3'><RotateCcw size={18} className='text-green-700' /><span className='flex-1'>Return request</span><Tag tone='amber'>To answer</Tag></Card>
    </div>
)

// `plans` is what the platform offers now, so the note names the first plan with the feature.
const Features = ({ plans }) => {
    // Nothing to say while the plans load, or when the first plan has it.
    const from = (key, name) => {
        const plan = plans.find((item) => item[key])
        return plan && plan !== plans[0] ? `${name} from the ${plan.name} plan.` : null
    }
    const cells = [
        { title: 'See what sells', text: 'Follow your sales, and find out which link is worth posting again.', note: from('salesReports', 'Sales reports'), Art: Report, look: 'bg-green-100', span: 'md:col-span-2' },
        { title: 'Know before it runs out', text: 'Stock follows your sales, down to the size and color.', note: from('inventoryAlerts', 'Low stock alerts'), Art: Stock, look: 'bg-orange-100' },
        { title: 'Make the store look like yours', text: 'Start from a design, then change the pictures, words and colors.', Art: Designs, look: 'bg-sky-100' },
        { title: 'Share the work', text: 'Invite staff and choose what each person can see and do.', Art: Team, look: 'bg-green-100' },
        { title: 'Bring customers back', text: 'Run offers, reply to reviews and settle returns in the same place.', Art: After, look: 'bg-orange-100' },
    ]

    return (
        <section id='features' className='mx-auto max-w-7xl scroll-mt-4 px-6 py-20 sm:py-28'>
            <Heading title='The daily work, made smaller'>The tools a shop needs every day, already connected to each other.</Heading>
            <div className='mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
                {cells.map(({ title, text, note, Art, look, span }) => (
                    <article key={title} className={`flex flex-col overflow-hidden rounded-3xl p-6 sm:p-8 ${look} ${span || ''}`}>
                        <h3 className='text-2xl font-semibold tracking-tight text-balance text-slate-800'>{title}</h3>
                        <p className='mt-2 max-w-md text-pretty text-slate-700'>{text}</p>
                        {note && <p className='mt-2 text-sm text-slate-600'>{note}</p>}
                        <div className='mt-8 flex flex-1 items-end'>
                            <div className='w-full'><Art /></div>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    )
}

export default Features
