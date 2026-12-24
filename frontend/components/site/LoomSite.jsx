'use client'
import { useContext, useMemo, useState } from "react"
import Image from "next/image"
import { ImagePlusIcon, MenuIcon, SearchIcon, XIcon } from "lucide-react"
import { useSelector } from "react-redux"
import Link from "@/components/Link"
import ViewLocation from "@/components/ViewLocation"
import { imageUrl, thumbUrl } from "@/lib/images"
import { formatMoney } from "@/lib/money"
import { pickedProducts, searchProducts, storeCategories, topProducts } from "@/lib/site"
import { clothStyle } from "@/lib/weave"
import { CartPage, OffersPage, ProductPage, ProductsPage, ReviewsPage } from "./LoomPages"
import LoomSkeleton from "./LoomSkeleton"
import { Card, Empty, Pictured, Review, Stars, accent, cloth, clothButton, count, day, font, gridClass, h2, mainButton, press, stitch, textLink, thread, title, wide, wrap } from "./loom-shared"
import Canvas from "./Canvas"
import { EditContext, useSelect } from "./parts"
import { Field, Go, Site, menu, networks, storeReviews, useField, useSignUp, useSite, useThemedSite } from "./theme"

// The Loom theme: square cuts of strong color, and a cloth woven from the store's name
// (lib/weave.js). This is the home page, with the menu and footer around every page;
// LoomPages.jsx has the others. As in every theme, an empty field shows what the store has, and
// what neither has is left out, except in the editor.

// A chosen image fills its frame. A product picture stands inside it.
const Art = ({ section, name, src, priority }) => {
    const select = useSelect(section, name)
    const chosen = section.props[name]
    const shown = imageUrl(chosen || src)
    if (!shown) return select && <button type="button" onClick={select} className="flex h-full w-full items-center justify-center gap-2 text-loom-cloth/75"><ImagePlusIcon size={18} /> Add an image</button>
    return <Image src={shown} alt="" width={1000} height={1250} priority={priority} onClick={select || undefined} className={`h-full w-full ${chosen ? 'object-cover' : 'object-contain p-[12%] mix-blend-multiply'} ${select ? 'cursor-pointer' : ''}`} />
}

const Note = ({ children }) => useContext(EditContext) && <p className={`${wrap} py-8 italic text-loom-cloth/70`}>{children}</p>

const Search = ({ onClose }) => {
    const { store, go } = useSite()
    const [query, setQuery] = useState('')
    const results = query.trim() ? searchProducts(topProducts(store.products), query) : []
    const submit = (event) => {
        event.preventDefault()
        go({ name: 'products', params: { q: query.trim() } })
        onClose()
    }
    return (
        <form role="search" onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="absolute inset-x-0 top-full max-h-[calc(100dvh-6rem)] overflow-y-auto bg-white shadow-xl shadow-loom-cloth/15">
            <div className={`${wrap} py-6`}>
                <input autoFocus type="search" aria-label="Search this store" placeholder="What are you looking for?" value={query} onChange={(e) => setQuery(e.target.value)} className={`${title} w-full border-b-2 border-loom-cloth bg-transparent pb-3 text-2xl text-loom-cloth outline-none placeholder:text-loom-cloth/45 focus:border-loom-accent sm:text-3xl`} />
                {results.length > 0 && (
                    <div className="mt-6 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                        {results.slice(0, 4).map((product) => (
                            <Go key={product.id} to={{ name: 'product', id: product.id }} onClick={onClose} className="flex min-w-0 items-center gap-4 text-loom-cloth hover:text-loom-accent">
                                <span className="flex h-20 w-16 shrink-0 items-center justify-center bg-loom-pale"><Pictured src={product.images[0]} className="size-[80%]" /></span>
                                <span className="min-w-0"><span className="line-clamp-2 leading-snug">{product.name}</span><span className="font-semibold">{formatMoney(product.price, product.currency)}</span></span>
                            </Go>
                        ))}
                    </div>
                )}
                {query.trim() && (results.length ? <button className={`${textLink} mt-6`}>See {results.length === 1 ? 'the result' : `all ${results.length} results`}</button>
                    : <p role="status" className="mt-6 text-loom-cloth">Nothing found for “{query.trim()}”.</p>)}
            </div>
        </form>
    )
}

