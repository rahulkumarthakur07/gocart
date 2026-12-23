'use client'
import Link from '@/components/Link'
import { useSiteContact } from '@/lib/site-contact'

const pages = [
    { name: 'Privacy', href: '/privacy' },
    { name: 'Terms', href: '/terms' },
    { name: 'Returns', href: '/return-policy' },
]

// sections: [[heading, paragraph or list, ...]]. A list is an array of strings.
const PolicyPage = ({ title, intro, updated, sections }) => {
    const contact = useSiteContact()
    const ways = contact ? [contact.email, contact.phone, contact.address].filter(Boolean) : []

    return (
        <div className="mx-6 min-h-[70vh]">
            <article className="mx-auto max-w-3xl py-12 text-slate-600">
                <nav aria-label="Policies" className="mb-8 flex flex-wrap gap-2">
                    {pages.map(({ name, href }) => (
                        <Link key={href} href={href} aria-current={name === title.split(' ')[0] ? 'page' : undefined} className="rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-500 transition hover:bg-slate-600 hover:text-white aria-[current]:bg-slate-600 aria-[current]:text-white">{name}</Link>
                    ))}
                </nav>
                <h1 className="text-3xl font-semibold text-slate-800">{title}</h1>
                <p className="mt-2 text-sm text-slate-400">Last updated {updated}</p>
                <p className="mt-6 leading-relaxed">{intro}</p>
                {sections.map(([heading, ...parts]) => (
                    <section key={heading} className="mt-8">
                        <h2 className="text-lg font-medium text-slate-800">{heading}</h2>
                        {parts.map((part, index) => Array.isArray(part)
                            ? <ul key={index} className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed">{part.map((item) => <li key={item}>{item}</li>)}</ul>
                            : <p key={index} className="mt-3 leading-relaxed">{part}</p>)}
                    </section>
                ))}
                <section className="mt-8">
                    <h2 className="text-lg font-medium text-slate-800">Contact us</h2>
                    <p className="mt-3 leading-relaxed">For questions about one order, write to the store: its contact details are on its store page. For anything else about Yetiwize{ways.length ? ':' : ', contact us.'}</p>
                    {ways.map((way) => <p key={way} className="mt-1">{way === contact.email ? <a href={`mailto:${way}`} className="text-green-600 hover:underline">{way}</a> : way}</p>)}
                </section>
            </article>
        </div>
    )
}

export default PolicyPage
