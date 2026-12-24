'use client'
import { useEffect, useMemo, useState } from "react"
import { CameraIcon, CopyIcon, ExternalLinkIcon, LayoutTemplateIcon, LinkIcon, RouteIcon } from "lucide-react"
import toast from "react-hot-toast"
import Image from "next/image"
import Link from "@/components/Link"
import { useDispatch, useSelector } from "react-redux"
import { useImageCropper } from "@/components/ImageCropper"
import Loading from "@/components/Loading"
import PageAction from "@/components/dashboard/PageAction"
import LinkDrawer from "@/components/store/LinkDrawer"
import LocationField from "@/components/store/LocationField"
import { api } from "@/lib/api"
import { fetchCurrentUser } from "@/lib/auth-client"
import { productsChanged } from "@/lib/features/product/productSlice"
import { thumbUrl } from "@/lib/images"
import { priceStep } from "@/lib/money"
import { notify } from "@/lib/notify"
import { useNavigate } from "@/lib/navigation"
import { startTour } from "@/lib/tour"
import { uploadImage } from "@/lib/upload"
import PhoneInput from "@/components/PhoneInput"
import Required from "@/components/Required"

const field = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-green-400"
const softButton = "inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"
const FIELDS = ['name', 'description', 'email', 'contact', 'address']
// 0 and empty are both free, so an empty field says it.
const DELIVERY = ['deliveryFee', 'freeDeliveryFrom']

const Section = ({ title, text, children }) => (
    <section className="rounded-xl bg-white border border-slate-100 p-5">
        <h2 className="font-medium text-slate-800">{title}</h2>
        {text && <p className="mt-0.5">{text}</p>}
        <div className="mt-4 space-y-4">{children}</div>
    </section>
)

