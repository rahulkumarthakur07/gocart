'use client'
import { assets } from "@/assets/assets"
import { imageUrl } from "@/lib/images"
import { uploadImage } from "@/lib/upload"
import Image from "next/image"
import { useEffect, useMemo } from "react"

const Preview = ({ item }) => {
    const src = useMemo(() => item instanceof File ? URL.createObjectURL(item) : imageUrl(item), [item])
    useEffect(() => () => { if (src?.startsWith('blob:')) URL.revokeObjectURL(src) }, [src])
    return <Image width={300} height={300} className="h-16 w-auto cursor-pointer rounded-lg border border-slate-200" src={src || assets.upload_area} alt="" />
}

// Four slots, each an uploaded path, a newly picked File, or null.
export const toSlots = (images = []) => Array.from({ length: 4 }, (_, i) => images[i] ?? null)

export const uploadSlots = (slots) => Promise.all(slots.filter(Boolean).map((item) => item instanceof File ? uploadImage(item) : item))

const ImageSlots = ({ slots, onChange, label }) => {
    const set = (index, value) => onChange(slots.map((old, i) => i === index ? value : old))
    return (
        <div className="flex flex-wrap gap-3">
            {slots.map((item, index) => (
                <div key={index}>
                    <label>
                        <Preview item={item} />
                        <input type="file" aria-label={`${label} ${index + 1}`} accept="image/png,image/jpeg,image/webp" onChange={(e) => { if (e.target.files[0]) set(index, e.target.files[0]); e.target.value = '' }} className="sr-only" />
                    </label>
                    {item && <button type="button" onClick={() => set(index, null)} className="mt-1 text-xs text-red-500 hover:text-red-800">Remove</button>}
                </div>
            ))}
        </div>
    )
}

export default ImageSlots
