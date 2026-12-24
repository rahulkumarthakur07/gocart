'use client'
import { useContext, useMemo, useState } from "react"
import Image from "next/image"
import Link from "@/components/Link"
import { MailIcon, MapPinIcon, PhoneIcon, SearchIcon, StarIcon, TagIcon } from "lucide-react"
import Avatar from "@/components/Avatar"
import ProductDescription from "@/components/ProductDescription"
import ProductDetails from "@/components/ProductDetails"
import ViewLocation from "@/components/ViewLocation"
import { imageUrl, thumbUrl } from "@/lib/images"
import { formatMoney, offerLabel } from "@/lib/money"
import { pickedProducts, searchProducts, storeCategories, topProducts } from "@/lib/site"
import { sectionProps } from "@/lib/site-design"
import { isFree, nodesCss } from "@/lib/site-nodes"
import Canvas from "./Canvas"
import FreeSection from "./FreeSection"
import { EditContext, Hidden, Picture, Text, useSelect } from "./parts"
import { ListingProvider, useListing } from "./shop"
import { Site, averageOf, networks, storeReviews, useSignUp, useSite, useThemedSite } from "./theme"

// Draws a standard page that has a design. The sections decide what is there, storefront.css and
// the design how it looks. Everything is text and known components: nothing a vendor writes is
// ever HTML. The st- classes are what custom CSS can name.

const Inner = ({ className = '', ...props }) => <div className={`st-inner ${className}`} {...props} />
const Heading = ({ className = '', ...props }) => <Text as="h2" name="heading" placeholder="Heading" {...props} className={`st-heading ${className}`} />
const Body = ({ className = '', ...props }) => <Text name="text" placeholder="Text" {...props} className={`st-text ${className}`} />

const PAGE = 24

const Stars = ({ value }) => (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} size={14} className="text-transparent" fill={Math.round(value) >= star ? 'var(--st-primary)' : 'var(--st-line)'} />)}
    </span>
)

const Card = ({ product }) => {
    const { store } = useSite()
    const average = averageOf(product)
    return (
        <Link href={`/b/${store.slug}/products/${product.id}`} className="st-card">
            <span className="st-card-image">
                {product.images[0] && <Image src={thumbUrl(product.images[0])} alt="" width={400} height={400} className={product.inStock ? '' : 'opacity-50'} />}
                {!product.inStock ? <span data-protected className="st-badge">Out of stock</span>
                    : product.offer && <span data-protected className="st-badge">{offerLabel(product.offer, product.currency)}</span>}
            </span>
            <span className="st-card-body">
                <span className="st-card-name">{product.name}</span>
                {average > 0 && <Stars value={average} />}
                <span data-protected className="st-price">
                    {formatMoney(product.price, product.currency)}
                    {product.offer && <s>{formatMoney(product.basePrice, product.currency)}</s>}
                </span>
            </span>
        </Link>
    )
}

const Grid = ({ products }) => <div className="st-grid">{products.map((product) => <Card key={product.id} product={product} />)}</div>

// A heading over some products. `empty` is what the editor says where shoppers see nothing.
const List = ({ section, products, empty }) => {
    if (!products.length) return <Hidden>{empty}</Hidden>
    return (
        <Inner>
            <Heading section={section} />
            <Body section={section} />
            <Grid products={products.slice(0, Number(section.props.count) || 4)} />
        </Inner>
    )
}

// Where a button leads: the first section of the page that shows it.
const targets = {
    products: ['products', 'featured', 'collection', 'new-arrivals', 'best-sellers'],
    offers: ['offers', 'products', 'featured'],
    categories: ['categories', 'products'],
    contact: ['contact', 'footer'],
}
const useTarget = (name = 'products') => {
    const { page } = useSite()
    const type = targets[name]?.find((one) => page.sections.some((section) => section.type === one))
    return type && `#${page.sections.find((section) => section.type === type).id}`
}

const Button = ({ section, className = 'st-button' }) => {
    const select = useSelect(section, 'button')
    const href = useTarget(section.props.target)
    if (!section.props.button || !href) return null
    return <a href={href} onClick={select || undefined} className={className}>{section.props.button}</a>
}
const Actions = ({ section }) => section.props.button ? <div className="st-actions"><Button section={section} /></div> : null

