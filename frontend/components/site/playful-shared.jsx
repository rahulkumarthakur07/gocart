'use client'
import { createContext, useContext, useRef } from "react"
import { Fredoka, Plus_Jakarta_Sans } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, PlusIcon, StarIcon } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { paginate } from "@/components/dashboard/DashboardPagination"
import { addToCart } from "@/lib/features/cart/cartSlice"
import { thumbUrl } from "@/lib/images"
import { formatMoney, offerLabel } from "@/lib/money"
import { EditContext } from "./parts"

// What the home page (PlayfulSite) and the other pages (PlayfulPages) of the Playful theme share.

// Not preloaded: most store pages do not use them.
export const display = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], preload: false })
export const body = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false })

// { store, page, live, view, go, target }
export const Site = createContext(null)
export const useSite = () => useContext(Site)

export const wrap = "mx-auto w-full max-w-[1384px] px-4 sm:px-8"
export const title = `${display.className} font-bold tracking-tight text-play-ink`
export const h2 = `${title} text-4xl leading-none sm:text-5xl lg:text-6xl`
export const pastel = ['bg-play-peach', 'bg-play-yellow', 'bg-play-mint', 'bg-play-lilac', 'bg-play-pink', 'bg-play-mist']
export const tiles = ['bg-play-peach', 'bg-play-mint', 'bg-play-pink', 'bg-play-mist']
export const press = "transition active:scale-95"
export const darkButton = `${display.className} ${press} inline-flex items-center gap-4 rounded-full bg-play-ink py-1.5 pl-6 pr-1.5 text-base font-semibold text-white hover:bg-play-ink/90`
export const smallButton = `${display.className} ${press} inline-flex shrink-0 items-center gap-2 rounded-full bg-play-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-play-violet disabled:opacity-50`
export const tab = `${display.className} ${press} rounded-full px-5 py-2.5 text-sm font-semibold`

// *stars* color a part of a heading.
export const colored = (className) => (value) => value.split(/\*([^*]+)\*/).map((part, index) => index % 2 ? <span key={index} className={className}>{part}</span> : part)
export const violet = colored('text-play-violet')

export const Arrow = () => <span className="flex size-11 items-center justify-center rounded-full bg-play-yellow text-play-ink"><ArrowRightIcon size={18} /></span>

// Where a page of the store lives: { name, id, params }.
export function pathOf(store, { name, id, params = {} }) {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value)).toString()
    return `/b/${store.slug}${name === 'home' ? '' : name === 'product' ? `/products/${id}` : `/${name}`}${query ? `?${query}` : ''}`
}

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

export const Face = ({ user, className = 'size-10' }) => user.image
    ? <Image src={thumbUrl(user.image)} alt="" width={64} height={64} className={`shrink-0 rounded-full object-cover ${className}`} />
    : <span className={`${display.className} inline-flex shrink-0 items-center justify-center rounded-full bg-white font-semibold text-play-ink ${className}`}>{user.name.slice(0, 1).toUpperCase()}</span>

export const Stars = ({ value = 5, size = 14, on = 'fill-amber-400', off = 'fill-play-ink/15' }) => (
    <span className="flex gap-1" role="img" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} size={size} className={`text-transparent ${star <= Math.round(value) ? on : off}`} />)}
    </span>
)

export const averageOf = ({ rating }) => rating.length ? Math.round((rating.reduce((sum, item) => sum + item.rating, 0) / rating.length) * 10) / 10 : 0

export const Price = ({ product, className = 'text-2xl' }) => (
    <p className={`${title} ${className}`}>{formatMoney(product.price, product.currency)} {product.offer && <span className="text-[0.6em] font-medium text-play-ink/40 line-through">{formatMoney(product.basePrice, product.currency)}</span>}</p>
)

