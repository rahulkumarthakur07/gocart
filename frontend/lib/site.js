import { useEffect, useRef } from "react"
import { uploadImage } from "./upload"

export const mergePage = (page, content) => ({
    sections: page.sections.map((section) => ({ ...section, props: { ...section.props, ...content[section.id] } })),
})

// Pictures picked in the editor are only uploaded when the page is saved. Until then the page
// holds a blob: address.
export function useSiteImages() {
    const files = useRef(new Map())

    const add = (file) => {
        const url = URL.createObjectURL(file)
        files.current.set(url, file)
        return url
    }

    // Returns a copy of `value` with the uploaded paths. One that is uploaded stays so, if
    // saving fails and is tried again.
    const upload = async (value) => {
        const json = JSON.stringify(value)
        for (const [url, file] of files.current) {
            if (typeof file !== 'string' && json.includes(url)) files.current.set(url, await uploadImage(file))
        }
        return JSON.parse(json, (_, item) => typeof files.current.get(item) === 'string' ? files.current.get(item) : item)
    }

    return { add, upload }
}

// Asks before the page is left with unsaved changes, by closing it or by a link.
export function useUnsavedWarning(dirty) {
    useEffect(() => {
        if (!dirty) return
        const onUnload = (event) => event.preventDefault()
        const onClick = (event) => {
            if (!event.target.closest?.('a[href]') || event.ctrlKey || event.metaKey) return
            if (confirm('Leave without saving your changes?')) return
            event.preventDefault()
            event.stopPropagation()
        }
        window.addEventListener('beforeunload', onUnload)
        document.addEventListener('click', onClick, true)
        return () => {
            window.removeEventListener('beforeunload', onUnload)
            document.removeEventListener('click', onClick, true)
        }
    }, [dirty])
}
