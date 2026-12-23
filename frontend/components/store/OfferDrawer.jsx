'use client'
import { useState } from "react"
import { format } from "date-fns"
import Drawer, { drawerField as field } from "@/components/dashboard/Drawer"
import { api } from "@/lib/api"
import { priceStep } from "@/lib/money"
import { notify } from "@/lib/notify"
import Required from "@/components/Required"

const day = (date) => format(date, 'yyyy-MM-dd')

// Adds an offer, or edits the one passed in.
const OfferDrawer = ({ offer, products, currency, onClose, onSaved }) => {

    const [initial] = useState(() => offer ? {
        name: offer.name, type: offer.type, value: offer.value, productId: offer.productId || '',
        maxUses: offer.maxUses ?? '', startsAt: day(offer.startsAt), endsAt: day(offer.endsAt),
    } : {
        name: '', type: 'PERCENT', value: '', productId: '', maxUses: '',
        startsAt: day(new Date()), endsAt: day(Date.now() + 14 * 86400000),
    })
    const [form, setForm] = useState(initial)
    const [saving, setSaving] = useState(false)

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
    const dirty = Object.keys(initial).some((key) => String(form[key]) !== String(initial[key]))
    const percent = form.type === 'PERCENT'

    const save = async () => {
        // Dates run from the start of the first day to the end of the last, in local time.
        const body = {
            ...form,
            startsAt: new Date(`${form.startsAt}T00:00:00`).toISOString(),
            endsAt: new Date(`${form.endsAt}T23:59:59`).toISOString(),
        }
        setSaving(true)
        const saved = await notify(
            api(offer ? `/api/vendor/offers/${offer.id}` : '/api/vendor/offers', { method: offer ? 'PATCH' : 'POST', body }),
            'Saving offer...', offer ? 'Offer saved' : 'Offer created',
        )
        setSaving(false)
        if (saved) onSaved(saved)
    }

    return (
        <Drawer title={offer ? 'Edit Offer' : 'Add Offer'} onClose={onClose} onSubmit={save} submitLabel={offer ? 'Save Offer' : 'Add Offer'} saving={saving} dirty={dirty}>
            <p className="text-slate-400">Shoppers always get the single best offer for each product. Offers do not add up.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className="sm:col-span-2">Offer name<Required /><input name="name" value={form.name} onChange={onChange} placeholder="Summer sale" className={field} required /></label>
                <label className="sm:col-span-2">Applies to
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
                <label>{percent ? 'Discount (%)' : `Discount (${currency?.symbol || 'amount'})`}<Required />
                    <input type="number" name="value" min={percent ? 0.01 : priceStep(currency)} max={percent ? 99 : undefined} step={percent ? 0.01 : priceStep(currency)} value={form.value} onChange={onChange} className={field} required />
                </label>
                <label>Starts<Required /><input type="date" name="startsAt" value={form.startsAt} onChange={onChange} className={field} required /></label>
                <label>Ends<Required /><input type="date" name="endsAt" min={form.startsAt} value={form.endsAt} onChange={onChange} className={field} required /></label>
                <label className="sm:col-span-2">Max orders (optional)<input type="number" name="maxUses" min="1" value={form.maxUses} onChange={onChange} placeholder="No limit" className={field} /></label>
            </div>
        </Drawer>
    )
}

export default OfferDrawer
