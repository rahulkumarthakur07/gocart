'use client'
import { startTransition, createContext, useContext, useEffect, useOptimistic, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeftIcon, ArrowRightIcon, StarIcon } from "lucide-react"
import { pageNumbers, paginate } from "@/components/dashboard/DashboardPagination"
import { api } from "@/lib/api"
import { thumbUrl } from "@/lib/images"
import { useNavigate } from "@/lib/navigation"
import { searchProducts, storeValue, topProducts } from "@/lib/site"
import { EditContext, Text } from "./parts"

// What every theme needs and none of them looks like: the pages of a store, their addresses,
// the product list, the newsletter. Every theme is drawn with it.

// { store, page, live, view, go, setParams, target }
export const Site = createContext(null)
export const useSite = () => useContext(Site)

export const menu = [['home', 'Home'], ['products', 'Products'], ['offers', 'Offers'], ['reviews', 'Reviews']]
export const networks = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' }
export const factLabels = { brand: 'Brand', material: 'Material', weight: 'Weight', dimensions: 'Dimensions', care: 'Care', inTheBox: "What's in the box" }

// Where a page of the store lives: { name, id, params }.
export function pathOf(store, { name, id, params = {} }) {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value)).toString()
    return `/b/${store.slug}${name === 'home' ? '' : name === 'product' ? `/products/${id}` : `/${name}`}${query ? `?${query}` : ''}`
}

// `view` is the page to show: { name, id }. Live, every page has its own address and what narrows
// the product list is in the query. A preview keeps both to itself. `opening` is the name of the
// page that is loading. It is null again as soon as that page shows.
export function useThemedSite({ store, page, live, view: opened }) {
    const query = useSearchParams()
    const navigate = useNavigate()
    const [opening, setOpening] = useOptimistic(null)
    const [local, setLocal] = useState({ name: 'home', params: {} })

    const view = live ? { ...opened, params: Object.fromEntries(query) } : local
    const go = ({ name, id, params = {} }) => {
        if (!live) return setLocal({ name, id, params })
        const path = pathOf(store, { name, id, params })
        if (path === window.location.pathname + window.location.search) return window.scrollTo(0, 0)
        startTransition(() => {
            setOpening(name)
            navigate(path)
        })
    }
    const setParams = (params) => {
        if (live) window.history.replaceState(null, '', pathOf(store, { ...opened, params: { ...params, sort: params.sort === 'top' ? '' : params.sort } }))
        else setLocal({ ...local, params })
    }
    const find = (type) => page.sections.find((section) => section.type === type)
    const target = (type) => find(type) && `#${find(type).id}`

    return { site: { store, page, live, view, go, setParams, target }, opening, find }
}

// The value of a field, or what the store has for it.
export const useField = (section, key) => section.props[key] || storeValue(useSite().store, section.type, key)

// A text that can fall back on the store.
export const Field = ({ section, name, ...props }) => {
    const { store } = useSite()
    return <Text section={section} name={name} fallback={storeValue(store, section.type, name)} {...props} />
}

// *stars* color a part of a heading.
export const colored = (className) => (value) => value.split(/\*([^*]+)\*/).map((part, index) => index % 2 ? <span key={index} className={className}>{part}</span> : part)

// A link to a page of this store. In a preview it changes the page in place, and in the editor
// it does nothing but select its section.
export const Go = ({ to, onClick, children, ...props }) => {
    const { store, live, go } = useSite()
    const edit = useContext(EditContext)
    // `go` shows the skeleton of the page. A click that opens a new tab does not come here.
    if (live) return <Link href={pathOf(store, to)} onClick={onClick} onNavigate={(event) => { event.preventDefault(); go(to) }} {...props}>{children}</Link>
    const click = (event) => {
        event.preventDefault()
        onClick?.(event)
        if (edit) return
        go(to)
        event.currentTarget.ownerDocument.defaultView.scrollTo(0, 0)
    }
    return <a href={pathOf(store, to)} onClick={click} {...props}>{children}</a>
}

export const Product = ({ src, size = 400, className = '' }) => src ? <Image src={thumbUrl(src)} alt="" width={size} height={size} className={`object-contain ${className}`} /> : null

export const Stars = ({ value = 5, size = 14, on, off }) => (
    <span className="flex gap-1" role="img" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} size={size} className={`text-transparent ${star <= Math.round(value) ? on : off}`} />)}
    </span>
)

