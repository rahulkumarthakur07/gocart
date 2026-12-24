'use client'
import { useState } from "react"
import { format } from "date-fns"
import Required from "@/components/Required"
import Drawer, { drawerField } from "@/components/dashboard/Drawer"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

const day = (date) => format(date, 'yyyy-MM-dd')
const switches = [
    ['forNewUser', 'For new users', 'Only for a first order.'],
    ['forMember', 'For Plus members', 'Only for accounts with Plus.'],
    ['isPublic', 'Listed publicly', 'Off: it works only for people who know the code.'],
]

// The same rules as the API, so a mistake shows next to its field.
const check = ({ code, description, discount, expiresAt }, isNew, before) => ({
    ...(!code.trim() && { code: 'Enter a code' }),
    ...(!description.trim() && { description: 'Enter a description' }),
    ...(!(Number(discount) >= 1 && Number(discount) <= 100) && { discount: 'Enter a number from 1 to 100' }),
    ...(!expiresAt ? { expiresAt: 'Choose a date' } : (isNew || expiresAt !== before) && expiresAt < day(new Date()) && { expiresAt: 'This date is in the past' }),
})

// Adds a coupon, or edits one. coupon is {} for a new one.
const CouponDrawer = ({ coupon, onClose }) => {
    const isNew = !coupon.code
    const [start] = useState(() => ({
        code: coupon.code ?? '',
        description: coupon.description ?? '',
        discount: coupon.discount ?? '',
        expiresAt: day(coupon.expiresAt ? new Date(coupon.expiresAt) : new Date(Date.now() + 30 * 86_400_000)),
        forNewUser: coupon.forNewUser ?? false,
        forMember: coupon.forMember ?? false,
        isPublic: coupon.isPublic ?? true,
    }))
    const [form, setForm] = useState(start)
    const [saving, setSaving] = useState(false)
    const [shown, setShown] = useState({})

    const errors = check(form, isNew, start.expiresAt)
    const set = (change) => setForm((current) => ({ ...current, ...change }))

    const save = async () => {
        if (Object.keys(errors).length) {
            setShown({ code: true, description: true, discount: true, expiresAt: true })
            return document.querySelector(`[role=dialog] [name="${Object.keys(errors)[0]}"]`)?.focus()
        }
        setSaving(true)
        const { code, ...rest } = form
        // Valid until the end of the chosen day.
        const body = { ...rest, expiresAt: new Date(`${form.expiresAt}T23:59:59`).toISOString() }
        const add = () => api('/api/admin/coupons', { method: 'POST', body: { code, ...body } }).catch((error) => {
            throw error.status === 409 ? new Error(`There is already a coupon ${code.trim().toUpperCase()}. Edit that one, or choose another code.`) : error
        })
        const saved = await notify(
            isNew ? add() : api(`/api/admin/coupons/${encodeURIComponent(coupon.code)}`, { method: 'PATCH', body }),
            isNew ? 'Adding coupon...' : 'Saving coupon...', isNew ? 'Coupon added' : 'Coupon saved',
        )
        setSaving(false)
        if (saved) onClose()
    }

    // Plain functions, so the inputs keep their focus while typing.
    const field = (name, label, props) => (
        <label className="block">{label}<Required />
            <input
                name={name}
                value={form[name]}
                onChange={(e) => set({ [name]: e.target.value })}
                onBlur={() => setShown((current) => ({ ...current, [name]: true }))}
                disabled={saving}
                aria-required
                aria-invalid={Boolean(shown[name] && errors[name])}
                aria-describedby={`${name}-error`}
                className={`${drawerField} ${shown[name] && errors[name] ? 'border-red-300' : ''}`}
                {...props}
            />
            <span id={`${name}-error`} className="mt-1 block text-xs text-red-500 empty:hidden">{shown[name] && errors[name]}</span>
        </label>
    )

    return (
        <Drawer
            title={isNew ? 'Add coupon' : `Edit ${coupon.code}`}
            text={isNew ? 'Shoppers enter the code in their cart.' : 'Changes count for new orders at once.'}
            submitLabel={isNew ? 'Add coupon' : 'Save coupon'}
            onClose={onClose}
            onSubmit={save}
            saving={saving}
            dirty={JSON.stringify(form) !== JSON.stringify(start)}
        >
            <div className="space-y-5">
                <div>
                    {field('code', 'Coupon code', { maxLength: 40, placeholder: 'SUMMER20', autoComplete: 'off', autoFocus: isNew, disabled: saving || !isNew, className: `${drawerField} uppercase placeholder:normal-case ${shown.code && errors.code ? 'border-red-300' : ''}` })}
                    {!isNew && <p className="mt-1 text-xs text-slate-400">The code stays, because shoppers may have it already.</p>}
                </div>
                {field('discount', 'Discount (%)', { type: 'number', step: 'any', inputMode: 'decimal', placeholder: '20' })}
                {field('description', 'Description', { maxLength: 200, placeholder: '20% off for the summer' })}
                {field('expiresAt', 'Expiry date', { type: 'date' })}
                <div className="space-y-4 border-t border-slate-100 pt-5">
                    {switches.map(([name, label, hint]) => (
                        <div key={name} className="flex items-start justify-between gap-4">
                            <div><p className="text-slate-800">{label}</p><p className="text-xs text-slate-400">{hint}</p></div>
                            <Toggle checked={form[name]} onChange={() => set({ [name]: !form[name] })} label={label} />
                        </div>
                    ))}
                </div>
            </div>
        </Drawer>
    )
}

export default CouponDrawer
