'use client'
import React, { useState } from 'react'
import Title from './Title'
import { api } from '@/lib/api'
import { notify } from '@/lib/notify'

const Newsletter = () => {
    const [email, setEmail] = useState('')

    const onSubmit = async (e) => {
        e.preventDefault()
        const saved = await notify(api('/api/newsletter', { method: 'POST', body: { email } }), 'Signing up...', 'Thanks for signing up')
        if (saved) setEmail('')
    }

    return (
        <div className='flex flex-col items-center mx-4 my-36'>
            <Title title="Join Newsletter" description="Subscribe for new stores, seller tips, and marketplace updates delivered straight to your inbox every week." visibleButton={false} />
            <form onSubmit={onSubmit} className='flex bg-slate-100 text-sm p-1 rounded-full w-full max-w-xl my-10 border-2 border-white ring ring-slate-200'>
                <input value={email} onChange={(e) => setEmail(e.target.value)} required aria-label='Email address' className='flex-1 min-w-0 pl-5 outline-none' type="email" placeholder='Enter your email address *' />
                <button className='font-medium bg-green-500 text-white px-7 py-3 rounded-full hover:scale-103 active:scale-95 transition'>Get Updates</button>
            </form>
        </div>
    )
}

export default Newsletter