const Nav = () => {
    const { store, page, live, view } = useSite()
    const total = useSelector((state) => state.cart.total)
    const [open, setOpen] = useState(null)
    const toggle = (name) => setOpen(open === name ? null : name)
    const Name = view.name !== 'home' || page.sections.some(({ type }) => type === 'loom-hero') ? 'span' : 'h1'
    const icon = "flex size-11 shrink-0 items-center justify-center text-loom-cloth hover:text-loom-accent"
    const links = menu.map(([name, label]) => <Go key={name} to={{ name }} onClick={() => setOpen(null)} aria-current={view.name === name ? 'page' : undefined} className={`underline-offset-8 ${view.name === name ? 'underline decoration-loom-accent decoration-2' : 'hover:text-loom-accent'}`}>{label}</Go>)
    return (
        <header className="sticky top-0 z-30 bg-loom-paper">
            <div aria-hidden="true" className={`${cloth} h-2.5 bg-size-[48px]`} />
            <div className={`${wrap} flex h-18 items-center gap-2 sm:gap-6`}>
                <Go to={{ name: 'home' }} className="mr-auto flex min-w-0 items-center gap-3 text-loom-cloth">
                    {store.logo && <Image src={thumbUrl(store.logo)} alt="" width={80} height={80} className="size-10 shrink-0 object-cover" />}
                    <Name className={`${title} line-clamp-2 pt-1 text-base leading-tight sm:text-xl`}>{store.name}</Name>
                </Go>
                <nav className="hidden gap-8 pt-1 font-medium text-loom-cloth lg:flex">{links}</nav>
                <div className="flex items-center">
                    <button type="button" aria-label={open === 'search' ? 'Close search' : 'Search'} aria-expanded={open === 'search'} onClick={() => toggle('search')} className={icon}>{open === 'search' ? <XIcon size={20} /> : <SearchIcon size={20} />}</button>
                    <button type="button" aria-label="Menu" aria-expanded={open === 'menu'} onClick={() => toggle('menu')} className={`${icon} lg:hidden`}>{open === 'menu' ? <XIcon size={22} /> : <MenuIcon size={22} />}</button>
                    <Go to={{ name: 'cart' }} className={`${press} ml-1 flex h-11 items-center gap-2 bg-loom-cloth px-3 pt-1 font-semibold text-white hover:bg-loom-accent`}>Cart <span className="text-loom-thread">{live ? total : 0}</span></Go>
                </div>
            </div>
            {open === 'search' && <Search onClose={() => setOpen(null)} />}
            {open === 'menu' && <nav className={`${title} absolute inset-x-0 top-full flex flex-col gap-5 bg-white px-5 py-8 text-3xl text-loom-cloth shadow-xl shadow-loom-cloth/15 sm:px-10 lg:hidden`}>{links}</nav>}
        </header>
    )
}