export const Card = ({ product, color }) => {
    const { live } = useSite()
    const dispatch = useDispatch()
    const inCart = useSelector((state) => state.cart.cartItems[product.id]) || 0
    const average = averageOf(product)
    const badge = !product.inStock ? 'Sold out' : product.offer ? offerLabel(product.offer, product.currency) : average >= 4.5 ? 'Top rated' : null
    const to = { name: 'product', id: product.id }
    return (
        <div className="rounded-[1.75rem] bg-white p-3">
            <Go to={to} className="group/card block">
                <span className={`relative flex aspect-[1.05] items-center justify-center overflow-hidden rounded-3xl ${color}`}>
                    <Product src={product.images[0]} className={`h-[62%] w-[70%] transition duration-300 group-hover/card:scale-110 ${product.inStock ? '' : 'opacity-50'}`} />
                    {average > 0 && <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-play-ink"><StarIcon size={12} className="fill-amber-400 text-transparent" /> {average.toFixed(1)}</span>}
                    {badge && <span className={`${display.className} absolute bottom-3 left-3 rounded-full bg-play-ink px-3.5 py-1.5 text-xs font-semibold text-white`}>{badge}</span>}
                </span>
                <span className={`${display.className} mt-4 block truncate px-2 text-lg font-semibold text-play-ink`}>{product.name}</span>
                <span className="mt-1 block truncate px-2 text-sm text-play-ink/50">{[product.category, product.sizes.length > 0 && product.sizes.join(', ')].filter(Boolean).join(' • ')}</span>
            </Go>
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3">
                <Price product={product} />
                {/* Colors and sizes are chosen on the product page. */}
                {product.variants.length > 0 || !product.inStock ? <Go to={to} className={smallButton}>{product.inStock ? 'Choose' : 'View'}</Go>
                    : <button type="button" aria-label={`Add ${product.name} to cart`} disabled={inCart >= product.quantity} onClick={() => live && dispatch(addToCart({ key: product.id }))} className={smallButton}>{live && inCart > 0 ? <><CheckIcon size={14} /> {inCart} in cart</> : <><PlusIcon size={14} /> Add</>}</button>}
            </div>
        </div>
    )
}

export const CardGrid = ({ products }) => (
    <div className="mt-10 grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {products.map((product, index) => <Card key={product.id} product={product} color={tiles[index % 4]} />)}
    </div>
)

// The first and last page, and those around the current one. A 0 is a gap.
const pageNumbers = (page, count) => Array.from({ length: count }, (_, index) => index + 1)
    .filter((number) => number === 1 || number === count || Math.abs(number - page) <= 1)
    .flatMap((number, index, all) => index && number - all[index - 1] > 1 ? [0, number] : [number])

// Splits a list into pages. The page number is in the address, as `param`.
export const Paged = ({ items, size, label, param = 'page', params, children }) => {
    const { view, setParams } = useSite()
    const top = useRef(null)
    const query = params || view.params
    const { page, pageCount, items: shown } = paginate(items, parseInt(query[param]) || 1, size)
    const turn = (number) => {
        setParams({ ...query, [param]: number > 1 ? String(number) : '' }, true)
        top.current.scrollIntoView()
    }
    const round = `${display.className} ${press} flex size-9 items-center justify-center rounded-full font-semibold sm:size-11 disabled:opacity-40`
    return (
        <div ref={top} className="scroll-mt-20">
            {children(shown)}
            {pageCount > 1 && (
                <nav aria-label={label} className="mt-10 flex flex-wrap items-center justify-center gap-1 text-play-ink sm:gap-2">
                    <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => turn(page - 1)} className={`${round} bg-white enabled:hover:text-play-violet`}><ArrowLeftIcon size={18} /></button>
                    {pageNumbers(page, pageCount).map((number, index) => number
                        ? <button key={index} type="button" aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined} onClick={() => turn(number)} className={`${round} ${number === page ? 'bg-play-ink text-white' : 'bg-white hover:text-play-violet'}`}>{number}</button>
                        : <span key={index} aria-hidden="true" className="px-1">…</span>)}
                    <button type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => turn(page + 1)} className={`${round} bg-white enabled:hover:text-play-violet`}><ArrowRightIcon size={18} /></button>
                </nav>
            )}
        </div>
    )
}

export const Empty = ({ children }) => <div className="mt-10 rounded-[1.75rem] bg-white px-6 py-20 text-center text-play-ink/60">{children}</div>

export const Review = ({ review, product, color, reply }) => (
    <figure className={`flex flex-col rounded-[2rem] p-7 ${color}`}>
        <figcaption className="flex items-center gap-4">
            <Face user={review.user} className="size-14" />
            <span>
                <span className={`${display.className} block text-lg font-semibold text-play-ink`}>{review.user.name}</span>
                <span className="block text-sm text-play-ink/60">{new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</span>
            </span>
        </figcaption>
        {review.review.trim() && <blockquote className={`mb-6 mt-5 break-words text-lg font-medium leading-relaxed text-play-ink ${reply ? '' : 'line-clamp-6'}`}>“{review.review}”</blockquote>}
        {reply && review.reply && <p className="mb-6 break-words rounded-2xl bg-white/60 p-4 text-sm text-play-ink/80"><span className="font-semibold text-play-ink">Reply from the store:</span> {review.reply}</p>}
        <div className="mt-auto flex items-center justify-between gap-3">
            <Stars value={review.rating} on="fill-white" />
            {product && <Go to={{ name: 'product', id: product.id }} className={`${display.className} max-w-[60%] truncate rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-play-ink`}>{product.name}</Go>}
        </div>
    </figure>
)

// [{ review, product }], the best first.
export const storeReviews = (store) => store.products
    .flatMap((product) => product.rating.map((review) => ({ review, product })))
    .sort((a, b) => b.review.rating - a.review.rating || new Date(b.review.createdAt) - new Date(a.review.createdAt))
