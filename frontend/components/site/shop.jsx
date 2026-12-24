'use client'
import { createContext, useContext } from "react"
import { useDispatch, useSelector } from "react-redux"
import { paginate } from "@/components/dashboard/DashboardPagination"
import { addToCart } from "@/lib/features/cart/cartSlice"
import { useNavigate } from "@/lib/navigation"
import { pickedProducts, topProducts } from "@/lib/site"
import { hasNode, listingOf } from "@/lib/site-nodes"
import { useProductOptions } from "@/lib/product-options"
import { pathOf, storeReviews, useProductList, useSite } from "./theme"

// What a design can get from the shop, and what it can do there. The elements of a free section
// (FreeSection.jsx) use these and nothing else: no element fetches, prices or orders by itself.
//
//   useListing()        the products after search, category, sort and pages, and how to change them.
//                       It is the list Playful and Loom use, on the products the store API sent.
//   useProducts(props)  the products of another list: recommended, new, best sellers, picked…
//   useCartAction(p)    what the button of a product may do now: add, open the product, open the
//                       cart, or nothing because it is sold out. It uses the site's own cart.
//   useCartCount()      how many things are in the cart.
//   useLink(props)      where a button leads.
//   useShown(show)      whether a condition such as "while an offer runs" is met.

const Listing = createContext(null)
export const useListing = () => useContext(Listing)

// Around a designed page. Search, category, sort and page number are in the address, so a list
// can be shared and "back" works. On a product page a search opens the store page with it.
export const ListingProvider = ({ home, children }) => {
    const { store, page, live, setParams } = useSite()
    const navigate = useNavigate()
    const list = useProductList()
    const listing = listingOf(page)
    const typed = list.search.input.value
    const size = listing?.node?.props?.count ?? 8
    const shown = paginate(list.products, parseInt(list.params.page) || 1, size)
    const anchor = listing ? `#${listing.section.id}` : ''

    const open = (params) => live && navigate(pathOf(store, { name: 'home', params: { q: typed.trim(), ...params } }) + anchor)
    // Whatever narrows the list starts at its first page.
    const change = (params) => home ? list.change(params) : open(params)
    const scroll = (element) => element?.ownerDocument.getElementById(listing?.section.id)?.scrollIntoView({ behavior: 'smooth' })
    const { onBlur, ...input } = list.search.input
    const value = {
        ...list, ...shown, total: list.products.length, exists: Boolean(listing), hasPages: hasNode(page, 'pages'), anchor, change, scroll, size,
        narrowed: Boolean(list.category || list.sale || typed.trim()),
        turn: (number) => setParams({ ...list.params, page: number > 1 ? String(number) : '' }),
        search: {
            // Leaving the field keeps what was typed in the address. On another page that would leave the page.
            input: home ? { ...input, onBlur } : input,
            submit: (event) => {
                event.preventDefault()
                change({})
                if (home) scroll(event.currentTarget)
            },
        },
    }
    return <Listing.Provider value={value}>{children}</Listing.Provider>
}

export function useProducts({ source = 'featured', category, products: ids, count = 8 } = {}) {
    const { store } = useSite()
    const listing = useListing()
    if (source === 'all') return listing.items
    const top = topProducts(store.products)
    const list = {
        best: () => pickedProducts(store, store.bestSellers),
        new: () => [...store.products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        offers: () => top.filter(({ offer }) => offer),
        category: () => top.filter((product) => product.category === category),
        // Those that were picked may all be gone.
        picked: () => { const picked = pickedProducts(store, ids); return picked.length ? picked : top },
    }[source]?.() ?? top
    return list.slice(0, count)
}

export const useCartCount = () => useSelector((state) => state.cart.total)

// { kind: 'out' | 'choose' | 'cart' | 'add', run }
export function useCartAction(product) {
    const { live } = useSite()
    const dispatch = useDispatch()
    const { key, inCart, inStock, hasOptions } = useProductOptions(product)
    if (!product.inStock) return { kind: 'out' }
    // Colors and sizes are chosen on the page of the product.
    if (hasOptions) return { kind: 'choose' }
    if (inCart) return { kind: 'cart', count: inCart }
    if (!inStock) return { kind: 'out' }
    return { kind: 'add', run: () => { if (live) dispatch(addToCart({ key })) } }
}

export const useProductPath = () => {
    const { store } = useSite()
    return (product) => `/b/${store.slug}/products/${product.id}`
}

// { href, onClick?, outside? } of a button, or null if there is nothing to open.
export function useLink({ action = 'products', category, section, url } = {}) {
    const { store, page, home, live } = useSite()
    const { anchor, change, scroll } = useListing()
    const base = home ? '' : `/b/${store.slug}`
    const narrow = (params) => ({
        href: `${pathOf(store, { name: 'home', params })}${anchor}`,
        // The list is on this page already.
        ...(home && live && { onClick: (event) => {
            if (event.ctrlKey || event.metaKey) return
            event.preventDefault()
            change({ q: '', category: '', sale: '', ...params })
            scroll(event.currentTarget)
        } }),
    })
    switch (action) {
        case 'offers': return anchor ? narrow({ sale: '1' }) : null
        case 'category': return anchor && category ? narrow({ category }) : null
        case 'section': return { href: `${base}#${page.sections.some(({ id }) => id === section) ? section : 'top'}` }
        case 'cart': return { href: '/cart', page: true }
        case 'email': return store.email ? { href: `mailto:${store.email}` } : null
        case 'phone': return store.contact ? { href: `tel:${store.contact}` } : null
        case 'url': return /^https:\/\//.test(url ?? '') ? { href: url, outside: true } : null
        default: {
            const first = anchor || (page.sections.find(({ type }) => ['featured', 'collection', 'new-arrivals', 'best-sellers', 'free'].includes(type)) ? '#top' : '')
            return first ? { href: `${base}${first}` } : null
        }
    }
}

export function useShown(show, product) {
    const { store } = useSite()
    const listing = useListing()
    const cart = useCartCount()
    switch (show) {
        case undefined: case '': return true
        case 'has-offers': return store.offers.length > 0
        case 'has-reviews': return storeReviews(store).some(({ review }) => review.review.trim())
        case 'has-sales': return pickedProducts(store, store.bestSellers).length > 0
        case 'cart-filled': return cart > 0
        case 'cart-empty': return cart === 0
        case 'narrowed': return listing.narrowed
        case 'on-sale': return Boolean(product?.offer)
        case 'in-stock': return Boolean(product?.inStock)
        case 'sold-out': return Boolean(product) && !product.inStock
        case 'rated': return Boolean(product?.rating.length)
        // A condition this version does not know hides nothing.
        default: return true
    }
}
