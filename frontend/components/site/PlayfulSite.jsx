'use client'
import { createContext, useContext, useEffect, useState } from "react"
import { Fredoka, Plus_Jakarta_Sans } from "next/font/google"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, CheckIcon, HeartIcon, ImagePlusIcon, PlusIcon, SearchIcon, ShoppingBagIcon, StarIcon, XIcon } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { api } from "@/lib/api"
import { addToCart } from "@/lib/features/cart/cartSlice"
import { imageUrl, thumbUrl } from "@/lib/images"
import { formatMoney, offerLabel } from "@/lib/money"
import { storeCategories, storeValue, topProducts } from "@/lib/site"
import { EditContext, Text, useSelect } from "./parts"

// The Playful theme: pastel blocks, round shapes and stickers. Every field that is empty shows
// what the store has (storeValue in lib/site.js). What neither has is left out, except in the
// editor. Ratings, reviews and counts always come from the store.

// Not preloaded: most store pages do not use them.
const display = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], preload: false })
const body = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false })

const Site = createContext(null)
const useSite = () => useContext(Site)

const wrap = "mx-auto w-full max-w-[1384px] px-4 sm:px-8"
const title = `${display.className} font-bold tracking-tight text-play-ink`
const h2 = `${title} text-4xl leading-none sm:text-5xl lg:text-6xl`
const pastel = ['bg-play-peach', 'bg-play-yellow', 'bg-play-mint', 'bg-play-lilac', 'bg-play-pink', 'bg-play-mist']
const tiles = ['bg-play-peach', 'bg-play-mint', 'bg-play-pink', 'bg-play-mist']
const press = "transition active:scale-95"
const darkButton = `${display.className} ${press} inline-flex items-center gap-4 rounded-full bg-play-ink py-1.5 pl-6 pr-1.5 text-base font-semibold text-white hover:bg-play-ink/90`

// *stars* color a part of a heading.
const colored = (className) => (value) => value.split(/\*([^*]+)\*/).map((part, index) => index % 2 ? <span key={index} className={className}>{part}</span> : part)
const violet = colored('text-play-violet')

const Arrow = () => <span className="flex size-11 items-center justify-center rounded-full bg-play-yellow text-play-ink"><ArrowRightIcon size={18} /></span>

// The value of a field, or what the store has for it.
const useField = (section, key) => section.props[key] || storeValue(useSite().store, section.type, key)

// A text that can fall back on the store.
const Field = ({ section, name, ...props }) => {
    const { store } = useSite()
    return <Text section={section} name={name} fallback={storeValue(store, section.type, name)} {...props} />
}

const Pill = ({ section, className }) => <Field section={section} name="label" placeholder="Label" className={`${display.className} inline-block rounded-full border-[1.5px] border-play-ink px-4 py-1.5 text-sm font-semibold text-play-ink ${className}`} />

const Sticker = ({ section, name, className }) => (
    <Field section={section} name={name} placeholder="Sticker" className={`${display.className} absolute z-10 flex items-center justify-center rounded-full border-[1.5px] border-play-ink p-3 text-center font-bold uppercase leading-tight text-play-ink [overflow-wrap:anywhere] ${className}`} />
)

// An image someone chose fills the shape. A product picture stands inside it.
const Art = ({ section, name, src, size = 800, className = '', priority }) => {
    const select = useSelect(section, name)
    const chosen = section.props[name]
    const shown = imageUrl(chosen || src)
    if (!shown) return select && <button type="button" onClick={select} className={`flex h-full w-full items-center justify-center gap-2 text-sm text-play-ink/60 ${className}`}><ImagePlusIcon size={18} /> Add an image</button>
    return <Image src={shown} alt="" width={size} height={size} priority={priority} onClick={select || undefined} className={`h-full w-full ${chosen ? 'object-cover' : 'object-contain p-[16%]'} ${select ? 'cursor-pointer' : ''} ${className}`} />
}

const Product = ({ src, size = 400, className = '' }) => src ? <Image src={thumbUrl(src)} alt="" width={size} height={size} className={`object-contain ${className}`} /> : null

const Face = ({ user, className = 'size-10' }) => user.image
    ? <Image src={thumbUrl(user.image)} alt="" width={64} height={64} className={`shrink-0 rounded-full object-cover ${className}`} />
    : <span className={`${display.className} inline-flex shrink-0 items-center justify-center rounded-full bg-white font-semibold text-play-ink ${className}`}>{user.name.slice(0, 1).toUpperCase()}</span>

