'use client'
import { useEffect, useState } from "react"
import Avatar from "@/components/Avatar"
import { useImageCropper } from "@/components/ImageCropper"
import Loading from "@/components/Loading"
import PageTitle from "@/components/PageTitle"
import { api } from "@/lib/api"
import { fetchCurrentUser, getStoredUser } from "@/lib/auth-client"
import { notify } from "@/lib/notify"
import { uploadImage } from "@/lib/upload"
import Required from "@/components/Required"

const field = "p-2 px-4 outline-none border border-slate-200 rounded w-full"

export default function Profile() {

    const [user, setUser] = useState(null)
    const [name, setName] = useState('')
    // undefined: unchanged. '': removed. Otherwise the picked file and its preview.
    const [picture, setPicture] = useState(undefined)
    const [saving, setSaving] = useState(false)
    const [cropper, crop] = useImageCropper()

    useEffect(() => {
        const stored = getStoredUser()
        setUser(stored)
        setName(stored?.name || '')
    }, [])

    const save = async () => {
        const body = { name }
        if (picture !== undefined) body.image = picture ? await uploadImage(picture.file) : ''
        return api('/api/auth/me', { method: 'PATCH', body })
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        const saved = await notify(save(), 'Saving profile...', 'Profile saved')
        if (saved) {
            setUser(saved.user)
            setName(saved.user.name)
            setPicture(undefined)
            // Updates the name in the header
            await fetchCurrentUser().catch(() => {})
            window.dispatchEvent(new Event('gocart-auth'))
        }
        setSaving(false)
    }

    const pickPicture = async (e) => {
        const [picked] = e.target.files
        e.target.value = ''
        const file = await crop(picked, { title: 'Crop picture', round: true })
        if (file) setPicture({ file, preview: URL.createObjectURL(file) })
    }

    if (!user) return <Loading />

    const image = picture === undefined ? user.image : picture && picture.preview

    return (
        <>
            <PageTitle heading="Profile" text="Your name and picture" linkText="Reset password" path="/forgot-password" />

            <form onSubmit={onSubmit} className="flex flex-col gap-5 max-w-lg text-sm text-slate-500">
                <div className="flex items-center gap-4">
                    <Avatar src={image} name={name} size={72} />
                    <label className="cursor-pointer text-green-500">
                        Change picture
                        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickPicture} hidden />
                    </label>
                    {image && <button type="button" onClick={() => setPicture('')} className="text-red-500 hover:text-red-800 transition">Remove</button>}
                </div>
                <label className="flex flex-col gap-2"><span>Name<Required /></span><input name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={field} required /></label>
                <label className="flex flex-col gap-2">Email<input type="email" value={user.email} className={`${field} bg-slate-50 text-slate-400`} disabled /></label>
                {cropper}
                <button disabled={saving} className="w-fit bg-slate-800 text-white px-8 py-2.5 rounded hover:bg-slate-900 active:scale-95 transition disabled:opacity-60">Save Changes</button>
            </form>
        </>
    )
}
