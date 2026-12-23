'use client'
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "@/components/Link"
import { useDispatch, useSelector } from "react-redux"
import { assets } from "@/assets/assets"
import { useImageCropper } from "@/components/ImageCropper"
import Loading from "@/components/Loading"
import { api } from "@/lib/api"
import { fetchCurrentUser } from "@/lib/auth-client"
import { productsChanged } from "@/lib/features/product/productSlice"
import { thumbUrl } from "@/lib/images"
import { notify } from "@/lib/notify"
import { uploadImage } from "@/lib/upload"

const field = "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"

export default function StoreSettings() {

    const dispatch = useDispatch()
    const currencies = useSelector((state) => state.currency.list)
    const [store, setStore] = useState(null)
    const [currencyCode, setCurrencyCode] = useState('')
    const [logoFile, setLogoFile] = useState(null)
    const [failed, setFailed] = useState('')
    const [cropper, crop] = useImageCropper()

    useEffect(() => {
        api('/api/vendor/store').then((data) => { setStore(data); setCurrencyCode(data.currency.code) }).catch((error) => setFailed(error.message))
    }, [])

    const onChange = (e) => setStore({ ...store, [e.target.name]: e.target.value })

    const pickLogo = async (e) => {
        const [file] = e.target.files
        e.target.value = ''
        const cropped = await crop(file, { title: 'Crop logo' })
        if (cropped) setLogoFile(cropped)
    }

    const save = async () => {
        const { name, description, email, contact, address } = store
        const logo = logoFile ? await uploadImage(logoFile) : store.logo
        return api('/api/vendor/store', { method: 'PATCH', body: { name, description, email, contact, address, logo, currency: currencyCode } })
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        const switching = currencyCode !== store.currency.code
        if (switching && !confirm(`Change your store currency from ${store.currency.code} to ${currencyCode}? Prices and fixed-amount offers keep their numbers and are not converted, so check them afterwards. Past orders stay in ${store.currency.code}.`)) return
        const saved = await notify(save(), 'Saving store...', 'Store saved')
        if (!saved) return
        setStore(saved)
        setLogoFile(null)
        // The shop pages keep the product list in memory, with its prices.
        if (switching) dispatch(productsChanged())
        // Updates the name and logo in the sidebar
        await fetchCurrentUser().catch(() => {})
        window.dispatchEvent(new Event('gocart-auth'))
    }

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!store) return <Loading />

    return (
        <form onSubmit={onSubmit} className="flex max-w-2xl flex-col gap-5 rounded-xl border border-slate-100 p-5 text-slate-500">
            <div>
                <h2 className="text-base font-medium text-slate-800">Store Profile</h2>
                <p className="mt-1 text-sm">Shown on your public page, <Link href={`/b/${store.slug}`} className="text-green-500">/b/{store.slug}</Link></p>
            </div>
            <label className="w-fit cursor-pointer">
                Store Logo
                <Image src={logoFile ? URL.createObjectURL(logoFile) : thumbUrl(store.logo) || assets.upload_area} className="mt-2 h-16 w-auto rounded-lg border border-slate-200" alt="" width={150} height={100} />
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickLogo} hidden />
            </label>
            <label className="flex flex-col gap-2">Name<input name="name" value={store.name} onChange={onChange} className={field} required /></label>
            <label className="flex flex-col gap-2">Description<textarea name="description" value={store.description} onChange={onChange} rows={5} className={`${field} resize-none`} required /></label>
            <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2">Email<input type="email" name="email" value={store.email} onChange={onChange} className={field} required /></label>
                <label className="flex flex-col gap-2">Contact Number<input name="contact" value={store.contact} onChange={onChange} className={field} required /></label>
            </div>
            <label className="flex flex-col gap-2">Address<textarea name="address" value={store.address} onChange={onChange} rows={3} className={`${field} resize-none`} required /></label>
            <label className="flex flex-col gap-2">Currency
                <select value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} className={field}>
                    {(currencies.length ? currencies : [store.currency]).map((currency) => (
                        <option key={currency.code} value={currency.code}>{[currency.code, currency.name, currency.symbol].filter(Boolean).join(' - ')}</option>
                    ))}
                </select>
                <span className="text-xs text-slate-400">Used for your prices, new orders and earnings. Changing it does not convert any amounts.</span>
            </label>
            {cropper}
            <button className="w-fit rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Save Changes</button>
        </form>
    )
}
