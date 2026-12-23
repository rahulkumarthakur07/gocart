'use client'
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { assets } from "@/assets/assets"
import Loading from "@/components/Loading"
import { api } from "@/lib/api"
import { fetchCurrentUser } from "@/lib/auth-client"
import { imageUrl } from "@/lib/images"
import { notify } from "@/lib/notify"
import { uploadImage } from "@/lib/upload"

const field = "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-400"

export default function StoreSettings() {

    const [store, setStore] = useState(null)
    const [logoFile, setLogoFile] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api('/api/vendor/store').then(setStore).catch((error) => setFailed(error.message))
    }, [])

    const onChange = (e) => setStore({ ...store, [e.target.name]: e.target.value })

    const save = async () => {
        const { name, description, email, contact, address } = store
        const logo = logoFile ? await uploadImage(logoFile) : store.logo
        return api('/api/vendor/store', { method: 'PATCH', body: { name, description, email, contact, address, logo } })
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        const saved = await notify(save(), 'Saving store...', 'Store saved')
        if (!saved) return
        setStore(saved)
        setLogoFile(null)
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
                <Image src={logoFile ? URL.createObjectURL(logoFile) : imageUrl(store.logo) || assets.upload_area} className="mt-2 h-16 w-auto rounded-lg border border-slate-200" alt="" width={150} height={100} />
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setLogoFile(e.target.files[0] || null)} hidden />
            </label>
            <label className="flex flex-col gap-2">Name<input name="name" value={store.name} onChange={onChange} className={field} required /></label>
            <label className="flex flex-col gap-2">Description<textarea name="description" value={store.description} onChange={onChange} rows={5} className={`${field} resize-none`} required /></label>
            <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2">Email<input type="email" name="email" value={store.email} onChange={onChange} className={field} required /></label>
                <label className="flex flex-col gap-2">Contact Number<input name="contact" value={store.contact} onChange={onChange} className={field} required /></label>
            </div>
            <label className="flex flex-col gap-2">Address<textarea name="address" value={store.address} onChange={onChange} rows={3} className={`${field} resize-none`} required /></label>
            <button className="w-fit rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Save Changes</button>
        </form>
    )
}
