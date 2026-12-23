'use client'
import { createContext, useContext, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ImagePlusIcon, MailIcon, MapPinIcon, PhoneIcon, ShoppingCartIcon, StarIcon, TagIcon } from "lucide-react"
import { useSelector } from "react-redux"
import Avatar from "@/components/Avatar"
import ProductCard from "@/components/ProductCard"
import { getStoredUser } from "@/lib/auth-client"
import { imageUrl } from "@/lib/images"
import { offerLabel } from "@/lib/money"
import { recordVisit } from "@/lib/visits"

// Draws a store page from its sections. backend/src/lib/site-blocks.js lists the types and
// their fields. In the editor, `edit` is { selected, onSelect(sectionId, field) }: texts and
// images become clickable, and empty ones show where they go.
const EditContext = createContext(null)

const editable = "cursor-pointer rounded outline-2 outline-offset-4 outline-transparent transition hover:outline-green-400"
const inner = "max-w-7xl mx-auto px-6"

const useSelect = (section, field) => {
    const edit = useContext(EditContext)
    return edit && ((event) => {
        event.stopPropagation()
        edit.onSelect(section.id, field)
    })
}

const Text = ({ as: Tag = 'p', section, name, fallback, placeholder, className = '' }) => {
    const select = useSelect(section, name)
    const value = section.props[name] || fallback
    if (!value && !select) return null
    return <Tag onClick={select || undefined} className={`${className} ${select ? editable : ''} ${value ? '' : 'italic opacity-50'}`}>{value || placeholder}</Tag>
}

const Picture = ({ section, name = 'image', className = '' }) => {
    const select = useSelect(section, name)
    const src = imageUrl(section.props[name])
    if (src) return <Image src={src} alt={section.props.heading || ''} width={1600} height={900} onClick={select || undefined} className={`${className} ${select ? editable : ''}`} />
    if (!select) return null
    return (
        <button type="button" onClick={select} className={`${className} ${editable} flex min-h-40 items-center justify-center gap-2 border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400`}>
            <ImagePlusIcon size={18} /> Add an image
        </button>
    )
}

const Heading = (props) => <Text as="h2" name="heading" placeholder="Heading" {...props} className={`text-2xl font-semibold text-slate-800 ${props.className || ''}`} />

// What the editor says where shoppers see nothing.
const Hidden = ({ children }) => {
    const edit = useContext(EditContext)
    return edit && <p className={`${inner} my-10 text-sm italic text-slate-400`}>{children}</p>
}

const Stars = ({ rating }) => (
    <div className="flex items-center">
        {Array(5).fill('').map((_, index) => (
            <StarIcon key={index} size={14} className="text-transparent" fill={Math.round(rating.average) >= index + 1 ? "#00C950" : "#D1D5DB"} />
        ))}
        <p className="ml-2 text-sm text-slate-500">{rating.count ? `${rating.average} from ${rating.count} ${rating.count === 1 ? 'review' : 'reviews'}` : 'No reviews yet'}</p>
    </div>
)

const Header = ({ section, store, page }) => {
    const compact = section.props.size === 'compact'
    // The store name is the page's main heading, unless a hero has one.
    const Name = page.sections.some(({ type }) => type === 'hero') ? 'p' : 'h1'
    const links = page.sections.filter(({ type, props }) => ['about', 'products', 'contact'].includes(type) && props.heading)
    return (
        <div className="border-b border-slate-200">
            <div className={`${inner} flex flex-wrap items-center justify-between gap-x-8 gap-y-4 ${compact ? 'py-3' : 'py-6'}`}>
                <div className="flex items-center gap-4">
                    <Avatar src={store.logo} name={store.name} size={compact ? 40 : 72} className="rounded-lg" />
                    <div>
                        <Name className={`font-semibold text-slate-800 ${compact ? 'text-xl' : 'text-3xl'}`}>{store.name}</Name>
                        <Text section={section} name="tagline" placeholder="Tagline" className="mt-1 text-sm text-slate-500" />
                        {!compact && <div className="mt-1"><Stars rating={store.rating} /></div>}
                    </div>
                </div>
                {links.length > 0 && (
                    <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                        {links.map(({ id, props }) => <a key={id} href={`#${id}`} className="hover:text-slate-900">{props.heading}</a>)}
                    </nav>
                )}
            </div>
        </div>
    )
}

