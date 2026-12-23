'use client'
import Title from '@/components/Title'
import { Banknote, CreditCard, Mail, MessageCircle, MessagesSquare } from 'lucide-react'

const integrations = [
    { key: 'cod', name: 'Cash on delivery', description: 'Shoppers pay when the order arrives. This is the live checkout method.', plan: 'Starter', icon: Banknote },
    { key: 'smtp', name: 'Email SMTP', description: 'Send store mail from your own mail server, including staff invites.', plan: 'Growth', icon: Mail },
    { key: 'whatsapp', name: 'WhatsApp chat', description: 'A floating chat button for instant customer support on WhatsApp.', plan: 'Growth', icon: MessageCircle },
    { key: 'tawk', name: 'Tawk.to', description: 'Live chat on your store page, with visitor monitoring and tickets. It needs a free tawk.to account.', plan: 'Growth', icon: MessagesSquare },
    { key: 'stripe', name: 'Card payments', description: 'Accept cards at checkout. Stripe stays off until card checkout is enabled for the marketplace.', plan: 'Business', icon: CreditCard },
]

const StoreIntegrations = () => {
    return (
        <div id='integrations' className='px-6 my-30 max-w-6xl mx-auto'>
            <Title title='Integrations' description={`Showing ${integrations.length} of ${integrations.length} store apps`} href='/pricing' />
            <div className='mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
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
