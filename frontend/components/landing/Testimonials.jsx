import { Star } from 'lucide-react'
import { Heading } from './parts'

const testimonials = [
    { quote: 'I used to keep orders in my WhatsApp chats and a notebook. Now every order is in one list and I know what to pack each morning.', who: 'Sample name', role: 'Owner of a small clothing store' },
    { quote: 'The low stock alert told me my best seller was running out before a weekend sale. That alone paid for the plan.', who: 'Sample name', role: 'Runs a home goods store' },
    { quote: 'I share one link on Instagram and can see which posts bring the orders. I post less and sell more.', who: 'Sample name', role: 'Sells handmade jewellery' },
]

const Testimonials = () => (
    <section className='mx-auto max-w-7xl px-6 py-20 sm:py-28'>
        <Heading title='Store owners on Yetiwize'>What changes once the store runs from one place.</Heading>
        <div className='store-marquee mt-10 -mx-6 overflow-hidden'>
            <ul className='store-track flex w-max gap-5 px-6 py-2' style={{ '--dur': '60s' }}>
                {Array(4).fill(testimonials).flat().map(({ quote, who, role }, i) => (
                    <li key={i} aria-hidden={i >= testimonials.length} className='integration-card flex w-80 shrink-0 sm:w-96'>
                        <figure className='flex w-full flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-8'>
                            <div className='flex gap-0.5' aria-label='5 out of 5' role='img'>
                                {Array(5).fill(0).map((_, s) => <Star key={s} size={16} className='text-transparent' fill='#00C950' aria-hidden='true' />)}
                            </div>
                            <blockquote className='mt-5 text-lg leading-relaxed text-slate-800'><p>{quote}</p></blockquote>
                            <figcaption className='mt-6 flex items-center gap-3 border-t border-slate-200 pt-5 lg:mt-auto'>
                                <span aria-hidden='true' className='integration-icon grid size-10 shrink-0 place-items-center rounded-full bg-green-100 font-medium text-green-800'>{role[0]}</span>
                                <div className='min-w-0'>
                                    <p className='font-medium text-slate-800'>{who}</p>
                                    <p className='text-sm text-slate-600'>{role}</p>
                                </div>
                            </figcaption>
                        </figure>
                    </li>
                ))}
            </ul>
        </div>
    </section>
)

export default Testimonials