const Hero = ({ section, store, page }) => {
    const { image, button, style } = section.props
    const selectImage = useSelect(section, 'image')
    const selectButton = useSelect(section, 'button')
    const target = page.sections.find(({ type }) => type === 'products') || page.sections.find(({ type }) => type === 'featured')
    const covered = style !== 'split' && image
    const text = (
        <div className="relative max-w-xl">
            <Text as="h1" section={section} name="heading" fallback={store.name} className={`text-3xl font-semibold leading-tight sm:text-5xl sm:leading-tight ${covered ? 'text-white' : 'text-slate-800'}`} />
            <Text section={section} name="text" placeholder="Text" className={`mt-4 whitespace-pre-line ${covered ? 'text-white' : 'text-slate-600'}`} />
            {button && target && <a href={`#${target.id}`} onClick={selectButton || undefined} className={`mt-8 inline-block rounded px-10 py-3 text-sm font-medium transition active:scale-95 ${covered ? 'bg-white text-slate-800 hover:bg-slate-100' : 'bg-slate-800 text-white hover:bg-slate-900'}`}>{button}</a>}
        </div>
    )
    if (style === 'split') return (
        <div className={`${inner} my-10 grid items-center gap-10 md:grid-cols-2`}>
            {text}
            <Picture section={section} className="aspect-video w-full rounded-3xl object-cover" />
        </div>
    )
    return (
        <div onClick={selectImage || undefined} className={`relative flex min-h-96 items-center overflow-hidden sm:min-h-[30rem] ${image ? 'bg-slate-800' : 'bg-green-200'} ${selectImage ? 'cursor-pointer' : ''}`}>
            {image && <Image src={imageUrl(image)} alt="" width={1600} height={900} priority className="absolute inset-0 h-full w-full object-cover" />}
            {image && <div className="absolute inset-0 bg-slate-900/50" />}
            {selectImage && !image && <p className="absolute right-6 top-6 flex items-center gap-2 text-sm text-green-700"><ImagePlusIcon size={18} /> Add an image</p>}
            <div className={`${inner} w-full py-16`}>{text}</div>
        </div>
    )
}

const About = ({ section, store }) => {
    const edit = useContext(EditContext)
    const picture = section.props.image || edit
    return (
        <div className={`${inner} my-16 ${picture ? 'grid items-center gap-10 md:grid-cols-2' : ''}`}>
            {picture && <Picture section={section} className="aspect-4/3 w-full rounded-3xl object-cover" />}
            <div className="max-w-2xl">
                <Heading section={section} />
                <Text section={section} name="text" fallback={store.description} className="mt-4 whitespace-pre-line leading-relaxed text-slate-600" />
            </div>
        </div>
    )
}

const Offers = ({ section, store }) => {
    if (!store.offers.length) return <Hidden>Offers show here while one is running. Shoppers see nothing now.</Hidden>
    return (
        <div className={`${inner} my-10`}>
            <Heading section={section} className="mb-5" />
            <div className="flex flex-wrap gap-3">
                {store.offers.map((offer) => (
                    <p key={offer.id} className="flex items-center gap-2 rounded-full bg-green-100 px-5 py-2 text-sm text-green-700">
                        <TagIcon size={14} className="shrink-0" />
                        {offer.name}: {offerLabel(offer, store.currency)} {offer.productName || 'everything in store'}
                    </p>
                ))}
            </div>
        </div>
    )
}

const Grid = ({ products, dense }) => (
    <div className={dense ? 'mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6' : 'mt-8 grid grid-cols-2 sm:flex flex-wrap gap-6 xl:gap-12'}>
        {products.map((product) => <ProductCard key={product.id} product={product} compact={dense} />)}
    </div>
)

const average = ({ rating }) => rating.length ? rating.reduce((sum, item) => sum + item.rating, 0) / rating.length : 0

const Featured = ({ section, store }) => {
    // In stock, then on offer, then the best rated. Otherwise the newest come first.
    const products = [...store.products]
        .sort((a, b) => Number(b.inStock) - Number(a.inStock) || Number(Boolean(b.offer)) - Number(Boolean(a.offer)) || average(b) - average(a))
        .slice(0, Number(section.props.count) || 4)
    if (!products.length) return <Hidden>Featured products show here once the store has products.</Hidden>
    return (
        <div className={`${inner} my-16`}>
            <Heading section={section} />
            <Text section={section} name="text" placeholder="Text" className="mt-2 whitespace-pre-line text-slate-500" />
            <Grid products={products} />
        </div>
    )
}

const chip = "rounded-lg px-5 py-2 text-xs transition sm:text-sm"

