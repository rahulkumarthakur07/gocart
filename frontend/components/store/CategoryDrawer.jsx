'use client'
import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { ImagePlusIcon } from "lucide-react"
import Drawer, { drawerField as field } from "@/components/dashboard/Drawer"
import { useImageCropper } from "@/components/ImageCropper"
import { api } from "@/lib/api"
import { thumbUrl } from "@/lib/images"
import { notify } from "@/lib/notify"
import { announceCreated } from "@/lib/tour"
import { uploadImage } from "@/lib/upload"
import Required from "@/components/Required"

// Adds a category to the store, or edits the one passed in. onSaved gets the saved category.
const CategoryDrawer = ({ category, onClose, onSaved }) => {
    const [name, setName] = useState(category?.name || '')
    // An uploaded path, a newly picked File, or ''.
    const [image, setImage] = useState(category?.image || '')
    const [saving, setSaving] = useState(false)
    const [cropper, crop] = useImageCropper()

    const src = useMemo(() => image instanceof File ? URL.createObjectURL(image) : thumbUrl(image), [image])
    useEffect(() => () => { if (src?.startsWith('blob:')) URL.revokeObjectURL(src) }, [src])

    const pick = async (e) => {
        const [file] = e.target.files
        e.target.value = ''
        const cropped = await crop(file, { title: 'Crop image' })
        if (cropped) setImage(cropped)
    }

    const send = async () => {
        const body = { name, image: image instanceof File ? await uploadImage(image) : image }
        return category
            ? api(`/api/vendor/categories/${encodeURIComponent(category.name)}`, { method: 'PATCH', body })
            : api('/api/vendor/categories', { method: 'POST', body })
    }
    const save = async () => {
        setSaving(true)
        const saved = await notify(send(), category ? 'Saving category...' : 'Adding category...', category ? 'Category saved' : 'Category added')
        setSaving(false)
        if (!saved) return
        onSaved(saved)
        if (!category) announceCreated('category', saved)
    }

    return (
        <Drawer
            title={category ? 'Edit category' : 'Add category'}
            onClose={onClose}
            onSubmit={save}
            submitLabel={category ? 'Save category' : 'Add category'}
            saving={saving}
            dirty={name !== (category?.name || '') || image !== (category?.image || '')}
        >
            <label className="block">Name<Required /><input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Such as Summer dresses" className={field} required /></label>
            {category?.products > 0 && <p className="mt-2 text-xs text-slate-400">A new name also changes on the {category.products === 1 ? 'product' : `${category.products} products`} in it.</p>}

            <p className="mt-5">Image (optional)</p>
            <label className="mt-1 flex size-40 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 focus-within:border-green-400 hover:border-green-400">
                {src ? <Image src={src} alt="" width={160} height={160} className="size-full object-cover" /> : <span className="flex flex-col items-center gap-2"><ImagePlusIcon size={22} /> Choose an image</span>}
                <input type="file" aria-label="Category image" accept="image/png,image/jpeg,image/webp" onChange={pick} className="sr-only" />
            </label>
            {image && <button type="button" onClick={() => setImage('')} className="mt-2 text-xs text-red-500 hover:text-red-800">Remove image</button>}
            <p className="mt-2 text-xs text-slate-400">Without one, a picture of a product in the category is shown.</p>
            {cropper}
        </Drawer>
    )
}

export default CategoryDrawer
