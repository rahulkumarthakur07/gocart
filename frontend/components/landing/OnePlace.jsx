'use client'
import Image from 'next/image'
import { ArrowDown, Boxes, ChartColumn, Megaphone, MessageCircle, Search, Share2, ShoppingBag, Store, Users } from 'lucide-react'
import { assets } from '@/assets/assets'
import { useDefaultCurrency } from '@/lib/features/currency/currencySlice'
import { formatMoney } from '@/lib/money'
import { Card, Heading } from './parts'

const sources = [
    { icon: Share2, label: 'Social media posts' },
    { icon: MessageCircle, label: 'WhatsApp chats' },
    { icon: Megaphone, label: 'Ads and newsletters' },
    { icon: Search, label: 'The Yetiwize shop' },
]
const results = [
    { icon: ShoppingBag, title: 'Orders', text: 'One list that shows what to do next.' },
    { icon: Boxes, title: 'Stock', text: 'Goes down by itself with every sale.' },
    { icon: Users, title: 'Customers', text: 'Who they are and what they bought.' },
    { icon: ChartColumn, title: 'Results', text: 'Which post or link brought the orders.' },
]
const shelf = [[assets.headphones, 'Headphones', 89], [assets.lamp, 'Table lamp', 29], [assets.speaker, 'Speaker', 36], [assets.mouse, 'Mouse', 24]]

// Four curves between one side and the middle. Each starts at the center of a row beside it.
const Lines = ({ out }) => (
    <svg aria-hidden='true' viewBox='0 0 100 100' preserveAspectRatio='none' className='h-full w-full max-lg:hidden'>
        {[12.5, 37.5, 62.5, 87.5].map((y, index) => {
            const middle = 41 + index * 6
            const path = out ? `M0 ${middle}C55 ${middle} 45 ${y} 100 ${y}` : `M0 ${y}C55 ${y} 45 ${middle} 100 ${middle}`
            return (
                <g key={y} fill='none' strokeWidth='2' className='stroke-green-600'>
                    <path d={path} vectorEffect='non-scaling-stroke' className='opacity-20' />
                    <path d={path} vectorEffect='non-scaling-stroke' strokeDasharray='6 14' strokeLinecap='round' className='motion-safe:animate-[flow-line_1.2s_linear_infinite]' />
                </g>
            )
        })}
    </svg>
)

const Down = () => <ArrowDown aria-hidden='true' className='flow-down mx-auto my-5 text-green-600 lg:hidden' />

const OnePlace = () => {
    const currency = useDefaultCurrency()

    return (
        <section className='mx-auto max-w-7xl px-6 py-20 sm:py-28'>
            <Heading title='Sell in many places. Keep track in one.'>Share your store wherever your customers already are. Every order comes back to the same dashboard, so nothing gets lost in messages.</Heading>

            <div className='mt-12 lg:grid lg:grid-cols-[13rem_1fr_19rem_1fr_17rem]'>
                <ul className='grid grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-4'>
                    {sources.map(({ icon: Icon, label }, index) => (
                        <li key={label} style={{ animationDelay: `${index * 0.4}s` }} className='flow-item flex items-center gap-3 self-center rounded-xl bg-orange-100 p-4 font-medium text-orange-950'>
                            <Icon size={20} className='shrink-0 text-orange-700' /> {label}
                        </li>
                    ))}
                </ul>
                <Down />
                <Lines />

                <Card className='flow-store mx-auto w-full max-w-xs self-center overflow-hidden p-0! shadow-xl shadow-green-950/10'>
                    <div className='bg-forest px-4 pt-4 pb-5 text-white'>
                        <p className='flex items-center gap-2 font-medium'><Store size={18} /> Your store</p>
                        <p className='mt-1 text-xs text-green-100'>yetiwize.com/b/your-store</p>
                    </div>
                    <div className='grid grid-cols-2 gap-3 p-4'>
                        {shelf.map(([image, name, price]) => (
                            <div key={name}>
                                <div className='grid h-24 place-items-center rounded-lg bg-slate-100'><Image src={image} alt='' className='h-16 w-auto object-contain' /></div>
                                <p className='mt-1.5 flex justify-between gap-1 text-xs'><span>{name}</span><span className='font-medium'>{formatMoney(price, currency)}</span></p>
                            </div>
                        ))}
                    </div>
                </Card>
                <Down />
                <Lines out />

                <ul className='grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-4'>
                    {results.map(({ icon: Icon, title, text }, index) => (
                        <li key={title} style={{ animationDelay: `${2.4 + index * 0.4}s` }} className='flow-item flex items-center gap-3 self-center rounded-xl bg-green-100 p-4 text-green-950'>
                            <Icon size={20} className='shrink-0 text-green-700' />
                            <div>
                                <h3 className='font-medium'>{title}</h3>
                                <p className='text-sm'>{text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}

export default OnePlace
