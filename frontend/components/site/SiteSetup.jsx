'use client'
import Link from "@/components/Link"
import { CheckIcon, CircleIcon } from "lucide-react"
import { storeCategories } from "@/lib/site"

const primary = "rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800"
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`

// What the page takes from the store: [text, found, where to add it].
const found = (store) => [
    ['Store name and description', true],
    ['Logo', Boolean(store.logo), '/store/settings'],
    ['Email, phone and address', true],
    [store.products.length ? plural(store.products.length, 'product', 'products') : 'Products', store.products.length > 0, '/store/add-product'],
    [store.products.length ? plural(storeCategories(store).length, 'category', 'categories') : 'Categories', store.products.length > 0],
    [store.offers.length ? plural(store.offers.length, 'running offer', 'running offers') : 'Offers', store.offers.length > 0, '/store/offers'],
    [store.rating.count ? plural(store.rating.count, 'review', 'reviews') : 'Reviews, once customers write them', store.rating.count > 0],
]

// Walks a vendor through what the store does not know: first what was found, then the open
// questions, one section at a time. `step` 0 is the overview. children(step) draws the fields.
const SiteSetup = ({ store, blocks, steps, step, onStep, onDone, children }) => {
    const current = steps[step - 1]
    const next = () => step < steps.length ? onStep(step + 1) : onDone()

    if (!current) return (
        <div>
            <h2 className="text-base font-medium text-slate-800">Set up your page</h2>
            <p className="mt-1">This is what we already have from your store:</p>
            <ul className="mt-4 space-y-2.5">
                {found(store).map(([text, has, href]) => (
                    <li key={text} className="flex items-center gap-2">
                        {has ? <CheckIcon size={16} className="shrink-0 text-green-600" /> : <CircleIcon size={16} className="shrink-0 text-slate-300" />}
                        <span className={has ? 'text-slate-700' : 'text-slate-400'}>{text}</span>
                        {!has && href && <Link href={href} className="ml-auto text-green-700 hover:underline">Add</Link>}
                    </li>
                ))}
            </ul>
            <p className="mt-5">{plural(steps.length, 'part needs', 'parts need')} an answer from you. You can skip any of them: shoppers do not see what is empty.</p>
            <div className="mt-5 flex gap-3">
                <button type="button" onClick={next} className={primary}>Start</button>
                <button type="button" onClick={onDone} className="rounded-lg px-4 py-2 text-slate-600 hover:bg-slate-50">Not now</button>
            </div>
        </div>
    )

    return (
        <div>
            <p className="text-xs text-slate-400">Step {step} of {steps.length}</p>
            <div className="mt-2 h-1 rounded-full bg-slate-100"><div className="h-1 rounded-full bg-green-600 transition-all" style={{ width: `${(step / steps.length) * 100}%` }} /></div>
            <h2 className="mb-4 mt-4 text-base font-medium text-slate-800">{blocks[current.type].label}</h2>
            <div className="space-y-5">{children(current)}</div>
            <div className="mt-6 flex items-center gap-3">
                <button type="button" onClick={next} className={primary}>{step < steps.length ? 'Next' : 'Finish'}</button>
                <button type="button" onClick={() => onStep(step - 1)} className="rounded-lg px-4 py-2 text-slate-600 hover:bg-slate-50">Back</button>
                <button type="button" onClick={onDone} className="ml-auto text-slate-400 hover:text-slate-600">Close setup</button>
            </div>
        </div>
    )
}

export default SiteSetup