// Text over a picture, which fills the section.
const Cover = ({ section, children }) => {
    const select = useSelect(section, 'image')
    const { image } = section.props
    return (
        <div className="st-cover" data-image={image ? '' : undefined} onClick={select || undefined}>
            {image && <Image src={imageUrl(image)} alt="" width={1600} height={900} />}
            <Inner><div className="st-narrow max-w-2xl">{children}</div></Inner>
        </div>
    )
}

// Sections a menu can lead to: those with a heading, and something for shoppers to see.
const shows = {
    offers: (store) => store.offers.length > 0,
    testimonials: (store) => storeReviews(store).some(({ review }) => review.review.trim()),
    'best-sellers': (store) => pickedProducts(store, store.bestSellers).length > 0,
    'new-arrivals': (store) => store.products.length > 0,
    featured: (store) => store.products.length > 0,
    categories: (store) => storeCategories(store).length > 1,
}
const outOfMenu = ['header', 'hero', 'footer', 'banner', 'announcement']
const menuOf = (page, store) => page.sections.filter(({ type, props }) => !outOfMenu.includes(type) && props.heading && (shows[type]?.(store) ?? true)).slice(0, 6)

const Header = ({ section }) => {
    const { store, page, home } = useSite()
    const { search } = useListing()
    const compact = section.props.size === 'compact'
    const Name = home && !page.sections.some(({ type }) => type === 'hero') ? 'h1' : 'p'
    const links = menuOf(page, store)
    const base = home ? '' : `/b/${store.slug}`
    const mode = page.design.search
    const searchable = ['show', 'wide'].includes(mode) && page.sections.some(({ type }) => type === 'products')
    return (
        <header className="st-header" data-size={section.props.size}>
            <Inner>
                <div className="st-brand">
                    <a href={base || '#top'} aria-label={`${store.name}, home`}><Avatar src={store.logo} name={store.name} size={compact ? 40 : 56} className="rounded-(--st-radius-small)" /></a>
                    <div>
                        <Name className="st-heading">{store.name}</Name>
                        <Text section={section} name="tagline" placeholder="Tagline" className="st-text" />
                    </div>
                </div>
                {links.length > 0 && <nav aria-label={store.name} className="st-nav">{links.map(({ id, props }) => <a key={id} href={`${base}#${id}`}>{props.heading}</a>)}</nav>}
                {searchable && home && (
                    <form role="search" className="st-search" data-wide={mode === 'wide' ? '' : undefined} onSubmit={search.submit}>
                        <SearchIcon size={16} className="shrink-0" />
                        <input {...search.input} maxLength={80} />
                    </form>
                )}
            </Inner>
        </header>
    )
}

const Announcement = ({ section }) => {
    if (!section.props.text) return <Hidden>Write an announcement. Shoppers see nothing now.</Hidden>
    return (
        <div className="st-announcement bg-(--st-primary) py-2 text-center text-[0.9em] text-(--st-on-primary)">
            <Inner><Text as="span" section={section} name="text" /> <Button section={section} className="ml-2 font-medium underline underline-offset-4" /></Inner>
        </div>
    )
}

const Hero = ({ section }) => {
    const { store } = useSite()
    const text = (
        <>
            <Heading as="h1" section={section} fallback={store.name} className="st-title" />
            <Body section={section} />
            <Actions section={section} />
        </>
    )
    return (
        <div className="st-hero">
            {section.props.style === 'split' ? <Inner className="st-split"><div>{text}</div><Picture section={section} className="st-picture aspect-4/3" /></Inner> : <Cover section={section}>{text}</Cover>}
        </div>
    )
}

const Banner = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    const [offer] = store.offers
    const fallback = offer && `${offerLabel(offer, store.currency)} ${offer.productName || 'everything in store'}`
    if (!section.props.heading && !fallback && !section.props.image && !edit) return null
    const text = (
        <>
            <Text as="span" section={section} name="label" placeholder="Label" className="st-label" />
            <Heading section={section} fallback={fallback} />
            <Body section={section} />
            <Actions section={section} />
        </>
    )
    const { style, image } = section.props
    return (
        <Inner className="st-banner">
            {style === 'split' ? <div className="st-panel st-split"><div>{text}</div><Picture section={section} className="st-picture aspect-4/3" /></div>
                : style === 'cover' ? <div className="flex overflow-hidden rounded-(--st-radius) [&>*]:w-full"><Cover section={section}>{text}</Cover></div>
                    : <div className="st-panel">{text}{(image || edit) && <Picture section={section} className="st-picture mt-6 aspect-3/1" />}</div>}
        </Inner>
    )
}

