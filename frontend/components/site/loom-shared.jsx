'use client'
import { Anek_Devanagari } from "next/font/google"
import { CheckIcon, PlusIcon } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { addToCart } from "@/lib/features/cart/cartSlice"
import { formatMoney, offerLabel } from "@/lib/money"
import { Go, Paged as ThemePaged, Product, Stars as ThemeStars, colored, useSite } from "./theme"

// What the home page (LoomSite) and the other pages (LoomPages) of the Loom theme share.

// The letters sit a little high in their line, so buttons have pt-1 to center them.
// One family for everything: wide for titles, normal for text. It has Latin and Devanagari, so a
// store name in Nepali or Hindi looks as intended. Not preloaded: most store pages do not use it.
export const font = Anek_Devanagari({ subsets: ["latin", "latin-ext", "devanagari"], axes: ["wdth"], preload: false })

export const wrap = "mx-auto w-full max-w-[1440px] px-5 sm:px-10"
export const wide = "[font-stretch:125%]"
export const title = `${wide} font-bold tracking-[-0.025em] [overflow-wrap:anywhere]`
export const h2 = `${title} text-3xl leading-[1.08] text-loom-cloth sm:text-4xl lg:text-5xl`
export const press = "transition duration-200 active:translate-y-px"
// The surface of the store's pattern.
export const cloth = "bg-(image:--loom-weave) bg-size-[72px]"
// A running stitch just inside the edge.
export const stitch = "relative before:pointer-events-none before:absolute before:inset-1 before:border before:border-dashed before:border-current before:opacity-45"
const button = `${stitch} ${press} ${wide} inline-flex min-h-13 items-center justify-center gap-3 px-7 pt-1 text-center font-semibold`
export const mainButton = `${button} bg-loom-accent text-white hover:brightness-90`
export const clothButton = `${button} bg-loom-cloth text-white hover:bg-loom-accent`
export const textLink = "font-semibold text-loom-cloth underline decoration-loom-accent decoration-2 underline-offset-6 hover:text-loom-accent"
export const control = "h-12 w-full border border-loom-cloth/25 bg-white px-4 text-loom-cloth outline-none placeholder:text-loom-cloth/55 focus:border-loom-accent focus:ring-1 focus:ring-loom-accent"

export const accent = colored('text-loom-accent')
export const thread = colored('text-loom-thread')

export const day = (date) => new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })
export const count = (number, one, many = `${one}s`) => `${number} ${number === 1 ? one : many}`

export const Stars = (props) => <ThemeStars on="fill-loom-accent" off="fill-loom-cloth/20" {...props} />

// A white background of a product picture disappears into the tile.
export const Pictured = ({ src, className = '' }) => <Product src={src} className={`mix-blend-multiply ${className}`} />

export const Price = ({ product, className = '' }) => (
    <p className={`font-semibold text-loom-cloth ${className}`}>
        {formatMoney(product.price, product.currency)}
        {product.offer && <span className="ml-2 font-normal text-loom-cloth/60 line-through">{formatMoney(product.basePrice, product.currency)}</span>}
    </p>
)

export const Card = ({ product, large }) => {
    const { live } = useSite()
    const dispatch = useDispatch()
    const inCart = useSelector((state) => state.cart.cartItems[product.id]) || 0
    const to = { name: 'product', id: product.id }
    const badge = !product.inStock ? 'Sold out' : product.offer && offerLabel(product.offer, product.currency)
    const corner = `${press} absolute bottom-0 right-0 flex size-12 items-center justify-center bg-loom-cloth text-white hover:bg-loom-accent disabled:opacity-50`
    return (
        <article className={`flex min-w-0 flex-col ${large ? 'col-span-2 lg:row-span-2' : ''}`}>
            <div className={`relative overflow-hidden bg-loom-pale ${large ? 'aspect-square lg:aspect-auto lg:flex-1' : 'aspect-[4/5]'}`}>
                <Go to={to} aria-hidden="true" tabIndex={-1} className="group/card absolute inset-0 flex items-center justify-center">
                    <Pictured src={product.images[0]} className={`h-[74%] w-[78%] transition duration-500 group-hover/card:scale-105 motion-reduce:transition-none ${product.inStock ? '' : 'opacity-45'}`} />
                </Go>
                {badge && <span className={`${wide} pointer-events-none absolute left-0 top-0 px-3 pb-1 pt-2 text-sm leading-tight font-semibold ${product.inStock ? 'bg-loom-accent text-white' : 'bg-white text-loom-cloth'}`}>{badge}</span>}
                {/* Colors and sizes are chosen on the product page. */}
                {product.inStock && !product.variants.length && (
                    <button type="button" aria-label={live && inCart ? `${product.name}: ${inCart} in cart, add one more` : `Add ${product.name} to cart`} disabled={inCart >= product.quantity} onClick={() => live && dispatch(addToCart({ key: product.id }))} className={corner}>
                        {live && inCart > 0 ? <span className="flex items-center gap-0.5 text-sm font-semibold"><CheckIcon size={14} />{inCart}</span> : <PlusIcon size={20} />}
                    </button>
                )}
            </div>
            <Go to={to} className={`mt-3 line-clamp-2 leading-snug text-loom-cloth hover:text-loom-accent ${large ? `${title} text-2xl` : 'text-base sm:text-lg'}`}>{product.name}</Go>
            <Price product={product} className={large ? 'mt-1 text-xl' : 'mt-0.5'} />
        </article>
    )
}

export const gridClass = "grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5"
export const Cards = ({ products, className = 'lg:grid-cols-4' }) => <div className={`${gridClass} ${className}`}>{products.map((product) => <Card key={product.id} product={product} />)}</div>

const pages = {
    nav: 'mt-14 flex flex-wrap items-center gap-1 text-loom-cloth',
    button: `${press} flex size-10 items-center justify-center font-semibold sm:size-11 disabled:opacity-35`,
    on: 'bg-loom-cloth text-white',
    off: 'enabled:hover:bg-loom-pale',
}
export const Paged = (props) => <ThemePaged look={pages} {...props} />

export const Empty = ({ children }) => <div className="bg-loom-pale px-6 py-20 text-center text-loom-cloth">{children}</div>

export const Review = ({ review, product, full, large }) => (
    <figure className="flex flex-col text-loom-cloth">
        <Stars value={review.rating} size={large ? 20 : 16} />
        {review.review.trim() && <blockquote className={`mt-4 break-words ${full ? '' : 'line-clamp-6'} ${large ? 'text-2xl font-medium leading-snug sm:text-3xl' : 'text-lg leading-relaxed'}`}>{review.review}</blockquote>}
        <figcaption className="mt-4 text-loom-cloth/75">
            <span className="font-semibold text-loom-cloth">{review.user.name}</span>, {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}
            {product && <span className="block">bought <Go to={{ name: 'product', id: product.id }} className="underline underline-offset-4 hover:text-loom-accent">{product.name}</Go></span>}
        </figcaption>
        {full && review.reply && <p className="mt-4 break-words bg-loom-pale p-4"><span className="font-semibold">The store replied:</span> {review.reply}</p>}
    </figure>
)