const Stars = ({ value = 5, size = 14, on = 'fill-amber-400', off = 'fill-play-ink/15' }) => (
    <span className="flex gap-1" role="img" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} size={size} className={`text-transparent ${star <= Math.round(value) ? on : off}`} />)}
    </span>
)

const Note = ({ children }) => useContext(EditContext) && <p className={`${wrap} py-6 text-sm italic text-play-ink/50`}>{children}</p>

const Bar = ({ section }) => {
    const edit = useContext(EditContext)
    const [text, text2] = [useField(section, 'text'), useField(section, 'text2')]
    if (!text && !text2 && !edit) return null
    return (
        <div className="flex flex-wrap justify-center gap-x-3 bg-play-violet px-4 py-3 text-center text-sm font-medium text-white">
            <Field section={section} name="text" placeholder="Announcement" />
            {((text && text2) || edit) && <span aria-hidden="true">•</span>}
            <Field section={section} name="text2" placeholder="Second announcement" />
        </div>
    )
}

const Nav = () => {
    const { store, page, live, filter, show, target } = useSite()
    const cartCount = useSelector((state) => state.cart.total)
    const [searching, setSearching] = useState(false)
    const Name = page.sections.some(({ type }) => type === 'play-hero') ? 'span' : 'h1'
    const reviews = store.rating.count > 0 && target('play-reviews')
    const round = `${press} flex size-11 shrink-0 items-center justify-center rounded-full bg-play-cream text-play-ink hover:bg-play-yellow`
    return (
        <div className={`${wrap} sticky top-0 z-30 py-4`}>
            <div className="flex items-center justify-between gap-3 rounded-full bg-white py-2 pl-3 pr-2 shadow-lg shadow-play-ink/5 sm:pl-6">
                <a href="#top" className="flex min-w-0 items-center gap-3">
                    <Face user={{ image: store.logo, name: store.name }} className="size-10 bg-play-yellow" />
                    <Name className={`${title} truncate text-xl sm:text-2xl`}>{store.name}</Name>
                </a>
                {searching ? (
                    <input autoFocus type="search" aria-label="Search this store" placeholder="Search this store" value={filter.query} onChange={(e) => show({ query: e.target.value })} className="min-w-0 flex-1 rounded-full bg-play-cream px-5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-play-violet lg:max-w-xl" />
                ) : (
                    <nav className={`${display.className} hidden gap-8 font-medium text-play-ink lg:flex`}>
                        {storeCategories(store).slice(0, 5).map(({ name }) => <a key={name} href={target('play-products')} onClick={() => show({ category: name })} className="hover:text-play-violet">{name}</a>)}
                        {reviews && <a href={reviews} className="hover:text-play-violet">Reviews</a>}
                    </nav>
                )}
                <div className="flex shrink-0 items-center gap-2">
                    {target('play-products') && (
                        <>
                            <button type="button" aria-label={searching ? 'Close search' : 'Search'} onClick={() => { setSearching(!searching); if (searching) show({}) }} className={round}>{searching ? <XIcon size={18} /> : <SearchIcon size={18} />}</button>
                            <a href={target('play-products')} aria-label="My favorites" onClick={() => show({ liked: true })} className={`${round} max-sm:hidden`}><HeartIcon size={18} /></a>
                        </>
                    )}
                    <Link href="/cart" className={`${display.className} ${press} flex items-center gap-2.5 rounded-full bg-play-ink py-1.5 pl-4 pr-1.5 font-medium text-white`}>
                        <ShoppingBagIcon size={16} /> <span className="max-sm:sr-only">Cart</span>
                        <span className="flex size-8 items-center justify-center rounded-full bg-play-yellow text-sm font-semibold text-play-ink">{live ? cartCount : 0}</span>
                    </Link>
                </div>
            </div>
        </div>
    )
}

