'use client'
import { startTransition, useContext, useOptimistic, useState } from "react"
import Image from "next/image"
import ViewLocation from "@/components/ViewLocation"
import Link from "@/components/Link"
import { useSearchParams } from "next/navigation"
import { ArrowRightIcon, ImagePlusIcon, MenuIcon, PlusIcon, SearchIcon, ShoppingBagIcon, XIcon } from "lucide-react"
import { useSelector } from "react-redux"
import { api } from "@/lib/api"
import { imageUrl } from "@/lib/images"
import { formatMoney } from "@/lib/money"
import { useNavigate } from "@/lib/navigation"
import { pickedProducts, searchProducts, storeCategories, storeValue, topProducts } from "@/lib/site"
import { CartPage, OffersPage, ProductPage, ProductsPage, ReviewsPage } from "./PlayfulPages"
import PlayfulSkeleton from "./PlayfulSkeleton"
import { EditContext, Text, useSelect } from "./parts"
import { Arrow, CardGrid, Empty, Face, Go, Product, Review, Site, Stars, body, colored, darkButton, display, h2, pastel, pathOf, press, storeReviews, tab, tiles, title, useSite, violet, wrap } from "./playful-shared"

// The Playful theme: pastel blocks, round shapes and stickers. This is the home page, with the
// menu and footer around every page; PlayfulPages.jsx has the others. Every field that is empty
// shows what the store has (storeValue in lib/site.js). What neither has is left out, except in
// the editor. Ratings, reviews and counts always come from the store.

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
const Art = ({ section, name, src, cover, size = 800, className = '', priority }) => {
    const select = useSelect(section, name)
    const chosen = section.props[name]
    const shown = imageUrl(chosen || src)
    if (!shown) return select && <button type="button" onClick={select} className={`flex h-full w-full items-center justify-center gap-2 text-sm text-play-ink/60 ${className}`}><ImagePlusIcon size={18} /> Add an image</button>
    return <Image src={shown} alt="" width={size} height={size} priority={priority} onClick={select || undefined} className={`h-full w-full ${chosen || cover ? 'object-cover' : 'object-contain p-[16%]'} ${select ? 'cursor-pointer' : ''} ${className}`} />
}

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

const menu = [['home', 'Home'], ['products', 'Products'], ['offers', 'Offers'], ['reviews', 'Reviews']]

