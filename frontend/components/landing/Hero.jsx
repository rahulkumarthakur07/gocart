'use client'
import Image from 'next/image'
import { ArrowRight, Link2, ShoppingBag } from 'lucide-react'
import Link from '@/components/Link'
import { assets } from '@/assets/assets'
import { useDefaultCurrency } from '@/lib/features/currency/currencySlice'
import { formatMoney } from '@/lib/money'
import { Card, Tag, primary, secondary } from './parts'

const week = [38, 52, 44, 66, 58, 92, 80]

const Hero = () => {
    const currency = useDefaultCurrency()

    return (
        <section className='mx-4 mt-4 sm:mx-6 sm:mt-6'>
            <div className='mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-green-200 lg:grid-cols-[1.05fr_1fr]'>
                <div className='flex flex-col items-start justify-center px-6 pt-12 sm:px-14 lg:py-20'>
                    <h1 className='text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-forest sm:text-6xl'>Open your online store. Run it from one place.</h1>
                    <p className='mt-5 max-w-lg text-lg text-pretty text-green-950/80'>Yetiwize gives your business its own store page, takes the orders, and keeps stock, delivery and customers together in one dashboard.</p>
                    <div className='mt-8 flex flex-wrap gap-3'>
                        <Link href='/create-store' className={primary}>Create your store <ArrowRight size={18} /></Link>
                        <Link href='/#how-it-works' className={secondary}>See how it works</Link>
                    </div>
                    <p className='mt-4 text-sm text-green-950/80'>The first plan is free.</p>
                </div>

                {/* The seller, with what the dashboard tells them. */}
                <div className='relative mx-auto mt-10 h-96 w-full max-w-lg sm:h-120 lg:mt-0 lg:h-full lg:min-h-140'>
                    <div className='absolute bottom-0 left-1/2 h-[82%] w-[70%] -translate-x-1/2 rounded-t-full bg-green-600' />
                    <Image src={assets.hero_model_img} alt='A store owner cheering' priority className='absolute bottom-0 left-1/2 h-[73%] w-auto max-w-none -translate-x-1/2' />

                    <Card className='absolute top-6 left-4 w-52 shadow-lg shadow-green-950/15 sm:top-10 sm:left-0'>
                        <p className='flex items-center gap-2 font-medium'><ShoppingBag size={16} className='text-green-700' /> New order</p>
                        <div className='mt-3 flex items-center gap-3'>
                            <span className='grid size-12 shrink-0 place-items-center rounded-lg bg-slate-100'><Image src={assets.lamp} alt='' className='h-9 w-auto' /></span>
                            <div>
                                <p>Table lamp</p>
                                <p className='text-slate-500'>{formatMoney(29, currency)}</p>
                            </div>
                        </div>
                    </Card>

                    <Card className='absolute top-16 right-4 w-40 shadow-lg shadow-green-950/15 max-sm:hidden sm:right-2'>
                        <p className='text-slate-500'>Sales this week</p>
                        <p className='text-xl font-semibold'>{formatMoney(1240, currency)}</p>
                        <div className='mt-3 flex h-14 items-end gap-1.5'>
                            {week.map((height, index) => <span key={index} className={`flex-1 rounded-t-sm ${index === 5 ? 'bg-green-600' : 'bg-green-200'}`} style={{ height: `${height}%` }} />)}
                        </div>
                    </Card>

                    <Card className='absolute right-4 bottom-6 w-56 shadow-lg shadow-green-950/15 sm:right-0 sm:bottom-14'>
                        <div className='flex items-center justify-between gap-2'>
                            <p className='flex items-center gap-2 font-medium'><Link2 size={16} className='text-green-700' /> Instagram bio</p>
                            <Tag>Active</Tag>
                        </div>
                        <p className='mt-2 text-slate-500'><b className='font-semibold text-slate-800'>86</b> clicks, <b className='font-semibold text-slate-800'>7</b> orders</p>
                    </Card>
                </div>
            </div>
        </section>
    )
}

export default Hero