const About = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    const picture = section.props.image || edit
    return (
        <Inner className={picture ? 'st-split' : ''}>
            {picture && <Picture section={section} className="st-picture aspect-4/3" />}
            <div><Heading section={section} /><Body section={section} fallback={store.description} /></div>
        </Inner>
    )
}

const Offers = ({ section }) => {
    const { store } = useSite()
    if (!store.offers.length) return <Hidden>Offers show here while one is running. Shoppers see nothing now.</Hidden>
    return (
        <Inner>
            <Heading section={section} className="mb-4" />
            <div className="st-row">
                {store.offers.map((offer) => <p key={offer.id} className="st-chip flex items-center gap-2"><TagIcon size={14} className="shrink-0" /> {offer.name}: {offerLabel(offer, store.currency)} {offer.productName || 'everything in store'}</p>)}
            </div>
        </Inner>
    )
}

const Categories = ({ section }) => {
    const { store, page } = useSite()
    const { category, change, scroll } = useListing()
    const categories = storeCategories(store)
    if (categories.length < 2 || !page.sections.some(({ type }) => type === 'products')) return <Hidden>Categories show here once the store has products in two of them, and the page has the product grid.</Hidden>
    const style = page.design.categoryStyle
    return (
        <Inner>
            <Heading section={section} className="mb-4" />
            {style === 'cards' || style === 'circles' ? (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                    {categories.slice(0, 12).map(({ name, image, cover }) => (
                        <button key={name} type="button" aria-pressed={name === category} onClick={(event) => { change({ category: name === category ? '' : name }); if (name !== category) scroll(event.currentTarget) }} className="st-category" data-round={style === 'circles' ? '' : undefined}>
                            <span className="st-category-image" data-cover={cover ? '' : undefined}>{image && <Image src={thumbUrl(image)} alt="" width={300} height={300} />}</span>
                            {name}
                        </button>
                    ))}
                </div>
            ) : (
                <div className="st-row">
                    {['', ...categories.map(({ name }) => name)].map((name) => <button key={name} type="button" aria-pressed={name === category} onClick={() => change({ category: name })} className="st-chip">{name || 'All'}</button>)}
                </div>
            )}
        </Inner>
    )
}

const Products = ({ section }) => {
    const { store } = useSite()
    const { category, search } = useListing()
    const [shown, setShown] = useState(PAGE)
    const products = searchProducts(store.products, search.input.value).filter((product) => !category || product.category === category)
    return (
        <Inner>
            <Heading section={section} />
            <Body section={section} />
            {products.length ? <Grid products={products.slice(0, shown)} /> : <p className="st-panel mt-6 text-center">{store.products.length ? 'No products match' : 'This store has no products yet'}</p>}
            {products.length > shown && <p className="mt-8 text-center"><button type="button" onClick={() => setShown(shown + PAGE)} className="st-button">Show more</button></p>}
        </Inner>
    )
}

