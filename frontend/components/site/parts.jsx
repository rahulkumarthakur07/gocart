import { createContext, useContext } from "react"
import Image from "next/image"
import { ImagePlusIcon } from "lucide-react"
import { imageUrl } from "@/lib/images"

// What the store pages share. In the editor the context holds { selected, onSelect }: texts and
// images become clickable, and empty ones show where they go.
export const EditContext = createContext(null)

export const editable = "cursor-pointer rounded outline-2 outline-offset-4 outline-transparent transition hover:outline-green-400"
export const inner = "max-w-7xl mx-auto px-6"

export const useSelect = (section, field) => {
    const edit = useContext(EditContext)
    return edit && ((event) => {
        event.stopPropagation()
        edit.onSelect(section.id, field)
    })
}

export const Text = ({ as: Tag = 'p', section, name, fallback, placeholder, render, className = '' }) => {
    const select = useSelect(section, name)
    const value = section.props[name] || fallback
    if (!value && !select) return null
    return <Tag onClick={select || undefined} className={`${className} ${select ? editable : ''} ${value ? '' : 'italic opacity-50'}`}>{value ? (render ? render(value) : value) : placeholder}</Tag>
}

export const Picture = ({ section, name = 'image', className = '' }) => {
    const select = useSelect(section, name)
    const src = imageUrl(section.props[name])
    if (src) return <Image src={src} alt={section.props.heading || ''} width={1600} height={900} onClick={select || undefined} className={`${className} ${select ? editable : ''}`} />
    if (!select) return null
    return (
        <button type="button" onClick={select} className={`${className} ${editable} flex min-h-40 items-center justify-center gap-2 border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400`}>
            <ImagePlusIcon size={18} /> Add an image
        </button>
    )
}

// What the editor says where shoppers see nothing.
export const Hidden = ({ children }) => {
    const edit = useContext(EditContext)
    return edit && <p className={`${inner} my-10 text-sm italic text-slate-400`}>{children}</p>
}
