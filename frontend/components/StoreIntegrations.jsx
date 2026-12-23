'use client'
import Title from '@/components/Title'
import { integrationIcons } from '@/components/integrations/icons'
import { api } from '@/lib/api'
import { Mail } from 'lucide-react'
import { useEffect, useState } from 'react'

// What the plans on offer include, each with the first plan that has it.
const StoreIntegrations = () => {

    const [plans, setPlans] = useState([])

    useEffect(() => {
        api('/api/plans').then(setPlans).catch(() => {})
    }, [])

    const integrations = plans.flatMap((plan, index) => (plan.integrations || [])
        .filter(({ key }) => !plans.slice(0, index).some((other) => other.integrations.some((item) => item.key === key)))
        .map((item) => ({ ...item, plan: plan.name, icon: integrationIcons[item.key] || Mail })))
    return (
        <div id='integrations' className='px-6 my-30 max-w-6xl mx-auto'>
            <Title title='Integrations' description='Apps for your store, and the first plan that includes each' href='/pricing' />
            <div className='mt-12 grid min-h-40 gap-5 sm:grid-cols-2 lg:grid-cols-3'>
                {integrations.map((item) => (
                    <div key={item.key} className='rounded-xl bg-slate-50 p-5 shadow-xs'>
                        <div className='flex items-start justify-between gap-3'>
                            <item.icon size={18} className='text-green-600' />
                            <p className='rounded-full bg-green-100 px-3 py-0.5 text-xs text-green-700'>{item.plan}</p>
                        </div>
                        <p className='mt-4 font-medium text-slate-800'>{item.name}</p>
                        <p className='mt-1 text-sm text-slate-500'>{item.description}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default StoreIntegrations