const Hero = ({ section }) => {
    const { store, target } = useSite()
    const edit = useContext(EditContext)
    const selectButton = useSelect(section, 'button')
    const selectButton2 = useSelect(section, 'button2')
    const { button, button2 } = section.props
    const [first, second] = [useField(section, 'image'), useField(section, 'image2')]
    const proof = useField(section, 'proof')
    const product = topProducts(store.products)[0]
    const people = [...new Map(store.products.flatMap(({ rating }) => rating).map(({ user }) => [user.name, user])).values()].slice(0, 4)
    return (
        <div className={`${wrap} pb-14`}>
            <div className="relative grid overflow-hidden rounded-[2.5rem] bg-play-yellow lg:min-h-[43rem] lg:grid-cols-[1.05fr_1fr]">
                <div className="relative z-10 flex flex-col items-start p-7 sm:p-14">
                    {store.rating.count > 0 && <p className="mb-7 flex items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-medium text-play-ink"><Stars value={store.rating.average} /> {store.rating.average} from {store.rating.count} {store.rating.count === 1 ? 'review' : 'reviews'}</p>}
                    <Field as="h1" section={section} name="heading" fallback={store.name} render={violet} className={`${title} text-5xl leading-[1.02] sm:text-7xl xl:text-[5.25rem]`} />
                    <Field section={section} name="text" placeholder="Text" className="mt-6 line-clamp-4 max-w-lg whitespace-pre-line text-lg leading-relaxed text-play-ink/75" />
                    <div className="mt-8 flex flex-wrap gap-3">
                        {(button || edit) && target('play-products') && <a href={target('play-products')} onClick={selectButton || undefined} className={darkButton}>{button || 'Button'} <Arrow /></a>}
                        {(button2 || edit) && target('play-categories') && <a href={target('play-categories')} onClick={selectButton2 || undefined} className={`${display.className} ${press} inline-flex min-h-14 items-center rounded-full border-[1.5px] border-play-ink bg-white px-7 font-semibold text-play-ink hover:bg-play-cream`}>{button2 || 'Second button'}</a>}
                    </div>
                    {(proof || edit) && (
                        <div className="mt-auto flex items-center gap-4 pt-12">
                            {people.length > 0 && <div className="flex -space-x-3">{people.map((user) => <Face key={user.name} user={user} className="size-12 border-2 border-play-yellow" />)}</div>}
                            <div>
                                <Field section={section} name="proof" placeholder="Trust line" className={`${display.className} text-lg font-semibold text-play-ink`} />
                                <Field section={section} name="proofText" placeholder="Below the trust line" className="text-sm text-play-ink/60" />
                            </div>
                        </div>
                    )}
                </div>
                <div className="relative mx-auto aspect-square w-full max-w-[40rem] self-center max-lg:mb-10 max-lg:w-[88%]">
                    <div className="absolute inset-0 rounded-full border-2 border-dashed border-play-ink/10" />
                    <div className="absolute inset-[7%] overflow-hidden rounded-full bg-play-lilac"><Art section={section} name="image" src={first || store.logo} size={1000} priority /></div>
                    {(second || edit) && <div className="absolute bottom-[4%] left-[-2%] size-[33%] overflow-hidden rounded-full border-[1.5px] border-play-ink bg-play-mint"><Art section={section} name="image2" src={second} /></div>}
                    <Sticker section={section} name="sticker2" className="left-[2%] top-[6%] size-24 rotate-6 bg-play-mint text-xs sm:size-28 sm:text-sm" />
                    <Sticker section={section} name="sticker" className="right-[3%] top-[1%] size-28 -rotate-6 bg-play-pink text-xs sm:size-32 sm:text-base" />
                    {product && (
                        <Link href={`/product/${product.id}`} className={`${press} absolute bottom-[8%] right-[3%] z-10 flex max-w-[62%] rotate-3 items-center gap-3 rounded-3xl bg-white p-3 shadow-xl shadow-play-ink/10 hover:rotate-0`}>
                            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-play-peach sm:size-16"><Product src={product.images[0]} className="size-11 sm:size-13" /></span>
                            <span className="min-w-0">
                                <span className={`${display.className} block truncate font-semibold text-play-ink`}>{product.name}</span>
                                <span className="block truncate text-sm text-play-ink/60">{product.category} • {formatMoney(product.price, product.currency)}</span>
                            </span>
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-play-ink text-white max-sm:hidden"><ArrowRightIcon size={16} /></span>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    )
}

const Categories = () => {
    const { store, filter, show, target } = useSite()
    const categories = storeCategories(store).slice(0, 6)
    if (!categories.length) return <Note>Your categories show here once you have products.</Note>
    return (
        <div className={`${wrap} grid grid-cols-3 gap-x-4 gap-y-8 pb-24 sm:flex sm:flex-wrap sm:justify-around`}>
            {categories.map(({ name, count, image }, index) => (
                <a key={name} href={target('play-products')} onClick={() => show({ category: name })} className="group/circle text-center">
                    <span className={`mx-auto flex aspect-square w-full max-w-44 items-center justify-center rounded-full border-[1.5px] transition group-hover/circle:border-play-ink sm:w-44 ${filter.category === name ? 'border-play-ink' : 'border-transparent'} ${pastel[index]}`}>
                        <Product src={image} className="size-[58%] transition duration-300 group-hover/circle:scale-110" />
                    </span>
                    <span className={`${display.className} mt-4 block text-lg font-semibold text-play-ink`}>{name}</span>
                    <span className="mt-1 block text-sm text-play-ink/50">{count} {count === 1 ? 'item' : 'items'}</span>
                </a>
            ))}
        </div>
    )
}

const Card = ({ product, color }) => {
    const { live, liked, toggleLiked } = useSite()
    const dispatch = useDispatch()
    const inCart = useSelector((state) => state.cart.cartItems[product.id]) || 0
    const { rating, offer, currency } = product
    const average = rating.length && Math.round((rating.reduce((sum, item) => sum + item.rating, 0) / rating.length) * 10) / 10
    const badge = !product.inStock ? 'Sold out' : offer ? offerLabel(offer, currency) : average >= 4.5 ? 'Top rated' : null
    const isLiked = liked.includes(product.id)
    const small = `${display.className} ${press} inline-flex shrink-0 items-center gap-2 rounded-full bg-play-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-play-violet`
    return (
        <div className="relative rounded-[1.75rem] bg-white p-3">
            <Link href={`/product/${product.id}`} className="group/card block">
                <span className={`relative flex aspect-[1.05] items-center justify-center overflow-hidden rounded-3xl ${color}`}>
                    <Product src={product.images[0]} className={`h-[62%] w-[70%] transition duration-300 group-hover/card:scale-110 ${product.inStock ? '' : 'opacity-50'}`} />
                    {average > 0 && <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-play-ink"><StarIcon size={12} className="fill-amber-400 text-transparent" /> {average.toFixed(1)}</span>}
                    {badge && <span className={`${display.className} absolute bottom-3 left-3 rounded-full bg-play-ink px-3.5 py-1.5 text-xs font-semibold text-white`}>{badge}</span>}
                </span>
                <span className={`${display.className} mt-4 block truncate px-2 text-lg font-semibold text-play-ink`}>{product.name}</span>
                <span className="mt-1 block truncate px-2 text-sm text-play-ink/50">{[product.category, product.sizes.length > 0 && product.sizes.join(', ')].filter(Boolean).join(' • ')}</span>
            </Link>
            <button type="button" aria-label={`${isLiked ? 'Remove from' : 'Add to'} favorites: ${product.name}`} aria-pressed={isLiked} onClick={() => toggleLiked(product.id)} className={`${press} absolute right-6 top-6 flex size-9 items-center justify-center rounded-full bg-white text-play-ink`}><HeartIcon size={16} className={isLiked ? 'fill-play-violet text-play-violet' : ''} /></button>
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3">
                <p className={`${title} text-2xl`}>{formatMoney(product.price, currency)} {offer && <span className="text-sm font-medium text-play-ink/40 line-through">{formatMoney(product.basePrice, currency)}</span>}</p>
                {/* Colors and sizes are chosen on the product page. */}
                {product.variants.length > 0 || !product.inStock ? <Link href={`/product/${product.id}`} className={small}>{product.inStock ? 'Choose' : 'View'}</Link>
                    : <button type="button" aria-label={`Add ${product.name} to cart`} disabled={inCart >= product.quantity} onClick={() => live && dispatch(addToCart({ key: product.id }))} className={`${small} disabled:opacity-50`}>{live && inCart > 0 ? <><CheckIcon size={14} /> {inCart} in cart</> : <><PlusIcon size={14} /> Add</>}</button>}
            </div>
        </div>
    )
}

const Products = ({ section }) => {
    const { store, filter, show, liked } = useSite()
    const query = filter.query.trim().toLowerCase()
    const filtered = Boolean(filter.category || query || filter.liked)
    const matches = topProducts(store.products).filter((product) =>
        (!filter.category || product.category === filter.category) &&
        (!filter.liked || liked.includes(product.id)) &&
        (!query || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query)))
    const shown = filtered || filter.all ? matches : matches.slice(0, 4)
    // The one that is chosen is always among the tabs.
    const names = storeCategories(store).map(({ name }) => name)
    const tabs = [...new Set([...names.slice(0, 3), ...(filter.category ? [filter.category] : [])])]
    const tab = `${display.className} ${press} rounded-full px-5 py-2.5 text-sm font-semibold`
    return (
        <div className={`${wrap} pb-20`}>
            <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                    <Pill section={section} className="mb-4 bg-play-lilac" />
                    <Field as="h2" section={section} name="heading" placeholder="Heading" render={violet} className={h2} />
                </div>
                {tabs.length > 1 && (
                    <div className="flex flex-wrap rounded-3xl bg-white p-1.5">
                        {[null, ...tabs].map((name) => {
                            const on = name ? filter.category === name : !filtered
                            return <button key={name} type="button" aria-pressed={on} onClick={() => show(name ? { category: name } : {})} className={`${tab} ${on ? 'bg-play-ink text-white' : 'text-play-ink hover:text-play-violet'}`}>{name ?? 'All'}</button>
                        })}
                    </div>
                )}
            </div>
            {shown.length ? (
                <div className="mt-10 grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
                    {shown.map((product, index) => <Card key={product.id} product={product} color={tiles[index % 4]} />)}
                </div>
            ) : (
                <p className="mt-10 rounded-[1.75rem] bg-white px-6 py-20 text-center text-play-ink/60">
                    {!store.products.length ? 'This store has no products yet' : filter.liked ? 'You have no favorites yet. Tap a heart to keep a product here.' : 'No products match'}
                </p>
            )}
            {!filtered && !filter.all && matches.length > 4 && (
                <div className="mt-10 text-center">
                    <button type="button" onClick={() => show({ all: true })} className={darkButton}>See all {matches.length} products <Arrow /></button>
                </div>
            )}
        </div>
    )
}

const Promo = ({ section }) => {
    const { store, target } = useSite()
    const edit = useContext(EditContext)
    const selectButton = useSelect(section, 'button')
    const heading = useField(section, 'heading')
    const products = topProducts(store.products).filter(({ images }) => images[0])
    // The offer it shows by itself may be about one product.
    const about = !section.props.heading && store.offers[0]?.productId
    if (!heading && !edit) return null
    const spots = ['left-[17%] top-[14%] w-[33%] -rotate-6', 'right-[14%] top-[18%] w-[31%] rotate-6', 'left-[14%] bottom-[15%] w-[35%] rotate-3', 'right-[15%] bottom-[16%] w-[30%] -rotate-6']
    return (
        <div className={`${wrap} pb-20`}>
            <div className="relative grid overflow-hidden rounded-[2.5rem] bg-play-lilac lg:min-h-[28rem] lg:grid-cols-[1.15fr_1fr]">
                <div className="relative z-10 flex flex-col items-start justify-center p-7 sm:p-14">
                    <Pill section={section} className="mb-5 bg-play-yellow" />
                    <Field as="h2" section={section} name="heading" placeholder="What do you want to promote?" render={colored('text-white')} className={h2} />
                    <Field section={section} name="text" placeholder="Text" className="mt-5 max-w-md whitespace-pre-line text-lg text-play-ink/75" />
                    {(section.props.button || edit) && (
                        <Link href={about ? `/product/${about}` : target('play-products') || '#top'} onClick={selectButton || undefined} className={`${display.className} ${press} mt-9 inline-flex min-h-14 items-center gap-4 rounded-full bg-white py-1.5 pl-6 pr-3 font-semibold text-play-ink hover:bg-play-cream`}>
                            {section.props.button || 'Button'} <PlusIcon size={16} />
                            <span className="flex -space-x-2">{products.slice(0, 2).map((product, index) => <span key={product.id} className={`flex size-11 items-center justify-center rounded-full border-2 border-white ${['bg-play-mint', 'bg-play-peach'][index]}`}><Product src={product.images[0]} className="size-7" /></span>)}</span>
                        </Link>
                    )}
                </div>
                <div className="relative min-h-80">
                    <div className="absolute left-1/2 top-1/2 aspect-square w-[34rem] max-w-[105%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-play-mist lg:max-w-none">
                        {section.props.image ? <Art section={section} name="image" />
                            : products.slice(0, 4).map((product, index) => <Product key={product.id} src={product.images[0]} className={`absolute aspect-square rounded-2xl ${spots[index]}`} />)}
                    </div>
                    <Sticker section={section} name="sticker" className="right-[4%] top-[5%] size-28 rotate-6 bg-play-pink text-sm" />
                    <Sticker section={section} name="sticker2" className="bottom-[6%] left-[2%] size-28 rotate-6 bg-play-yellow text-base" />
                </div>
            </div>
        </div>
    )
}

const Collections = ({ section }) => {
    const { store, show, target } = useSite()
    const edit = useContext(EditContext)
    const categories = storeCategories(store)
    const shown = [1, 2].flatMap((number) => {
        const name = section.props[`category${number}`] || categories[number - 1]?.name
        const category = categories.find((item) => item.name === name)
        return category ? [{ number, ...category }] : []
    })
    if (!shown.length) return <Note>Your largest categories show here once you have products.</Note>
    return (
        <div className={`${wrap} grid gap-4 pb-20 ${shown.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {shown.map(({ number, name, count, image }) => (
                <div key={number} className={`relative min-h-[26rem] overflow-hidden rounded-[2.5rem] ${number === 1 ? 'bg-play-peach' : 'bg-play-mint'}`}>
                    <div className="absolute -right-[8%] top-[14%] aspect-square h-[92%] overflow-hidden rounded-full bg-white/40 max-sm:top-[45%] max-sm:h-[65%]"><Art section={section} name={`image${number}`} src={image} /></div>
                    <div className="relative flex min-h-[26rem] max-w-[62%] flex-col items-start p-7 sm:max-w-[52%] sm:p-11">
                        <p className={`${display.className} rounded-full bg-white px-4 py-2 text-sm font-semibold text-play-ink`}>{count} {count === 1 ? 'product' : 'products'}</p>
                        <Field as="h2" section={section} name={`heading${number}`} fallback={name} render={violet} className={`${title} mt-9 text-4xl leading-none sm:text-5xl xl:text-6xl`} />
                        <Field section={section} name={`text${number}`} placeholder="Text" className="mt-5 leading-relaxed text-play-ink/75" />
                        <a href={target('play-products')} onClick={() => !edit && show({ category: name })} className={`${darkButton} mt-auto`}>Shop now <Arrow /></a>
                    </div>
                </div>
            ))}
        </div>
    )
}

const Perks = ({ section }) => {
    const edit = useContext(EditContext)
    const perks = [1, 2, 3, 4].filter((number) => section.props[`title${number}`] || edit)
    if (!perks.length) return null
    return (
        <div className={`${wrap} grid gap-4 pb-24 sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none`}>
            {perks.map((number) => (
                <div key={number} className="rounded-[2rem] bg-white p-7">
                    <Field section={section} name={`badge${number}`} placeholder="Badge" className={`${title} inline-block rounded-2xl border-[1.5px] border-play-ink px-5 py-3 text-3xl leading-none ${number % 2 ? 'rotate-3' : '-rotate-3'} ${['bg-play-peach', 'bg-play-mint', 'bg-play-yellow', 'bg-play-pink'][number - 1]}`} />
                    <Field section={section} name={`title${number}`} placeholder={`Promise ${number}`} className={`${display.className} mt-6 text-xl font-semibold text-play-ink`} />
                    <Field section={section} name={`text${number}`} placeholder="Text" className="mt-2 leading-relaxed text-play-ink/60" />
                </div>
            ))}
        </div>
    )
}

const Reviews = ({ section }) => {
    const { store } = useSite()
    const reviews = store.products.flatMap((product) => product.rating.map((review) => ({ ...review, product })))
        .filter(({ review }) => review.trim())
        .sort((a, b) => b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3)
    if (!reviews.length) return <Note>Reviews show here once customers write them.</Note>
    return (
        <div className="bg-white py-20">
            <div className={wrap}>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <Pill section={section} className="mb-4 bg-play-mint" />
                        <Field as="h2" section={section} name="heading" placeholder="Heading" render={violet} className={h2} />
                    </div>
                    <div className="flex items-center gap-4">
                        <p className={`${title} text-6xl`}>{store.rating.average.toFixed(1)}</p>
                        <div className="space-y-1.5"><Stars value={store.rating.average} size={18} /><p className="text-sm text-play-ink/60">from {store.rating.count} {store.rating.count === 1 ? 'review' : 'reviews'}</p></div>
                    </div>
                </div>
                <div className={`mt-10 grid gap-4 ${reviews.length > 1 ? 'md:grid-cols-2' : ''} ${reviews.length > 2 ? 'lg:grid-cols-3' : ''}`}>
                    {reviews.map(({ id, rating, review, user, createdAt, product }, index) => (
                        <figure key={id} className={`flex flex-col rounded-[2rem] p-7 ${['bg-play-yellow', 'bg-play-lilac', 'bg-play-peach'][index]}`}>
                            <figcaption className="flex items-center gap-4">
                                <Face user={user} className="size-14" />
                                <span>
                                    <span className={`${display.className} block text-lg font-semibold text-play-ink`}>{user.name}</span>
                                    <span className="block text-sm text-play-ink/60">{new Date(createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</span>
                                </span>
                            </figcaption>
                            <blockquote className="mb-6 mt-5 line-clamp-6 text-lg font-medium leading-relaxed text-play-ink">“{review}”</blockquote>
                            <div className="mt-auto flex items-center justify-between gap-3">
                                <Stars value={rating} on="fill-white" />
                                <Link href={`/product/${product.id}`} className={`${display.className} max-w-[60%] truncate rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-play-ink`}>{product.name}</Link>
                            </div>
                        </figure>
                    ))}
                </div>
            </div>
        </div>
    )
}

const SignUp = ({ section }) => {
    const { store, live } = useSite()
    const select = useSelect(section, 'button')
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
    return (
        <>
            <form onSubmit={submit} className="mt-7 flex max-w-xl flex-wrap gap-3">
                <input type="email" name="email" required maxLength={200} aria-label="Email address" placeholder="Your email address" className="min-h-14 min-w-0 flex-1 basis-56 rounded-full border border-white/20 bg-white/10 px-6 text-white outline-none placeholder:text-white/40 focus:border-play-yellow" />
                <button disabled={state.sending} onClick={select || undefined} className={`${display.className} ${press} flex items-center gap-4 rounded-full bg-play-yellow py-1.5 pl-6 pr-1.5 font-semibold text-play-ink disabled:opacity-60`}>{section.props.button || 'Sign up'} <span className="flex size-11 items-center justify-center rounded-full bg-play-ink text-white"><ArrowRightIcon size={18} /></span></button>
            </form>
            <p role="status" className="mt-3 text-sm text-play-yellow">{state.done ? 'Thanks, you are on the list.' : state.error}</p>
        </>
    )
}

const Column = ({ name, children }) => (
    <div>
        <p className={`${display.className} mb-4 font-semibold text-play-yellow`}>{name}</p>
        <ul className="space-y-3 text-white/80 [&_a:hover]:text-white">{children}</ul>
    </div>
)

const Footer = ({ section }) => {
    const { store, show, target } = useSite()
    const edit = useContext(EditContext)
    const image = useField(section, 'image')
    const reviews = store.rating.count > 0 && target('play-reviews')
    return (
        <div className="overflow-hidden bg-play-ink pt-20 text-white">
            <div className={`${wrap} grid gap-14 lg:grid-cols-[1.2fr_1fr]`}>
                <div>
                    <Field as="h2" section={section} name="heading" placeholder="Heading" render={colored('text-play-yellow')} className={`${display.className} text-5xl font-bold leading-none tracking-tight sm:text-6xl`} />
                    <Field section={section} name="text" placeholder="Text" className="mt-5 max-w-md text-white/70" />
                    <SignUp section={section} />
                </div>
                <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-[1fr_1.6fr_1fr]">
                    <Column name="Shop">
                        {storeCategories(store).slice(0, 5).map(({ name }) => <li key={name}><a href={target('play-products')} onClick={() => !edit && show({ category: name })}>{name}</a></li>)}
                        <li><Link href="/cart">Cart</Link></li>
                    </Column>
                    <Column name="Contact">
                        <li><a href={`mailto:${store.email}`} className="[overflow-wrap:anywhere]">{store.email}</a></li>
                        <li><a href={`tel:${store.contact}`}>{store.contact}</a></li>
                        <li>{store.address}</li>
                    </Column>
                    <Column name="Store">
                        <li><a href="#top">Home</a></li>
                        {reviews && <li><a href={reviews}>Reviews</a></li>}
                        <li><Link href="/orders">My orders</Link></li>
                    </Column>
                </div>
            </div>
            <div className={`${wrap} mt-14 flex items-end justify-between gap-8`}>
                {/* As large as the name allows, cut off at the bottom. */}
                <p aria-hidden="true" className={`${display.className} -mb-[0.12em] min-w-0 whitespace-nowrap font-bold leading-[1.05] tracking-tighter text-play-yellow text-[length:min(22rem,calc(var(--size)*1.35))] sm:text-[length:min(22rem,var(--size))]`} style={{ '--size': `${Math.round(1260 / Math.max(5, store.name.length)) / 10}vw` }}>{store.name}</p>
                {(image || edit) && <div className="mb-8 aspect-square w-[18%] max-w-60 shrink-0 overflow-hidden rounded-full bg-white/10 max-sm:hidden"><Art section={section} name="image" src={image} className="object-cover! p-0!" /></div>}
            </div>
        </div>
    )
}

const blocks = {
    'play-bar': Bar, 'play-nav': Nav, 'play-hero': Hero, 'play-categories': Categories, 'play-products': Products, 'play-promo': Promo,
    'play-collections': Collections, 'play-perks': Perks, 'play-reviews': Reviews, 'play-footer': Footer,
}
const everything = { category: null, query: '', liked: false, all: false }
const networks = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' }

export default function PlayfulSite({ store, page, live, isOwner }) {

    const edit = useContext(EditContext)
    const cartCount = useSelector((state) => state.cart.total)
    const [filter, setFilter] = useState(everything)
    // Favorites are kept in this browser.
    const [liked, setLiked] = useState([])
    const key = `favorites:${store.id}`

    useEffect(() => {
        if (!live) return
        try { setLiked(JSON.parse(localStorage.getItem(key)) || []) } catch { /* Starts empty. */ }
    }, [live, key])

    const toggleLiked = (id) => {
        const next = liked.includes(id) ? liked.filter((item) => item !== id) : [...liked, id]
        setLiked(next)
        if (live) localStorage.setItem(key, JSON.stringify(next))
    }

    const find = (type) => page.sections.find((section) => section.type === type)
    const target = (type) => find(type) && `#${find(type).id}`
    const socials = Object.entries(networks).filter(([name]) => find('play-footer')?.props[name])

    const site = { store, page, live, filter, show: (change) => setFilter({ ...everything, ...change }), liked, toggleLiked, target }

    return (
        <Site.Provider value={site}>
            <div data-store-site id="top" className={`${body.className} flex min-h-screen flex-col bg-play-cream`}>
                <div className="flex-1">
                    {page.sections.map((section) => {
                        const Block = blocks[section.type]
                        if (!Block) return null
                        return (
                            <section key={section.id} id={section.id} onClick={edit ? () => edit.onSelect(section.id) : undefined} className={`${section.type === 'play-nav' ? 'contents' : 'scroll-mt-28'} ${edit?.selected === section.id ? 'outline-2 -outline-offset-2 outline-green-500' : ''}`}>
                                <Block section={section} />
                            </section>
                        )
                    })}
                </div>
                {/* Not a section, so no template can leave the platform's name or the cart out. */}
                <div className="bg-play-ink text-sm text-white/60">
                    <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/10 py-7`}>
                        <p className="flex flex-wrap gap-x-3 gap-y-1">
                            <span>© {new Date().getFullYear()} {store.name}</span>
                            <Link href="/" className="hover:text-white">Powered by <span className="font-semibold text-white"><span className="text-green-400">yeti</span>wize<span className="text-green-400">.</span></span></Link>
                            {isOwner && <Link href="/store" className="hover:text-white">Dashboard</Link>}
                            {!find('play-nav') && <Link href="/cart" className="hover:text-white">Cart ({cartCount})</Link>}
                        </p>
                        <p className="flex flex-wrap gap-x-5">{socials.map(([name, label]) => <a key={name} href={find('play-footer').props[name]} target="_blank" rel="noopener noreferrer" className="hover:text-white">{label}</a>)}</p>
                    </div>
                </div>
            </div>
        </Site.Provider>
    )
}
