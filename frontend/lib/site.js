import { useEffect, useRef } from "react"
import toast from "react-hot-toast"
import { offerLabel } from "./money"
import { shopValue } from "./shop-values"
import { uploadImage } from "./upload"

const average = ({ rating }) => rating.length ? rating.reduce((sum, item) => sum + item.rating, 0) / rating.length : 0

// In stock, then on offer, then the best rated. Otherwise the newest come first.
export const topProducts = (products) => [...products]
    .sort((a, b) => Number(b.inStock) - Number(a.inStock) || Number(Boolean(b.offer)) - Number(Boolean(a.offer)) || average(b) - average(a))

// [{ name, count, image, cover }], the largest first. cover: the store chose this image for the
// category, so it fills its place. Otherwise it is the picture of a product.
export function storeCategories(store) {
    const groups = new Map()
    for (const product of topProducts(store.products)) groups.set(product.category, [...(groups.get(product.category) || []), product])
    return [...groups].map(([name, products]) => {
        const cover = store.categories?.find((category) => category.name === name)?.image
        return { name, count: products.length, image: cover || products.find(({ images }) => images[0])?.images[0], cover: Boolean(cover) }
    })
        .sort((a, b) => b.count - a.count)
}

// Every word has to be in the name, category or description.
export function searchProducts(products, query) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return products.filter(({ name, category, description }) => {
        const text = `${name} ${category} ${description}`.toLowerCase()
        return words.every((word) => text.includes(word))
    })
}

// The products a vendor chose, in that order. Those that are gone are left out.
export const pickedProducts = (store, ids = []) => ids.flatMap((id) => store.products.find((product) => product.id === id) || [])

// The field with the favorite products, if the page has one: { id, key, max, ids }. `ids` are
// those that still exist. A page with this field cannot be published while it is empty.
export function favoritesOf(blocks, page, store) {
    for (const { id, type, props } of page.sections) {
        for (const [key, field] of Object.entries(blocks[type].fields)) {
            if (field.kind === 'products' && !field.optional) return { id, key, max: field.max, ids: pickedProducts(store, props[key]).map((product) => product.id) }
        }
    }
    return null
}

// What the store itself has for a field of a theme, shown while the field is empty.
export function storeValue(store, type, key) {
    const [offer] = store.offers
    const about = (item) => item && `${offerLabel(item, store.currency)} ${item.productName || 'everything in store'}`
    const pictures = () => topProducts(store.products).flatMap(({ images }) => images.slice(0, 1))
    switch (`${type}.${key}`) {
        case 'play-hero.text': return store.description
        case 'play-hero.image': return pictures()[0]
        case 'play-hero.image2': return pictures()[1]
        case 'play-hero.proof': return store.rating.count > 0 ? `${store.rating.count} customer ${store.rating.count === 1 ? 'review' : 'reviews'}` : undefined
        case 'play-promo.heading': return about(offer)
        case 'play-promo.text': return offer?.name
        case 'play-collections.category1': return storeCategories(store)[0]?.name
        case 'play-collections.category2': return storeCategories(store)[1]?.name
        case 'play-footer.image': return store.logo
        case 'loom-hero.text': return store.description
        case 'loom-hero.image': return pictures()[0]
        case 'loom-offer.heading': return about(offer)
        case 'loom-offer.text': return offer?.name
        case 'loom-story.heading': return `About *${store.name}*`
        case 'loom-story.text': return store.description
        default: return shopValue(store, type, key)
    }
}

// The setup: for each section with a question that neither the page nor the store answers, the
// fields to fill in. [{ id, type, keys }]
export function openQuestions(blocks, page, store) {
    const categories = storeCategories(store).length
    return page.sections.flatMap(({ id, type, props }) => {
        const empty = Object.entries(blocks[type].fields)
            .filter(([, field]) => !field.optional)
            .filter(([key, field]) => field.kind === 'products'
                ? store.products.length > 0 && !pickedProducts(store, props[key]).length
                : field.kind !== 'choice' && !props[key] && !storeValue(store, type, key))
            // There is nothing to say about a category the store does not have.
            .filter(([key]) => type !== 'play-collections' || categories >= Number(key.at(-1)))
        return empty.some(([, field]) => field.ask) ? [{ id, type, keys: empty.map(([key]) => key) }] : []
    })
}

export const mergePage = (page, content) => ({
    ...page,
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

const PREVIEW = 'template-preview'

// Opens a page in a new tab, with changes that are not saved yet. The tab gets a copy of this
// one's sessionStorage when it opens. Pictures that are not uploaded show while this tab is open.
export function openPreview(preview) {
    try {
        sessionStorage.setItem(PREVIEW, JSON.stringify(preview))
        if (!window.open('/template-preview', '_blank')) toast.error('Your browser blocked the new tab')
    } catch {
        toast.error('The preview could not be opened')
    } finally {
        sessionStorage.removeItem(PREVIEW)
    }
}

export function readPreview() {
    try {
        return JSON.parse(sessionStorage.getItem(PREVIEW))
    } catch {
        return null
    }
}
