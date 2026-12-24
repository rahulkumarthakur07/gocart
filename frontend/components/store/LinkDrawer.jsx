'use client'
import { useState } from "react"
import { CopyIcon } from "lucide-react"
import Required from "@/components/Required"
import Drawer, { drawerField as field } from "@/components/dashboard/Drawer"
import { api } from "@/lib/api"
import { useLoaded } from "@/lib/loaded"
import { notify } from "@/lib/notify"
import { copyLink } from "@/lib/share-links"

// Creates a tracked link and then shows its address, or edits the one passed in. `start` fills
// in the type and the product of a new one.
const LinkDrawer = ({ link, start, onClose }) => {

    const [initial] = useState(() => ({
        kind: link?.kind || start?.kind || 'STORE',
        productId: link?.product?.id || start?.productId || '',
        name: link?.name || '',
        note: link?.note || '',
    }))
    const [form, setForm] = useState(initial)
    const [saving, setSaving] = useState(false)
    const [created, setCreated] = useState(null)

    const isProduct = form.kind === 'PRODUCT'
    const { data: products, failed } = useLoaded(isProduct && !created ? '/api/vendor/products?names=1' : null)
    // Shoppers cannot open the others. The one the link already has stays in the list.
    const choices = (products || []).filter((product) => product.published || product.id === link?.product?.id)

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
    const dirty = Object.keys(initial).some((key) => form[key] !== initial[key])

    const save = async () => {
        const body = { name: form.name, note: form.note, ...(link ? {} : { kind: form.kind }), ...(isProduct && form.productId ? { productId: form.productId } : {}) }
        setSaving(true)
        const saved = await notify(
            api(link ? `/api/vendor/links/${link.id}` : '/api/vendor/links', { method: link ? 'PATCH' : 'POST', body }),
            'Saving link...', link ? 'Link saved' : 'Link created',
        )
        setSaving(false)
        if (!saved) return
        if (link) onClose()
        else setCreated(saved)
    }

    if (created) return (
        <Drawer key="created" title="Link created" onClose={onClose} footer={(
            <>
                <button type="button" onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Done</button>
                <button type="button" onClick={() => copyLink(created.url)} className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800"><CopyIcon size={16} /> Copy link</button>
            </>
        )}>
            <p>Share this link. You will see who opened it and which orders came from it.</p>
            <label className="mt-5 block">{created.name}
                <input readOnly value={created.url} onFocus={(e) => e.target.select()} className={field} />
            </label>
        </Drawer>
    )

    return (
        <Drawer key="form" title={link ? 'Edit link' : 'Create link'} onClose={onClose} onSubmit={save} submitLabel={link ? 'Save link' : 'Create link'} saving={saving} dirty={dirty}>
            <p className="text-slate-400">Share this link. You will see who opened it and which orders came from it.</p>
            <div className="mt-5 space-y-5">
                {!link && (
                    <fieldset>
                        <legend>Leads to</legend>
                        <div className="mt-1 grid grid-cols-2 gap-3">
                            {[['STORE', 'Store'], ['PRODUCT', 'Product']].map(([kind, label]) => (
                                <label key={kind} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 ${form.kind === kind ? 'border-green-600 text-slate-800' : 'border-slate-200 text-slate-600'}`}>
                                    <input type="radio" name="kind" value={kind} checked={form.kind === kind} onChange={onChange} className="accent-green-600" /> {label}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                )}
                {isProduct && (
                    <label className="block">Product<Required />
                        <select name="productId" value={form.productId} onChange={onChange} className={field} required={!link || Boolean(initial.productId)}>
                            <option value="">{failed || (products ? choices.length ? 'Choose a product' : 'No published products yet' : 'Loading...')}</option>
                            {choices.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                        </select>
                    </label>
                )}
                <label className="block">Name<Required /><input name="name" value={form.name} onChange={onChange} minLength={2} maxLength={60} placeholder="Instagram bio" className={field} required /><span className="mt-1 block text-xs text-slate-400">Where you share it. Only you and your staff see this.</span></label>
                <label className="block">Note (optional)<textarea name="note" value={form.note} onChange={onChange} rows={3} maxLength={140} className={`${field} resize-none`} /></label>
            </div>
        </Drawer>
    )
}

export default LinkDrawer