const Featured = ({ section }) => <List section={section} products={topProducts(useSite().store.products)} empty="Featured products show here once the store has products." />
const NewArrivals = ({ section }) => {
    const products = [...useSite().store.products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return <List section={section} products={products} empty="New products show here once the store has some." />
}
const BestSellers = ({ section }) => {
    const { store } = useSite()
    return <List section={section} products={pickedProducts(store, store.bestSellers)} empty="What sells most shows here after your first order. Shoppers see nothing now." />
}
const Collection = ({ section }) => {
    const { store } = useSite()
    const { products: ids, category } = section.props
    const picked = pickedProducts(store, ids)
    const products = picked.length ? picked : category ? topProducts(store.products).filter((product) => product.category === category) : []
    // Those that were picked all show.
    return <List section={picked.length ? { ...section, props: { ...section.props, count: 12 } } : section} products={products} empty="Pick products or a category for this section. Shoppers see nothing now." />
}

const Gallery = ({ section }) => {
    const edit = useContext(EditContext)
    const names = [1, 2, 3, 4, 5, 6].map((number) => `image${number}`).filter((name) => section.props[name])
    // The editor has one empty place, for the next one.
    const next = edit && [1, 2, 3, 4, 5, 6].map((number) => `image${number}`).find((name) => !section.props[name])
    if (!names.length && !edit) return null
    return (
        <Inner>
            <Heading section={section} />
            <div className="st-gallery" data-layout={section.props.layout}>{[...names, next].filter(Boolean).map((name) => <Picture key={name} section={section} name={name} className="st-picture" />)}</div>
        </Inner>
    )
}

const Testimonials = ({ section }) => {
    const { store } = useSite()
    const reviews = storeReviews(store).filter(({ review }) => review.review.trim()).slice(0, Number(section.props.count) || 3)
    if (!reviews.length) return <Hidden>Reviews show here once customers write them.</Hidden>
    return (
        <Inner>
            <Heading section={section} />
            <Body section={section} />
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {reviews.map(({ review, product }) => (
                    <figure key={review.id} className="st-panel st-review flex flex-col gap-3 text-left">
                        <Stars value={review.rating} />
                        <blockquote className="line-clamp-6 break-words">{review.review}</blockquote>
                        <figcaption className="mt-auto text-[0.9em] text-(--st-muted)">{review.user.name}, {product.name}</figcaption>
                    </figure>
                ))}
            </div>
        </Inner>
    )
}

const Newsletter = ({ section }) => {
    const { sending, done, error, submit } = useSignUp()
    return (
        <Inner>
            <div className="st-panel st-newsletter">
                <Heading section={section} />
                <Body section={section} />
                <form onSubmit={submit} className="st-row mt-5">
                    <input type="email" name="email" required maxLength={200} aria-label="Email address" placeholder="Email address" className="min-w-0 flex-1 rounded-(--st-button-radius) border border-(--st-line) bg-(--st-bg) px-4 py-2.5 text-(--st-text) outline-none focus:border-(--st-primary) sm:max-w-xs" />
                    <button disabled={sending} className="st-button">{section.props.button || 'Sign up'}</button>
                </form>
                <p role="status" className="mt-3 text-[0.9em] empty:hidden">{done ? 'Thank you. You are on the list.' : error}</p>
            </div>
        </Inner>
    )
}

const Words = ({ section }) => {
    const { heading, text } = section.props
    if (!heading && !text) return <Hidden>Write a heading or a text. Shoppers see nothing now.</Hidden>
    return <Inner><Heading section={section} /><Body section={section} className="st-words" /><Actions section={section} /></Inner>
}

const sizes = { small: 'max-w-sm', medium: 'max-w-3xl' }
const Single = ({ section }) => {
    const edit = useContext(EditContext)
    if (!section.props.image && !edit) return null
    return (
        <Inner>
            <figure className={`st-narrow ${sizes[section.props.size] || ''}`}>
                <Picture section={section} className="st-picture" />
                <Text as="figcaption" section={section} name="caption" className="st-text text-[0.9em]" />
            </figure>
        </Inner>
    )
}

const Contact = ({ section }) => {
    const { store } = useSite()
    return (
        <Inner>
            <div className="st-panel">
                <Heading section={section} />
                <Body section={section} />
                <div className="st-row mt-5 gap-x-8! text-(--st-muted)">
                    <p className="flex items-center gap-2"><MapPinIcon size={16} className="shrink-0" /> {store.address}</p>
                    <a href={`mailto:${store.email}`} className="flex items-center gap-2 hover:underline"><MailIcon size={16} className="shrink-0" /> {store.email}</a>
                    <a href={`tel:${store.contact}`} className="flex items-center gap-2 hover:underline"><PhoneIcon size={16} className="shrink-0" /> {store.contact}</a>
                </div>
                <ViewLocation store={store} className="st-button mt-6" />
            </div>
        </Inner>
    )
}

const SocialLinks = ({ props }) => Object.entries(networks).filter(([name]) => props[name]).map(([name, label]) => <a key={name} href={props[name]} target="_blank" rel="noopener noreferrer nofollow" className="st-chip">{label}</a>)

const Social = ({ section }) => {
    if (!Object.keys(networks).some((name) => section.props[name])) return <Hidden>Add a link to one of your pages. Shoppers see nothing now.</Hidden>
    return <Inner><Heading section={section} className="mb-4" /><div className="st-row"><SocialLinks props={section.props} /></div></Inner>
}

const Footer = ({ section }) => {
    const { store, page, home } = useSite()
    const base = home ? '' : `/b/${store.slug}`
    const about = <div><p className="font-medium">{store.name}</p><Text section={section} name="text" placeholder="Text" className="st-text" /></div>
    if (page.design.footerLayout !== 'columns') return <footer className="st-footer"><Inner>{about}</Inner></footer>
    const links = menuOf(page, store)
    return (
        <footer className="st-footer">
            <Inner className="st-footer-columns">
                {about}
                <ul className="space-y-2">{links.map(({ id, props }) => <li key={id}><a href={`${base}#${id}`} className="hover:underline">{props.heading}</a></li>)}</ul>
                <ul className="space-y-2">
                    <li><a href={`mailto:${store.email}`} className="hover:underline">{store.email}</a></li>
                    <li><a href={`tel:${store.contact}`} className="hover:underline">{store.contact}</a></li>
                    <li>{store.address}</li>
                </ul>
            </Inner>
        </footer>
    )
}

const blocks = {
    header: Header, announcement: Announcement, hero: Hero, banner: Banner, about: About, offers: Offers, categories: Categories, featured: Featured,
    'best-sellers': BestSellers, 'new-arrivals': NewArrivals, collection: Collection, products: Products, gallery: Gallery, testimonials: Testimonials,
    newsletter: Newsletter, text: Words, image: Single, social: Social, contact: Contact, footer: Footer, free: FreeSection,
}
// They reach from edge to edge, so they stand right against their neighbors.
const flush = new Set(['header', 'announcement', 'footer', 'free'])

// The look of the elements in these sections.
const FreeStyles = ({ page, sections, store }) => {
    const css = useMemo(() => nodesCss(page, sections, store.id), [page, store.id, sections.map(({ id }) => id).join()])
    return css && <style dangerouslySetInnerHTML={{ __html: css }} />
}

const DesignSite = ({ store, page, live, view: opened }) => {
    const edit = useContext(EditContext)
    const { site } = useThemedSite({ store, page, live, view: opened })
    const home = opened.name !== 'product'
    const product = !home && store.products.find(({ id }) => id === opened.id)

    const draw = (section) => {
        const Block = blocks[section.type]
        if (!Block) return null
        const { style, ...marks } = sectionProps(page, section)
        const wide = flush.has(section.type) || (section.type === 'hero' && section.props.style !== 'split')
        return (
            <section
                key={section.id}
                id={section.id}
                {...marks}
                data-flush={wide ? '' : undefined}
                style={style}
                onClick={edit ? () => edit.onSelect(section.id) : undefined}
                className={`st-section st-section-${section.type} ${edit?.selected === section.id ? 'outline-2 -outline-offset-2 outline-green-500' : ''}`}
            >
                <Block section={section} />
            </section>
        )
    }
    // A header or footer somebody designed themselves takes the place of the ready-made one.
    const only = (type) => page.sections.filter((section) => section.type === type || (isFree(section) && section.props.place === type))
    const shown = home ? page.sections : [...only('header'), ...only('footer')]
    const free = shown.filter(isFree)

    return (
        <Site.Provider value={{ ...site, home }}>
            <ListingProvider home={home}>
                <Canvas store={store} page={page} css={home} closed={free.length > 0} className="flex-1">
                    {free.length > 0 && <FreeStyles page={page} sections={free} store={store} />}
                    <div id="top" className="st-page">
                        {home ? page.sections.map(draw) : (
                            <>
                                {only('header').map(draw)}
                                <div className="st-inner st-product py-10">
                                    <ProductDetails key={product.id} product={{ ...product, store }} />
                                    <ProductDescription product={{ ...product, store }} />
                                </div>
                                {only('footer').map(draw)}
                            </>
                        )}
                    </div>
                </Canvas>
            </ListingProvider>
        </Site.Provider>
    )
}

export default DesignSite
