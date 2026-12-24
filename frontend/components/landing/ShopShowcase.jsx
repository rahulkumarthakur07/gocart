'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Avatar from '@/components/Avatar'
import Link from '@/components/Link'
import { api } from '@/lib/api'
import { Heading } from './parts'

// For shoppers: the stores already selling on Yetiwize.
const ShopShowcase = () => {
    const [stores, setStores] = useState([])
    const showcaseRef = useRef(null)
    const [storesOn, setStoresOn] = useState(false)

    useEffect(() => {
        api('/api/stores').then(setStores).catch(() => {})
    }, [])

    useEffect(() => {
        const el = showcaseRef.current
        if (!el) return
        if (typeof IntersectionObserver !== 'function') return setStoresOn(true)
        const io = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                setStoresOn(true)
                io.disconnect()
            }
        }, { threshold: 0.15 })
        io.observe(el)
        return () => io.disconnect()
    }, [stores.length])

    if (!stores.length) return null

    const copies = 2 * Math.ceil(8 / stores.length)

    return (
        <section className='mx-auto max-w-7xl px-6 py-20 sm:py-28'>
            <div className='flex flex-wrap items-end justify-between gap-6'>
                <Heading title='Shop our vendors'>Independent stores already selling on Yetiwize.</Heading>
                <Link href='/stores' className='inline-flex items-center gap-1.5 font-medium text-green-700 hover:underline'>See all stores <ArrowRight size={16} /></Link>
            </div>
            <div ref={showcaseRef} className={`stores-panel mt-10 ${storesOn ? 'stores-on' : ''}`}>
                <div className='store-marquee -mx-6 overflow-hidden'>
                    <div className='store-track flex w-max gap-4 px-6 py-1' style={{ '--dur': `${Math.max(20, stores.length * copies * 3)}s` }}>
                        {Array(copies).fill(stores).flat().map((store, i) => (
                            <Link key={i} href={`/b/${store.slug}`} tabIndex={i < stores.length ? undefined : -1} aria-hidden={i >= stores.length} className='store-chip flex w-80 shrink-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:w-96'>
                                <Avatar src={store.logo} name={store.name} size={64} className='shrink-0 rounded-xl' />
                                <div className='min-w-0 flex-1'>
                                    <p className='truncate text-lg font-medium text-slate-800'>{store.name}</p>
                                    <p className='mt-1 text-sm text-slate-600'>{store.description}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}

export default ShopShowcase