export const averageOf = ({ rating }) => rating.length ? Math.round((rating.reduce((sum, item) => sum + item.rating, 0) / rating.length) * 10) / 10 : 0

// [{ review, product }], the best first.
export const storeReviews = (store) => store.products
    .flatMap((product) => product.rating.map((review) => ({ review, product })))
    .sort((a, b) => b.review.rating - a.review.rating || new Date(b.review.createdAt) - new Date(a.review.createdAt))

// The same category first.
export function relatedTo(store, product) {
    const others = topProducts(store.products).filter(({ id }) => id !== product.id)
    return [...others.filter(({ category }) => category === product.category), ...others.filter(({ category }) => category !== product.category)].slice(0, 4)
}

export const sorts = {
    top: ['Recommended', () => 0],
    new: ['Newest', (a, b) => new Date(b.createdAt) - new Date(a.createdAt)],
    low: ['Price: low to high', (a, b) => a.price - b.price],
    high: ['Price: high to low', (a, b) => b.price - a.price],
    rated: ['Best rated', (a, b) => averageOf(b) - averageOf(a)],
}

// The products page. Everything that narrows the list is in the address, so it can be shared and
// "back" works.
export function useProductList() {
    const { store, view, setParams } = useSite()
    const { q = '', category = '', sort = 'top', sale = '', min = '', max = '', stock = '', rated = '' } = view.params
    const [typed, setTyped] = useState(q)
    useEffect(() => setTyped(q), [q])

    const change = (params) => setParams({ q: typed.trim(), category, sort, sale, min, max, stock, rated, ...params })
    const products = searchProducts(topProducts(store.products), typed)
        .filter((product) => (!category || product.category === category) && (!sale || product.offer)
            && (!Number(min) || product.price >= Number(min)) && (!Number(max) || product.price <= Number(max))
            && (!stock || product.inStock) && (!Number(rated) || averageOf(product) >= Number(rated)))
        .sort((sorts[sort] || sorts.top)[1])
    // A search that is still being typed starts at the first page.
    const params = typed.trim() === q ? view.params : { ...view.params, q: typed.trim(), page: '' }
    const reset = () => {
        setTyped('')
        setParams({})
    }
    const search = {
        form: { role: 'search', onSubmit: (event) => { event.preventDefault(); change({}) } },
        input: { type: 'search', 'aria-label': 'Search products', placeholder: 'Search products', value: typed, onChange: (event) => setTyped(event.target.value), onBlur: () => typed.trim() !== q && change({}) },
    }
    return { products, category, sort, sale, min, max, stock, rated, params, change, reset, search }
}

// Splits a list into pages. The page number is in the address, as `param`. look: { button, on, off }.
export const Paged = ({ items, size, label, param = 'page', params, look, children }) => {
    const { view, setParams } = useSite()
    const top = useRef(null)
    const query = params || view.params
    const { page, pageCount, items: shown } = paginate(items, parseInt(query[param]) || 1, size)
    const turn = (number) => {
        setParams({ ...query, [param]: number > 1 ? String(number) : '' })
        top.current.scrollIntoView()
    }
    return (
        <div ref={top} className="scroll-mt-20">
            {children(shown)}
            {pageCount > 1 && (
                <nav aria-label={label} className={look.nav}>
                    <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => turn(page - 1)} className={`${look.button} ${look.off}`}><ArrowLeftIcon size={18} /></button>
                    {pageNumbers(page, pageCount).map((number, index) => number
                        ? <button key={index} type="button" aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => turn(number)} className={`${look.button} ${number === page ? look.on : look.off}`}>{number}</button>
                        : <span key={index} aria-hidden="true" className="px-1">…</span>)}
                    <button type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => turn(page + 1)} className={`${look.button} ${look.off}`}><ArrowRightIcon size={18} /></button>
                </nav>
            )}
        </div>
    )
}

// The newsletter form: { sending, done, error, submit }. A preview sends nothing.
export function useSignUp() {
    const { store, live } = useSite()
    const [state, setState] = useState({})
    const submit = async (event) => {
        event.preventDefault()
        if (!live) return
        const form = event.currentTarget
        setState({ sending: true })
        try {
            await api(`/api/stores/${store.slug}/subscribe`, { method: 'POST', body: { email: new FormData(form).get('email') } })
            form.reset()
            setState({ done: true })
        } catch (error) {
            setState({ error: error.message })
        }
    }
    return { ...state, submit }
}