const Hero = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    const select = useSelect(section, 'button')
    const { button, image } = section.props
    const picture = useField(section, 'image')
    // The label names the product in the picture, so there is none on a picture of the vendor's.
    const product = !image && topProducts(store.products).find(({ images }) => images[0])
    return (
        <div className="grid overflow-hidden bg-loom-cloth text-white lg:min-h-[min(46rem,calc(100dvh-5.5rem))] lg:grid-cols-[1.2fr_1fr]">
            <div className="flex flex-col justify-end px-5 py-12 sm:px-10 lg:py-16 lg:pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))] lg:pr-14">
                <Field as="h1" section={section} name="heading" fallback={store.name} render={thread} className={`${title} text-balance text-[clamp(2.5rem,5.4vw,5.25rem)] leading-[1.04]`} />
                <Field section={section} name="text" placeholder="Text" className="mt-6 line-clamp-4 max-w-[34rem] whitespace-pre-line text-lg leading-relaxed text-white/85 sm:text-xl" />
                {(button || edit) && <div className="mt-9"><Go to={{ name: 'products' }} onClick={select || undefined} className={mainButton}>{button || 'Button'}</Go></div>}
            </div>
            <div className={`${cloth} flex items-center justify-center px-10 py-12 animate-[loom-unroll_1.1s_cubic-bezier(.2,.7,.2,1)] bg-size-[108px] motion-reduce:animate-none sm:px-20 lg:bg-size-[144px] lg:px-[14%]`}>
                {(picture || edit) && (
                    <div className="w-full max-w-md">
                        <div className="aspect-[4/5] overflow-hidden bg-loom-pale"><Art section={section} name="image" src={picture} priority /></div>
                        {product && (
                            <Go to={{ name: 'product', id: product.id }} className={`${stitch} flex items-baseline justify-between gap-4 bg-white px-5 py-4 text-loom-cloth hover:text-loom-accent`}>
                                <span className="truncate font-semibold">{product.name}</span><span className="shrink-0">{formatMoney(product.price, product.currency)}</span>
                            </Go>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

const rolls = ['bg-loom-accent text-white', 'bg-loom-thread text-loom-cloth', 'bg-loom-cloth text-white', 'bg-white text-loom-cloth']

const Shelf = () => {
    const { store } = useSite()
    const categories = storeCategories(store).slice(0, 6)
    if (!categories.length) return <Note>Your categories show here once you have products.</Note>
    return (
        <nav aria-label="Categories" className="flex flex-col md:h-[27rem] md:flex-row">
            {categories.map(({ name, count: number, image, cover }, index) => (
                <Go key={name} to={{ name: 'products', params: { category: name } }} className={`group/roll flex min-w-0 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none max-md:h-32 md:flex-1 md:flex-col md:hover:grow-[1.7] md:focus-visible:grow-[1.7] ${rolls[index % rolls.length]}`}>
                    <span className="flex items-center justify-center overflow-hidden bg-loom-pale max-md:w-2/5 md:h-[58%]">
                        <Pictured src={image} className={`transition duration-500 group-hover/roll:scale-105 motion-reduce:transition-none ${cover ? 'size-full object-cover! mix-blend-normal' : 'h-[74%] w-[74%]'}`} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col justify-end p-5">
                        <span className={`${title} hyphens-auto text-xl leading-tight xl:text-2xl`}>{name}</span>
                        <span className="mt-1 opacity-85">{count(number, 'product')}</span>
                    </span>
                </Go>
            ))}
        </nav>
    )
}

const Favorites = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    const select = useSelect(section, 'products')
    const picked = pickedProducts(store, section.props.products)
    const products = picked.length ? picked : topProducts(store.products).slice(0, 5)
    const size = products.length
    // With five or seven the first is large, and with seven a link fills the last place. So every
    // row is full.
    const large = size === 5 || size === 7
    const more = store.products.length > size
    return (
        <div className={`${wrap} py-20 lg:py-28`}>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                <div>
                    <Field as="h2" section={section} name="heading" placeholder="Heading" render={accent} className={h2} />
                    <Field section={section} name="text" placeholder="Text" className="mt-3 max-w-xl text-lg text-loom-cloth/75" />
                </div>
                {more && size !== 7 && <Go to={{ name: 'products' }} className={textLink}>See all {store.products.length} products</Go>}
            </div>
            {edit && !picked.length && store.products.length > 0 && <button type="button" onClick={select} className="mb-8 bg-loom-thread px-5 py-3 font-semibold text-loom-cloth">Pick your favorite products. These are only examples.</button>}
            {!size ? <Empty>This store has no products yet.</Empty> : (
                <div className={`${gridClass} ${size === 3 || size === 6 ? 'lg:grid-cols-3' : size < 3 ? '' : 'lg:grid-cols-4'}`}>
                    {products.map((product, index) => <Card key={product.id} product={product} large={large && !index} />)}
                    {size === 7 && (
                        <Go to={{ name: 'products' }} className={`${cloth} col-span-2 flex min-h-60 bg-size-[120px] items-center justify-center p-8`}>
                            <span className={clothButton}>{more ? `See all ${store.products.length} products` : 'See all products'}</span>
                        </Go>
                    )}
                </div>
            )}
        </div>
    )
}

const Offer = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    const select = useSelect(section, 'button')
    const heading = useField(section, 'heading')
    const [offer] = store.offers
    // What the vendor wrote may be about something else than the running offer.
    const own = !section.props.heading && offer
    if (!heading && !edit) return null
    return (
        <div className={`${cloth} px-5 py-16 bg-size-[108px] sm:py-24 lg:bg-size-[144px]`}>
            <div className={`${stitch} mx-auto flex max-w-3xl flex-col items-center bg-white px-7 py-12 text-center text-loom-cloth sm:px-16 sm:py-16`}>
                <Field as="h2" section={section} name="heading" placeholder="Your offer" render={accent} className={`${h2} text-balance`} />
                <Field section={section} name="text" placeholder="Text" className="mt-4 max-w-md whitespace-pre-line text-lg" />
                {own && <p className="mt-1 text-lg">Until {day(offer.endsAt)}</p>}
                {(section.props.button || edit) && <Go to={own?.productId ? { name: 'product', id: own.productId } : { name: offer ? 'offers' : 'products' }} onClick={select || undefined} className={`${mainButton} mt-8`}>{section.props.button || 'Button'}</Go>}
            </div>
        </div>
    )
}

const Story = ({ section }) => {
    const edit = useContext(EditContext)
    const { store, page } = useSite()
    const picture = section.props.image || edit
    // The store description is not told twice, and a heading alone is no story.
    const told = page.sections.some(({ type, props }) => type === 'loom-hero' && !props.text)
    if (!picture && !section.props.text && (told || !store.description)) return null
    return (
        <div className={`${wrap} py-20 lg:py-28 ${picture ? 'grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20' : ''}`}>
            {picture && <div className={`${cloth} p-5 sm:p-8`}><div className="aspect-square bg-loom-pale"><Art section={section} name="image" /></div></div>}
            <div>
                <Field as="h2" section={section} name="heading" render={accent} className={h2} />
                <Field section={section} name="text" placeholder="Text" className={`mt-6 whitespace-pre-line leading-relaxed text-loom-cloth ${picture ? 'max-w-prose text-lg' : 'max-w-4xl text-xl sm:text-2xl sm:leading-relaxed'}`} />
            </div>
        </div>
    )
}

const Promises = ({ section }) => {
    const edit = useContext(EditContext)
    const shown = [1, 2, 3].filter((number) => section.props[`title${number}`] || edit)
    if (!shown.length) return null
    return (
        <div className="bg-loom-pale">
            <div className={`${wrap} grid gap-x-14 gap-y-9 py-14 ${shown.length > 1 ? 'md:auto-cols-fr md:grid-flow-col' : ''}`}>
                {shown.map((number) => (
                    <div key={number} className="text-loom-cloth">
                        <Field section={section} name={`title${number}`} placeholder={`Promise ${number}`} className={`${title} text-2xl`} />
                        <Field section={section} name={`text${number}`} placeholder="Text" className="mt-2 max-w-sm text-lg" />
                    </div>
                ))}
            </div>
        </div>
    )
}

const Reviews = ({ section }) => {
    const { store } = useSite()
    // The one that says the most of the best three is shown large.
    const reviews = storeReviews(store).filter(({ review }) => review.review.trim()).slice(0, 3)
        .sort((a, b) => b.review.rating - a.review.rating || b.review.review.length - a.review.review.length)
    if (!reviews.length) return <Note>Reviews show here once customers write them.</Note>
    const [first, ...others] = reviews
    return (
        <div className={`${wrap} py-20 lg:py-28`}>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                <Field as="h2" section={section} name="heading" placeholder="Heading" render={accent} className={h2} />
                <p className="flex items-center gap-3 text-loom-cloth"><Stars value={store.rating.average} size={18} /> {store.rating.average.toFixed(1)} from {count(store.rating.count, 'review')}</p>
            </div>
            <div className={`mt-12 grid gap-14 ${others.length ? 'lg:grid-cols-[1.4fr_1fr] lg:gap-24' : 'max-w-4xl'}`}>
                <Review large review={first.review} product={first.product} />
                {others.length > 0 && <div className="space-y-12">{others.map(({ review, product }) => <Review key={review.id} review={review} product={product} />)}</div>}
            </div>
            {store.rating.count > reviews.length && <Go to={{ name: 'reviews' }} className={`${textLink} mt-12 inline-block`}>Read all {store.rating.count} reviews</Go>}
        </div>
    )
}

const SignUp = ({ section }) => {
    const select = useSelect(section, 'button')
    const { submit, sending, done, error } = useSignUp()
    return (
        <>
            <form onSubmit={submit} className="mt-8 flex max-w-xl flex-wrap gap-3">
                <input type="email" name="email" required maxLength={200} autoComplete="email" aria-label="Email address" placeholder="Your email address" className="h-13 min-w-0 flex-1 basis-60 bg-white px-5 text-loom-cloth outline-none placeholder:text-loom-cloth/60 focus:ring-3 focus:ring-loom-thread" />
                <button disabled={sending} onClick={select || undefined} className={`${mainButton} disabled:opacity-60`}>{section.props.button || 'Sign up'}</button>
            </form>
            <p role="status" className="mt-3 text-loom-thread">{done ? 'Thanks, you are on the list.' : error}</p>
        </>
    )
}

const Column = ({ name, className, children }) => (
    <div className={className}>
        <p className={`${wide} mb-4 font-semibold text-loom-thread`}>{name}</p>
        <ul className="space-y-2.5 text-white/85 [&_a:hover]:text-white [&_a:hover]:underline">{children}</ul>
    </div>
)

const Footer = ({ section }) => {
    const { store } = useSite()
    return (
        <div className="bg-loom-cloth text-white">
            <div className={`${wrap} grid gap-14 py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-20`}>
                <div>
                    <Field as="h2" section={section} name="heading" placeholder="Heading" render={thread} className={`${title} text-3xl leading-[1.08] sm:text-4xl lg:text-5xl`} />
                    <Field section={section} name="text" placeholder="Text" className="mt-4 max-w-md text-lg text-white/85" />
                    <SignUp section={section} />
                </div>
                <div className="grid grid-cols-2 gap-10 sm:grid-cols-[1fr_1fr_1.5fr]">
                    {store.products.length > 0 && <Column name="Shop">{storeCategories(store).slice(0, 6).map(({ name }) => <li key={name}><Go to={{ name: 'products', params: { category: name } }}>{name}</Go></li>)}</Column>}
                    <Column name="Store">
                        {menu.map(([name, label]) => <li key={name}><Go to={{ name }}>{label}</Go></li>)}
                        <li><Link href="/orders">My orders</Link></li>
                    </Column>
                    <Column name="Contact" className="max-sm:col-span-2">
                        <li><a href={`mailto:${store.email}`} className="[overflow-wrap:anywhere]">{store.email}</a></li>
                        <li><a href={`tel:${store.contact}`}>{store.contact}</a></li>
                        <li>{store.address}</li>
                        {store.location && <li><ViewLocation store={store} className="hover:underline" /></li>}
                    </Column>
                </div>
            </div>
            <div aria-hidden="true" className={`${cloth} h-24 bg-size-[96px]`} />
        </div>
    )
}

const blocks = {
    'loom-nav': Nav, 'loom-hero': Hero, 'loom-categories': Shelf, 'loom-products': Favorites, 'loom-offer': Offer,
    'loom-story': Story, 'loom-promises': Promises, 'loom-reviews': Reviews, 'loom-footer': Footer,
}
const pages = { products: ProductsPage, product: ProductPage, offers: OffersPage, reviews: ReviewsPage, cart: CartPage }

const plain = { theme: 'loom' }

export default function LoomSite({ store, page, live, view, isOwner }) {

    const edit = useContext(EditContext)
    const total = useSelector((state) => state.cart.total)
    const { site, opening, find } = useThemedSite({ store, page, live, view })
    const color = find('loom-nav')?.props.color
    const style = useMemo(() => clothStyle(store.name, color), [store.name, color])
    const socials = Object.entries(networks).filter(([name]) => find('loom-footer')?.props[name])

    const Page = pages[site.view.name]
    const draw = (section) => {
        const Block = blocks[section.type]
        if (!Block) return null
        return (
            <section key={section.id} id={section.id} data-hide={section.style?.hide} onClick={edit ? () => edit.onSelect(section.id) : undefined} className={`${section.type === 'loom-nav' ? 'contents' : 'scroll-mt-24'} ${edit?.selected === section.id ? 'outline-2 -outline-offset-2 outline-green-500' : ''}`}>
                <Block section={section} />
            </section>
        )
    }

    return (
        <Site.Provider value={site}>
            <div data-store-site id="top" style={{ ...style, ...(page.look && { backgroundColor: page.look.background, color: page.look.text }) }} className={`${font.className} flex min-h-screen flex-col bg-loom-paper selection:bg-loom-thread selection:text-loom-cloth [&_:is(a,button):focus-visible]:outline-3 [&_:is(a,button):focus-visible]:outline-offset-2 [&_:is(a,button):focus-visible]:outline-loom-thread`}>
                {/* The cart ends in the checkout, so nothing of a store's design reaches it. */}
                <Canvas store={store} page={site.view.name === 'cart' ? plain : page} css={site.view.name === 'home'} className="flex-1">
                    {/* Every page has the menu above it and the footer below. */}
                    {Page ? <>{[find('loom-nav')].filter(Boolean).map(draw)}<Page /></> : page.sections.map(draw)}
                </Canvas>
                {opening && <LoomSkeleton name={opening} />}
                {Page && <Canvas store={store} page={site.view.name === 'cart' ? plain : page} css={false}>{[find('loom-footer')].filter(Boolean).map(draw)}</Canvas>}
                {/* Not a section, so no template can leave the platform's name or the cart out. */}
                <div className="bg-loom-cloth text-white/85">
                    <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 [&_a:hover]:text-white`}>
                        <p className="flex flex-wrap gap-x-5 gap-y-1">
                            <span>© {new Date().getFullYear()} {store.name}</span>
                            <Link href="/">Powered by <span className="font-semibold text-white">yetiwize.</span></Link>
                            {isOwner && <Link href="/store">Dashboard</Link>}
                            {!find('loom-nav') && <Go to={{ name: 'cart' }}>Cart ({live ? total : 0})</Go>}
                        </p>
                        <p className="flex flex-wrap gap-x-5">{socials.map(([name, label]) => <a key={name} href={find('loom-footer').props[name]} target="_blank" rel="noopener noreferrer">{label}</a>)}</p>
                    </div>
                </div>
            </div>
        </Site.Provider>
    )
}
