'use client'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Link from '@/components/Link'
import { api } from '@/lib/api'
import { notify } from '@/lib/notify'

// The last invitation to open a store, and the newsletter.
const Closing = () => {
    const [email, setEmail] = useState('')

    const onSubmit = async (e) => {
        e.preventDefault()
        const saved = await notify(api('/api/newsletter', { method: 'POST', body: { email } }), 'Signing up...', 'Thanks for signing up')
        if (saved) setEmail('')
    }

    return (
        <section className='mx-4 mb-6 sm:mx-6'>
            <div className='mx-auto grid max-w-7xl gap-12 rounded-3xl bg-forest p-8 text-white sm:p-14 lg:grid-cols-[1.4fr_1fr] lg:items-end'>
                <div>
                    <h2 className='max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl'>Your first product could be online today</h2>
                    <Link href='/create-store' className='mt-8 inline-flex items-center gap-2 rounded-lg bg-green-300 px-6 py-3.5 font-medium text-forest transition hover:bg-green-200 active:scale-95'>Create your store <ArrowRight size={18} /></Link>
                </div>
                <form onSubmit={onSubmit}>
                    <h3 className='text-lg font-medium'>Not ready yet?</h3>
                    <label htmlFor='newsletter-email' className='mt-1 block text-green-100'>Get seller tips and news about new stores by email.</label>
                    <div className='mt-4 flex gap-2 max-sm:flex-col'>
                        <input id='newsletter-email' value={email} onChange={(e) => setEmail(e.target.value)} required type='email' placeholder='Email address' className='min-w-0 flex-1 rounded-lg bg-white px-4 py-3 text-slate-800 placeholder:text-slate-500' />
                        <button className='rounded-lg border border-green-300 px-5 py-3 font-medium text-green-100 transition hover:bg-green-900'>Sign up</button>
                    </div>
                </form>
            </div>
        </section>
    )
}

export default Closing