const Categories = ({ section, store, page, category, setCategory }) => {
    const names = [...new Set(store.products.map((product) => product.category))].sort()
    if (names.length < 2 || !page.sections.some(({ type }) => type === 'products')) return <Hidden>Categories show here once the store has products in two of them, and the page has the product grid.</Hidden>
    return (
        <div className={`${inner} my-10`}>
            <Heading section={section} className="mb-5" />
            <div className="flex flex-wrap gap-3">
                {[null, ...names].map((name) => (
                    <button key={name} type="button" aria-pressed={name === category} onClick={() => setCategory(name)} className={`${chip} ${name === category ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-600 hover:text-white'}`}>{name ?? 'All'}</button>
                ))}
            </div>
        </div>
    )
}

const Products = ({ section, store, category }) => {
    const products = category ? store.products.filter((product) => product.category === category) : store.products
    return (
        <div className={`${inner} my-16`}>
            <Heading section={section} />
            <Text section={section} name="text" placeholder="Text" className="mt-2 whitespace-pre-line text-slate-500" />
            {products.length ? <Grid products={products} dense={section.props.density === 'dense'} /> : <p className="mt-8 rounded-xl bg-slate-50 px-6 py-16 text-center text-slate-400">This store has no products yet</p>}
        </div>
    )
}

const Contact = ({ section, store }) => (
    <div className={`${inner} my-16`}>
        <div className="rounded-3xl bg-slate-50 p-6 md:p-10">
            <Heading section={section} />
            <Text section={section} name="text" placeholder="Text" className="mt-2 whitespace-pre-line text-slate-500" />
            <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3 text-sm text-slate-600">
                <p className="flex items-center gap-2"><MapPinIcon size={16} className="shrink-0 text-slate-400" /> {store.address}</p>
                <a href={`mailto:${store.email}`} className="flex items-center gap-2 hover:underline"><MailIcon size={16} className="shrink-0 text-slate-400" /> {store.email}</a>
                <a href={`tel:${store.contact}`} className="flex items-center gap-2 hover:underline"><PhoneIcon size={16} className="shrink-0 text-slate-400" /> {store.contact}</a>
            </div>
        </div>
    </div>
)

const Footer = ({ section, store }) => (
    <div className="border-t border-slate-200">
        <div className={`${inner} py-8 text-sm text-slate-500`}>
            <p className="font-medium text-slate-700">{store.name}</p>
            <Text section={section} name="text" placeholder="Text" className="mt-2 max-w-2xl whitespace-pre-line" />
        </div>
    </div>
)

const blocks = { header: Header, hero: Hero, about: About, offers: Offers, categories: Categories, featured: Featured, products: Products, contact: Contact, footer: Footer }

const Wordmark = ({ className }) => <span className={`font-semibold text-slate-700 ${className}`}><span className="text-green-600">yeti</span>wize<span className="text-green-600">.</span></span>

// `live` is the public page; without it nothing is counted as a visit. The bar on top and the
// line at the bottom are not sections, so no template can leave the platform's name out.
export default function StoreSite({ store, page, edit = null, live = false }) {

    const cartCount = useSelector((state) => state.cart.total)
    const [category, setCategory] = useState(null)
    const [isOwner, setIsOwner] = useState(false)

    useEffect(() => {
        if (!live) return
        setIsOwner(getStoredUser()?.store?.id === store.id)
        return recordVisit({ storeId: store.id })
    }, [live, store.id])

    return (
        <EditContext.Provider value={edit}>
            <div data-store-site className="flex min-h-screen flex-col bg-white">
                <div className="bg-slate-50 text-xs text-slate-500">
                    <div className={`${inner} flex items-center justify-between gap-4 py-2`}>
                        <Link href="/" aria-label="Yetiwize marketplace"><Wordmark className="text-base" /></Link>
                        <div className="flex items-center gap-5">
                            {isOwner && <Link href="/store" className="hover:text-slate-800">Dashboard</Link>}
                            <Link href="/cart" className="flex items-center gap-1.5 hover:text-slate-800"><ShoppingCartIcon size={14} /> Cart ({cartCount})</Link>
                        </div>
                    </div>
                </div>
                <div className="flex-1">
                    {page.sections.map((section) => {
                        const Block = blocks[section.type]
                        if (!Block) return null
                        return (
                            <section key={section.id} id={section.id} onClick={edit ? () => edit.onSelect(section.id) : undefined} className={edit?.selected === section.id ? 'outline-2 -outline-offset-2 outline-green-500' : undefined}>
                                <Block section={section} store={store} page={page} category={category} setCategory={setCategory} />
                            </section>
                        )
                    })}
                </div>
                <p className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
                    Powered by <Link href="/" className="hover:underline"><Wordmark className="text-sm" /></Link>
                </p>
            </div>
        </EditContext.Provider>
    )
}