export default function StoreSettings() {

    const dispatch = useDispatch()
    const navigate = useNavigate()
    const currencies = useSelector((state) => state.currency.list)
    // store is as saved, draft what the form shows.
    const [store, setStore] = useState(null)
    const [draft, setDraft] = useState(null)
    const [saving, setSaving] = useState(false)
    const [logoFile, setLogoFile] = useState(null)
    const [failed, setFailed] = useState('')
    const [addingLink, setAddingLink] = useState(false)
    const [cropper, crop] = useImageCropper()

    const newLogo = useMemo(() => logoFile && URL.createObjectURL(logoFile), [logoFile])

    const show = (data) => {
        setStore(data)
        setDraft({ ...Object.fromEntries(FIELDS.map((name) => [name, data[name] ?? ''])), ...Object.fromEntries(DELIVERY.map((name) => [name, String(data[name] || '')])), returnDays: String(data.returnDays || ''), currency: data.currency.code, location: data.location })
        setLogoFile(null)
    }

    useEffect(() => {
        api('/api/vendor/store').then(show).catch((error) => setFailed(error.message))
    }, [])

    const onChange = (e) => setDraft({ ...draft, [e.target.name]: e.target.value })

    const pickLogo = async (e) => {
        const [file] = e.target.files
        e.target.value = ''
        const cropped = await crop(file, { title: 'Crop logo' })
        if (cropped) setLogoFile(cropped)
    }

    const save = async () => {
        const logo = logoFile ? await uploadImage(logoFile) : store.logo
        return api('/api/vendor/store', { method: 'PATCH', body: { ...draft, logo } })
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        const switching = draft.currency !== store.currency.code
        if (switching && !confirm(`Change your store currency from ${store.currency.code} to ${draft.currency}? Prices, delivery charges and fixed-amount offers keep their numbers and are not converted, so check them afterwards. Past orders stay in ${store.currency.code}.`)) return
        setSaving(true)
        const saved = await notify(save(), 'Saving store...', 'Store saved')
        setSaving(false)
        if (!saved) return
        show(saved)
        // The shop pages keep the product list in memory, with its prices.
        if (switching) dispatch(productsChanged())
        // Updates the name and logo in the sidebar
        await fetchCurrentUser().catch(() => {})
        window.dispatchEvent(new Event('gocart-auth'))
    }

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!store) return <Loading />

    const dirty = Boolean(logoFile) || draft.currency !== store.currency.code || FIELDS.some((name) => draft[name] !== (store[name] ?? '')) || draft.returnDays !== String(store.returnDays || '') || DELIVERY.some((name) => draft[name] !== String(store[name] || '')) || JSON.stringify(draft.location) !== JSON.stringify(store.location)
    const path = `/b/${store.slug}`
    const draftCurrency = currencies.find(({ code }) => code === draft.currency) || store.currency
    const logo = newLogo || thumbUrl(store.logo)
    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.origin + path)
            toast.success('Link copied')
        } catch {
            toast.error('Could not copy the link')
        }
    }

    return (
        <>
        <form onSubmit={onSubmit} className={`flex flex-col gap-6 text-sm text-slate-500 ${dirty ? 'pb-16' : ''}`}>
            <PageAction>
                <div className="flex flex-wrap items-center justify-end gap-2">
                    <button type="button" onClick={copyLink} className={softButton}><CopyIcon size={16} /> Copy link</button>
                    <button type="button" onClick={() => setAddingLink(true)} className={softButton}><LinkIcon size={16} /> Create tracked link</button>
                    <Link href={path} target="_blank" className={softButton}><ExternalLinkIcon size={16} /> View store</Link>
                </div>
            </PageAction>
            <div className="flex flex-wrap items-center gap-5 rounded-xl bg-white border border-slate-100 p-5">
                <label className="relative shrink-0 cursor-pointer rounded-xl focus-within:ring-2 focus-within:ring-green-400" title="Change logo">
                    <span className="flex size-20 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                        {logo ? <Image src={logo} alt="" width={80} height={80} className="size-full object-contain" /> : <span className="text-2xl font-semibold text-slate-400">{draft.name.charAt(0)}</span>}
                    </span>
                    <span className="absolute -bottom-2 -right-2 rounded-full border-2 border-white bg-green-600 p-1.5 text-white"><CameraIcon size={14} /></span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickLogo} aria-label="Change logo" className="sr-only" />
                </label>
                <div className="min-w-0 flex-1 basis-48">
                    <p className="truncate text-lg font-medium text-slate-800">{draft.name || 'Your store'}</p>
                    <p className="mt-0.5 truncate">{window.location.host}{path}</p>
                </div>
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-3">
                <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
                    <Section title="About your store" text="Shoppers see this on your store page.">
                        <label className="block">Name<Required /><input name="name" value={draft.name} onChange={onChange} maxLength={80} className={field} required /></label>
                        <label className="block">Description<Required /><textarea name="description" value={draft.description} onChange={onChange} rows={4} maxLength={2000} className={`${field} resize-none`} required /></label>
                    </Section>
                    <Section title="Contact" text="How shoppers can reach you.">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block">Email<Required /><input type="email" name="email" value={draft.email} onChange={onChange} className={field} required /></label>
                            <div><label htmlFor="store-phone">Phone<Required /></label><PhoneInput id="store-phone" name="contact" value={draft.contact} onChange={(contact) => setDraft({ ...draft, contact })} className="mt-1 h-9.5 rounded-lg border border-slate-200 focus-within:border-green-400" required /></div>
                        </div>
                        <label className="block">Address<Required /><textarea name="address" value={draft.address} onChange={onChange} rows={2} maxLength={300} className={`${field} resize-none`} required /></label>
                        <LocationField value={draft.location} onChange={(location) => setDraft({ ...draft, location })} />
                    </Section>
                </div>

                <div className="flex min-w-0 flex-col gap-6">
                    <Section title="Currency" text="For your prices, new orders and earnings.">
                        <select name="currency" aria-label="Currency" value={draft.currency} onChange={onChange} className={field}>
                            {(currencies.length ? currencies : [store.currency]).map((currency) => (
                                <option key={currency.code} value={currency.code}>{[currency.code, currency.name, currency.symbol].filter(Boolean).join(' - ')}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400">Changing it does not convert any amounts: 29 stays 29.</p>
                    </Section>
                    <Section title="Delivery" text="Added once to every order.">
                        <label className="block">Delivery charge ({draftCurrency.symbol})<input type="number" name="deliveryFee" value={draft.deliveryFee} onChange={onChange} min="0" step={priceStep(draftCurrency)} placeholder="Free" className={field} /></label>
                        {Number(draft.deliveryFee) > 0 && <label className="block">Free delivery from ({draftCurrency.symbol})<input type="number" name="freeDeliveryFrom" value={draft.freeDeliveryFrom} onChange={onChange} min="0" step={priceStep(draftCurrency)} placeholder="Never free" className={field} /><span className="mt-1 block text-xs text-slate-400">The value of an order after discounts.</span></label>}
                    </Section>
                    <Section title="Returns" text="How long customers can ask to send something back.">
                        <label className="block">Days after delivery<input type="number" name="returnDays" value={draft.returnDays} onChange={onChange} min="0" max="90" placeholder="No returns" className={field} /></label>
                        <p className="text-xs text-slate-400">You decide on every return. A change counts for new orders.</p>
                    </Section>
                    <Section title="Design" text="Choose how your store page looks.">
                        <Link href="/store/template" className={`${softButton} w-full`}><LayoutTemplateIcon size={16} /> Open templates</Link>
                    </Section>
                    <Section title="Tour" text="A walk through your dashboard.">
                        <button type="button" onClick={() => { startTour(); navigate('/store') }} className={`${softButton} w-full`}><RouteIcon size={16} /> Take the tour</button>
                    </Section>
                </div>
            </div>

            {/* In the middle of the page, without the sidebar (w-60). */}
            {dirty && (
                <div className="fixed inset-x-4 bottom-20 z-20 mx-auto flex max-w-xl flex-wrap items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-lg md:bottom-5 md:left-[248px]">
                    <p className="mr-auto text-slate-700">Unsaved changes</p>
                    <button type="button" disabled={saving} onClick={() => show(store)} className={softButton}>Discard</button>
                    <button disabled={saving} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">Save changes</button>
                </div>
            )}
            {cropper}
        </form>
        {/* It has a form of its own. */}
        {addingLink && <LinkDrawer start={{ kind: 'STORE' }} onClose={() => setAddingLink(false)} />}
        </>
    )
}
