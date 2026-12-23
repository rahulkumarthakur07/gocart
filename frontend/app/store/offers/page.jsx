'use client'
import { useEffect, useState } from "react"
import { format } from "date-fns"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { offerLabel, priceStep } from "@/lib/money"
import { notify } from "@/lib/notify"
import { offerStatus } from "@/lib/offers"

const columns = [
    { label: 'Offer' },
    { label: 'Discount' },
    { label: 'Applies to', className: 'hidden md:table-cell' },
    { label: 'Dates', className: 'hidden lg:table-cell' },
    { label: 'Used', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]
const field = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"
const day = (date) => format(date, 'yyyy-MM-dd')
const newOffer = () => ({
    name: '', type: 'PERCENT', value: '', productId: '', maxUses: '',
    startsAt: day(new Date()), endsAt: day(Date.now() + 14 * 86400000),
})

export default function StoreOffers() {

    const [offers, setOffers] = useState(null)
    const [products, setProducts] = useState([])
    const [currency, setCurrency] = useState(null)
    const [form, setForm] = useState(newOffer)
    const [editing, setEditing] = useState(null)

    useEffect(() => {
        Promise.all([api('/api/vendor/offers'), api('/api/vendor/products'), api('/api/vendor/currency')])
            .then(([offerList, productList, storeCurrency]) => { setOffers(offerList); setProducts(productList); setCurrency(storeCurrency) })
            .catch((error) => { toast.error(error.message); setOffers([]) })
    }, [])

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
    const replace = (saved) => setOffers((current) => current.map((item) => item.id === saved.id ? saved : item))

    const reset = () => {
        setEditing(null)
        setForm(newOffer())
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        // Dates run from the start of the first day to the end of the last, in local time.
        const body = {
            ...form,
            startsAt: new Date(`${form.startsAt}T00:00:00`).toISOString(),
            endsAt: new Date(`${form.endsAt}T23:59:59`).toISOString(),
        }
        const saved = await notify(
            api(editing ? `/api/vendor/offers/${editing.id}` : '/api/vendor/offers', { method: editing ? 'PATCH' : 'POST', body }),
            'Saving offer...', editing ? 'Offer saved' : 'Offer created',
        )
        if (!saved) return
        if (editing) replace(saved)
        else setOffers((current) => [saved, ...current])
        reset()
    }

    const startEditing = (offer) => {
        setEditing(offer)
        setForm({
            name: offer.name, type: offer.type, value: offer.value, productId: offer.productId || '',
            maxUses: offer.maxUses ?? '', startsAt: day(offer.startsAt), endsAt: day(offer.endsAt),
        })
        document.querySelector('main')?.scrollTo(0, 0)
        window.scrollTo(0, 0)
    }

    const toggleActive = async (offer) => {
        const saved = await notify(
            api(`/api/vendor/offers/${offer.id}`, { method: 'PATCH', body: { isActive: !offer.isActive } }),
            'Updating data...', offer.isActive ? 'Offer paused' : 'Offer resumed',
        )
        if (saved) replace(saved)
    }

    const deleteOffer = async (offer) => {
        if (!confirm(`Delete ${offer.name}?`)) return
        const done = await notify(api(`/api/vendor/offers/${offer.id}`, { method: 'DELETE' }), 'Deleting offer...', 'Offer deleted')
        if (!done) return
        setOffers((current) => current.filter((item) => item.id !== offer.id))
        if (editing?.id === offer.id) reset()
    }

    if (!offers) return <Loading />

    return (
        <div className="text-slate-500">
            <form onSubmit={onSubmit} className="rounded-xl border border-slate-100 p-5 text-sm">
                <h2 className="text-base font-medium text-slate-800">{editing ? 'Edit Offer' : 'Add Offer'}</h2>
                <p className="mt-1 text-slate-400">Shoppers always get the single best offer for each product. Offers do not add up.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <label>Offer name<input name="name" value={form.name} onChange={onChange} placeholder="Summer sale" className={field} required /></label>
                    <label>Applies to
                        <select name="productId" value={form.productId} onChange={onChange} className={field}>
                            <option value="">Whole store</option>
                            {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                        </select>
                    </label>
                    <label>Type
                        <select name="type" value={form.type} onChange={onChange} className={field}>
                            <option value="PERCENT">Percent off</option>
                            <option value="FIXED">Amount off each item</option>
                        </select>
                    </label>
                    <label>{form.type === 'PERCENT' ? 'Discount (%)' : `Discount (${currency?.symbol || 'amount'})`}
                        <input type="number" name="value" min={form.type === 'PERCENT' ? 0.01 : priceStep(currency)} max={form.type === 'PERCENT' ? 99 : undefined} step={form.type === 'PERCENT' ? 0.01 : priceStep(currency)} value={form.value} onChange={onChange} className={field} required />
                    </label>
                    <label>Starts<input type="date" name="startsAt" value={form.startsAt} onChange={onChange} className={field} required /></label>
                    <label>Ends<input type="date" name="endsAt" min={form.startsAt} value={form.endsAt} onChange={onChange} className={field} required /></label>
                    <label>Max orders (optional)<input type="number" name="maxUses" min="1" value={form.maxUses} onChange={onChange} placeholder="No limit" className={field} /></label>
                </div>
                <div className="mt-4 flex gap-3">
                    <button className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">{editing ? 'Save Offer' : 'Add Offer'}</button>
                    {editing && <button type="button" onClick={reset} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Cancel</button>}
                </div>
            </form>

            <div className="mt-6">
                <TableCard
                    items={offers}
                    noun="offers"
                    columns={columns}
                    empty="No offers yet"
                    searchText={(offer) => [offer.name, offer.product?.name || 'whole store'].join(' ')}
                    renderRow={(offer) => (
                        <tr key={offer.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-medium text-slate-800">{offer.name}</td>
                            <td className="px-4 py-3"><span className="whitespace-nowrap rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">{offerLabel(offer, offer.currency)}</span></td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{offer.product?.name || 'Whole store'}</td>
                            <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{day(offer.startsAt)} to {day(offer.endsAt)}</td>
                            <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{offer.usedCount}{offer.maxUses ? ` / ${offer.maxUses}` : ''}</td>
                            <td className="px-4 py-3"><StatusPill value={offerStatus(offer)} /></td>
                            <td className="px-4 py-3">
                                <div className="flex gap-2">
                                    <button onClick={() => startEditing(offer)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">Edit</button>
                                    <button onClick={() => toggleActive(offer)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">{offer.isActive ? 'Pause' : 'Resume'}</button>
                                    <button onClick={() => deleteOffer(offer)} className="px-2 py-1.5 text-xs font-medium text-red-500 hover:text-red-800">Delete</button>
                                </div>
                            </td>
                        </tr>
                    )}
                />
            </div>
        </div>
    )
}