// Shows what matches while typing. Enter opens all results on the products page.
const Search = ({ onClose }) => {
    const { store, go } = useSite()
    const [query, setQuery] = useState('')
    const results = query.trim() ? searchProducts(topProducts(store.products), query) : []
    const all = { name: 'products', params: { q: query.trim() } }

    const submit = (event) => {
        event.preventDefault()
        go(all)
        onClose()
    }

    return (
        <form role="search" onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="relative min-w-0 flex-1 lg:max-w-xl">
            <input autoFocus type="search" aria-label="Search this store" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded-full bg-play-cream px-5 py-2.5 text-sm text-play-ink outline-none focus:ring-2 focus:ring-play-violet" />
            {query.trim() && (
                <div className="absolute left-1/2 top-full mt-5 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-3xl bg-white p-2 shadow-xl shadow-play-ink/15 sm:w-full">
                    {results.slice(0, 5).map((product, index) => (
                        <Go key={product.id} to={{ name: 'product', id: product.id }} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2 hover:bg-play-cream">
                            <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${tiles[index % 4]}`}><Product src={product.images[0]} className="size-9" /></span>
                            <span className="min-w-0 flex-1"><span className={`${display.className} block truncate font-semibold text-play-ink`}>{product.name}</span><span className="block text-xs text-play-ink/50">{product.category}</span></span>
                            <span className={`${display.className} pr-2 font-semibold text-play-ink`}>{formatMoney(product.price, product.currency)}</span>
                        </Go>
                    ))}
                    {results.length ? <button className={`${display.className} w-full rounded-2xl p-3 text-sm font-semibold text-play-violet hover:bg-play-cream`}>See {results.length === 1 ? 'the result' : `all ${results.length} results`}</button>
                        : <p className="p-4 text-center text-sm text-play-ink/60">Nothing found for “{query.trim()}”</p>}
                </div>
            )}
        </form>
    )
}

const Nav = () => {
    const { store, page, live, view } = useSite()
    const cartCount = useSelector((state) => state.cart.total)
    const [open, setOpen] = useState(null)
    const Name = view.name !== 'home' || page.sections.some(({ type }) => type === 'play-hero') ? 'span' : 'h1'
    const round = `${press} flex size-10 shrink-0 items-center justify-center rounded-full bg-play-cream text-play-ink hover:bg-play-yellow sm:size-11`
    const links = menu.map(([name, label]) => <Go key={name} to={{ name }} onClick={() => setOpen(null)} aria-current={view.name === name ? 'page' : undefined} className={view.name === name ? 'text-play-violet' : 'hover:text-play-violet'}>{label}</Go>)
    return (
        <div className={`${wrap} sticky top-0 z-30 py-4`}>
            <div className="relative flex items-center justify-between gap-3 rounded-full bg-white py-2 pl-3 pr-2 shadow-lg shadow-play-ink/5 sm:pl-6">
                <Go to={{ name: 'home' }} className={`flex min-w-0 items-center gap-3 ${open === 'search' ? 'max-sm:hidden' : ''}`}>
                    <Face user={{ image: store.logo, name: store.name }} className="size-10 bg-play-yellow" />
                    <Name className={`${title} truncate text-xl sm:text-2xl`}>{store.name}</Name>
                </Go>
                {open === 'search' ? <Search onClose={() => setOpen(null)} /> : <nav className={`${display.className} hidden gap-9 font-medium text-play-ink lg:flex`}>{links}</nav>}
                <div className="flex shrink-0 items-center gap-2">
                    <button type="button" aria-label={open === 'search' ? 'Close search' : 'Search'} onClick={() => setOpen(open === 'search' ? null : 'search')} className={round}>{open === 'search' ? <XIcon size={18} /> : <SearchIcon size={18} />}</button>
                    <Go to={{ name: 'cart' }} className={`${display.className} ${press} flex items-center gap-2.5 rounded-full bg-play-ink py-1 pl-3 pr-1 font-medium text-white sm:py-1.5 sm:pl-4 sm:pr-1.5`}>
                        <ShoppingBagIcon size={16} /> <span className="max-sm:sr-only">Cart</span>
                        <span className="flex size-8 items-center justify-center rounded-full bg-play-yellow text-sm font-semibold text-play-ink">{live ? cartCount : 0}</span>
                    </Go>
                    <button type="button" aria-label="Menu" aria-expanded={open === 'menu'} onClick={() => setOpen(open === 'menu' ? null : 'menu')} className={`${round} lg:hidden`}>{open === 'menu' ? <XIcon size={18} /> : <MenuIcon size={18} />}</button>
                </div>
                {open === 'menu' && <nav className={`${display.className} absolute inset-x-0 top-full mt-2 flex flex-col gap-1 rounded-3xl bg-white p-3 text-lg font-medium text-play-ink shadow-xl shadow-play-ink/15 lg:hidden [&_a]:rounded-2xl [&_a]:px-4 [&_a]:py-3`}>{links}</nav>}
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
                        {(button || edit) && <Go to={{ name: 'products' }} onClick={selectButton || undefined} className={darkButton}>{button || 'Button'} <Arrow /></Go>}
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
                        <Go to={{ name: 'product', id: product.id }} className={`${press} absolute bottom-[8%] right-[3%] z-10 flex max-w-[62%] rotate-3 items-center gap-3 rounded-3xl bg-white p-3 shadow-xl shadow-play-ink/10 hover:rotate-0`}>
                            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-play-peach sm:size-16"><Product src={product.images[0]} className="size-11 sm:size-13" /></span>
                            <span className="min-w-0">
                                <span className={`${display.className} block truncate font-semibold text-play-ink`}>{product.name}</span>
                                <span className="block truncate text-sm text-play-ink/60">{product.category} • {formatMoney(product.price, product.currency)}</span>
                            </span>
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-play-ink text-white max-sm:hidden"><ArrowRightIcon size={16} /></span>
                        </Go>
                    )}
                </div>
            </div>
        </div>
    )
}

const Categories = () => {
    const { store } = useSite()
    const categories = storeCategories(store).slice(0, 6)
    if (!categories.length) return <Note>Your categories show here once you have products.</Note>
    return (
        <div className={`${wrap} grid grid-cols-3 gap-x-4 gap-y-8 pb-24 sm:flex sm:flex-wrap sm:justify-around`}>
            {categories.map(({ name, count, image, cover }, index) => (
                <Go key={name} to={{ name: 'products', params: { category: name } }} className="group/circle text-center">
                    <span className={`mx-auto flex aspect-square w-full max-w-44 items-center justify-center overflow-hidden rounded-full border-[1.5px] transition group-hover/circle:border-play-ink sm:w-44 border-transparent ${pastel[index]}`}>
                        <Product src={image} className={`transition duration-300 group-hover/circle:scale-110 ${cover ? 'size-full !object-cover' : 'size-[58%]'}`} />
                    </span>
                    <span className={`${display.className} mt-4 block text-lg font-semibold text-play-ink`}>{name}</span>
                    <span className="mt-1 block text-sm text-play-ink/50">{count} {count === 1 ? 'item' : 'items'}</span>
                </Go>
            ))}
        </div>
    )
}

const Favorites = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    const select = useSelect(section, 'products')
    const [category, setCategory] = useState(null)
    // The products the vendor picked. Pages from before that was asked show the best ones.
    const picked = pickedProducts(store, section.props.products)
    const products = picked.length ? picked : topProducts(store.products).slice(0, 4)
    const names = [...new Set(products.map((product) => product.category))]
    const shown = products.filter((product) => !names.includes(category) || product.category === category)
    return (
        <div className={`${wrap} pb-20`}>
            <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                    <Pill section={section} className="mb-4 bg-play-lilac" />
                    <Field as="h2" section={section} name="heading" placeholder="Heading" render={violet} className={h2} />
                </div>
                {names.length > 1 && (
                    <div className="flex flex-wrap rounded-3xl bg-white p-1.5">
                        {[null, ...names.slice(0, 4)].map((name) => <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={`${tab} ${category === name ? 'bg-play-ink text-white' : 'text-play-ink hover:text-play-violet'}`}>{name ?? 'All'}</button>)}
                    </div>
                )}
            </div>
            {edit && !picked.length && store.products.length > 0 && <button type="button" onClick={select} className="mt-6 rounded-full bg-play-yellow px-5 py-2.5 text-sm font-semibold text-play-ink">Pick your favorite products. These are only examples.</button>}
            {shown.length ? <CardGrid products={shown} /> : <Empty>This store has no products yet</Empty>}
            {store.products.length > shown.length && <div className="mt-10 text-center"><Go to={{ name: 'products' }} className={darkButton}>See all {store.products.length} products <Arrow /></Go></div>}
        </div>
    )
}

const Promo = ({ section }) => {
    const { store } = useSite()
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
                        <Go to={about ? { name: 'product', id: about } : { name: store.offers.length ? 'offers' : 'products' }} onClick={selectButton || undefined} className={`${display.className} ${press} mt-9 inline-flex min-h-14 items-center gap-4 rounded-full bg-white py-1.5 pl-6 pr-3 font-semibold text-play-ink hover:bg-play-cream`}>
                            {section.props.button || 'Button'} <PlusIcon size={16} />
                            <span className="flex -space-x-2">{products.slice(0, 2).map((product, index) => <span key={product.id} className={`flex size-11 items-center justify-center rounded-full border-2 border-white ${['bg-play-mint', 'bg-play-peach'][index]}`}><Product src={product.images[0]} className="size-7" /></span>)}</span>
                        </Go>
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
    const { store } = useSite()
    const categories = storeCategories(store)
    const picked = [1, 2].map((number) => section.props[`category${number}`])
    const shown = []
    for (const number of [1, 2]) {
        const name = picked[number - 1] || categories[number - 1]?.name
        // One that was picked but renamed or empty since gives way to the largest not shown yet.
        const category = categories.find((item) => item.name === name)
            || (picked[number - 1] && categories.find((item) => !picked.includes(item.name) && !shown.some((other) => other.name === item.name)))
        if (category) shown.push({ number, ...category })
    }
    if (!shown.length) return <Note>Your largest categories show here once you have products.</Note>
    return (
        <div className={`${wrap} grid gap-4 pb-20 ${shown.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {shown.map(({ number, name, count, image, cover }) => (
                <div key={number} className={`relative min-h-[26rem] overflow-hidden rounded-[2.5rem] ${number === 1 ? 'bg-play-peach' : 'bg-play-mint'}`}>
                    <div className="absolute -right-[8%] top-[14%] aspect-square h-[92%] overflow-hidden rounded-full bg-white/40 max-sm:top-[45%] max-sm:h-[65%]"><Art section={section} name={`image${number}`} src={image} cover={cover} /></div>
                    <div className="relative flex min-h-[26rem] max-w-[62%] flex-col items-start p-7 sm:max-w-[52%] sm:p-11">
                        <p className={`${display.className} rounded-full bg-white px-4 py-2 text-sm font-semibold text-play-ink`}>{count} {count === 1 ? 'product' : 'products'}</p>
                        <Field as="h2" section={section} name={`heading${number}`} fallback={name} render={violet} className={`${title} mt-9 text-4xl leading-none sm:text-5xl xl:text-6xl`} />
                        <Field section={section} name={`text${number}`} placeholder="Text" className="mt-5 leading-relaxed text-play-ink/75" />
                        <Go to={{ name: 'products', params: { category: name } }} className={`${darkButton} mt-auto`}>Shop now <Arrow /></Go>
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
    const reviews = storeReviews(store).filter(({ review }) => review.review.trim()).slice(0, 3)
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
                    {reviews.map(({ review, product }, index) => <Review key={review.id} review={review} product={product} color={['bg-play-yellow', 'bg-play-lilac', 'bg-play-peach'][index]} />)}
                </div>
                {store.rating.count > reviews.length && <div className="mt-10 text-center"><Go to={{ name: 'reviews' }} className={darkButton}>See all reviews <Arrow /></Go></div>}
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
                <input type="email" name="email" required maxLength={200} aria-label="Email address" placeholder="Your email address *" className="min-h-14 min-w-0 flex-1 basis-56 rounded-full border border-white/20 bg-white/10 px-6 text-white outline-none placeholder:text-white/40 focus:border-play-yellow" />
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
    const { store } = useSite()
    const edit = useContext(EditContext)
    const image = useField(section, 'image')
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
                        {storeCategories(store).slice(0, 5).map(({ name }) => <li key={name}><Go to={{ name: 'products', params: { category: name } }}>{name}</Go></li>)}
                    </Column>
                    <Column name="Contact">
                        <li><a href={`mailto:${store.email}`} className="[overflow-wrap:anywhere]">{store.email}</a></li>
                        <li><a href={`tel:${store.contact}`}>{store.contact}</a></li>
                        <li>{store.address}</li>
                        {store.location && <li><ViewLocation store={store} /></li>}
                    </Column>
                    <Column name="Store">
                        {menu.map(([name, label]) => <li key={name}><Go to={{ name }}>{label}</Go></li>)}
                        <li><Go to={{ name: 'cart' }}>Cart</Go></li>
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
    'play-bar': Bar, 'play-nav': Nav, 'play-hero': Hero, 'play-categories': Categories, 'play-products': Favorites, 'play-promo': Promo,
    'play-collections': Collections, 'play-perks': Perks, 'play-reviews': Reviews, 'play-footer': Footer,
}
const pages = { products: ProductsPage, product: ProductPage, offers: OffersPage, reviews: ReviewsPage, cart: CartPage }
const networks = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' }

// `view` is the page to show: { name, id }. Live, every page has its own address and what narrows
// the product list is in the query. A preview keeps both to itself.
export default function PlayfulSite({ store, page, live, view: opened, isOwner }) {

    const edit = useContext(EditContext)
    const cartCount = useSelector((state) => state.cart.total)
    const query = useSearchParams()
    const navigate = useNavigate()
    // The page that is loading. It is null again as soon as that page shows.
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
    const socials = Object.entries(networks).filter(([name]) => find('play-footer')?.props[name])

    const site = { store, page, live, view, go, setParams, target }
    const Page = pages[view.name]
    // Every page has the announcement and the menu above it, and the footer below.
    const around = (types) => page.sections.filter(({ type }) => types.includes(type))
    const draw = (section) => {
        const Block = blocks[section.type]
        if (!Block) return null
        return (
            <section key={section.id} id={section.id} onClick={edit ? () => edit.onSelect(section.id) : undefined} className={`${section.type === 'play-nav' ? 'contents' : 'scroll-mt-28'} ${edit?.selected === section.id ? 'outline-2 -outline-offset-2 outline-green-500' : ''}`}>
                <Block section={section} />
            </section>
        )
    }

    return (
        <Site.Provider value={site}>
            <div data-store-site id="top" className={`${body.className} flex min-h-screen flex-col bg-play-cream`}>
                <div className="flex-1">
                    {Page ? <>{around(['play-bar', 'play-nav']).map(draw)}<Page /></> : page.sections.map(draw)}
                </div>
                {opening && <PlayfulSkeleton name={opening} />}
                {Page && around(['play-footer']).map(draw)}
                {/* Not a section, so no template can leave the platform's name or the cart out. */}
                <div className="bg-play-ink text-sm text-white/60">
                    <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/10 py-7`}>
                        <p className="flex flex-wrap gap-x-3 gap-y-1">
                            <span>© {new Date().getFullYear()} {store.name}</span>
                            <Link href="/" className="hover:text-white">Powered by <span className="font-semibold text-white"><span className="text-green-400">yeti</span>wize<span className="text-green-400">.</span></span></Link>
                            {isOwner && <Link href="/store" className="hover:text-white">Dashboard</Link>}
                            {!find('play-nav') && <Go to={{ name: 'cart' }} className="hover:text-white">Cart ({cartCount})</Go>}
                        </p>
                        <p className="flex flex-wrap gap-x-5">{socials.map(([name, label]) => <a key={name} href={find('play-footer').props[name]} target="_blank" rel="noopener noreferrer" className="hover:text-white">{label}</a>)}</p>
                    </div>
                </div>
            </div>
        </Site.Provider>
    )
}
