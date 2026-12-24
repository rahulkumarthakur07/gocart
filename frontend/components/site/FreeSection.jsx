'use client'
import { Fragment, createContext, useContext } from "react"
import Image from "next/image"
import {
    ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, AwardIcon, CalendarIcon, CameraIcon, CheckIcon, ChevronRightIcon, ClockIcon, CreditCardIcon, FlameIcon, GiftIcon, GlobeIcon,
    HeadphonesIcon, HeartIcon, HouseIcon, ImagePlusIcon, LeafIcon, MailIcon, MapPinIcon, MenuIcon, PackageIcon, PercentIcon, PhoneIcon, PlusIcon, RefreshCwIcon, SearchIcon,
    ShieldCheckIcon, ShoppingBagIcon, ShoppingCartIcon, SparklesIcon, StarIcon, TagIcon, ThumbsUpIcon, TruckIcon, UserIcon, ZapIcon,
} from "lucide-react"
import Link from "@/components/Link"
import { pageNumbers } from "@/components/dashboard/DashboardPagination"
import { deliveryText } from "@/lib/delivery"
import { imageUrl, thumbUrl } from "@/lib/images"
import { formatMoney, offerLabel } from "@/lib/money"
import { useNavigate } from "@/lib/navigation"
import { returnText } from "@/lib/returns"
import { storeCategories } from "@/lib/site"
import { holders } from "@/lib/site-nodes"
import { EditContext } from "./parts"
import { useCartAction, useCartCount, useLink, useListing, useProductPath, useProducts, useShown } from "./shop"
import { averageOf, colored, sorts, storeReviews, useSignUp, useSite } from "./theme"

// Draws a free section from its elements. backend/src/lib/site-nodes.js lists them, their look
// comes from nodesCss in lib/site-nodes.js, and everything about the shop from shop.jsx. Texts are
// always drawn as text, never as HTML.

const icons = {
    'arrow-right': ArrowRightIcon, 'arrow-left': ArrowLeftIcon, 'arrow-down': ArrowDownIcon, 'chevron-right': ChevronRightIcon, check: CheckIcon, star: StarIcon, heart: HeartIcon,
    truck: TruckIcon, package: PackageIcon, shield: ShieldCheckIcon, refresh: RefreshCwIcon, 'credit-card': CreditCardIcon, cart: ShoppingCartIcon, bag: ShoppingBagIcon, search: SearchIcon,
    phone: PhoneIcon, mail: MailIcon, pin: MapPinIcon, clock: ClockIcon, calendar: CalendarIcon, tag: TagIcon, percent: PercentIcon, gift: GiftIcon, sparkles: SparklesIcon, leaf: LeafIcon,
    flame: FlameIcon, zap: ZapIcon, award: AwardIcon, 'thumbs-up': ThumbsUpIcon, user: UserIcon, home: HouseIcon, menu: MenuIcon, plus: PlusIcon, globe: GlobeIcon, camera: CameraIcon, headphones: HeadphonesIcon,
}
export const NodeIcon = ({ name, size = '1.25em' }) => {
    const Icon = Object.hasOwn(icons, name ?? '') ? icons[name] : null
    return Icon && <Icon aria-hidden="true" style={{ width: size, height: size }} className="shrink-0" />
}

// What a list is drawing at the moment: { product } or { category } or { review, product } or { offer }.
const Item = createContext({})
// Inside a component: { id, values, open } of the instance.
const Instance = createContext(null)

const accent = colored('st-accent')
const tags = new Set(['div', 'header', 'nav', 'article', 'aside', 'footer'])
const levels = new Set(['h1', 'h2', 'h3', 'h4', 'p'])
const buttonClass = (look = 'solid') => look === 'link' ? 'st-n-link' : `st-button st-n-button-${look}`

// The attributes every element has. In the editor it can be picked, and dragged to another place.
function useFrame(node, type = node.type) {
    const edit = useContext(EditContext)
    const instance = useContext(Instance)
    const motion = node.style?.motion
    const frame = { 'data-n': node.id, className: `st-node st-n-${type}`, ...(motion && motion !== 'none' && { 'data-anim': motion }) }
    if (!edit) return frame
    // The inside of a component is changed in the component, so a click picks the whole.
    const id = instance?.id ?? node.id
    return {
        ...frame,
        'data-edit': '',
        ...(edit.node === id && (!instance || instance.top === node.id) && { 'data-picked': '' }),
        ...(edit.over?.id === id && (!instance || instance.top === node.id) && { 'data-over': edit.over.place }),
        onClick: (event) => { event.stopPropagation(); event.preventDefault(); edit.onNode(id) },
        ...(edit.drag && {
            draggable: true,
            onDragStart: (event) => { event.stopPropagation(); edit.drag.start(event, id) },
            onDragOver: (event) => { event.stopPropagation(); edit.drag.over(event, id, !instance && holders.has(node.type)) },
            onDrop: (event) => { event.stopPropagation(); event.preventDefault(); edit.drag.drop() },
            onDragEnd: edit.drag.end,
        }),
    }
}

const Ghost = ({ children }) => useContext(EditContext) ? <span className="italic opacity-60">{children}</span> : null

const Stars = ({ value }) => (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} style={{ width: '1em', height: '1em' }} className="text-transparent" fill="currentColor" opacity={Math.round(value) >= star ? 1 : 0.25} color="transparent" />)}
    </span>
)

const Box = ({ node, frame, children }) => {
    const edit = useContext(EditContext)
    const { tag, image, overlay } = node.props || {}
    const Tag = tags.has(tag) ? tag : 'div'
    const empty = edit && !node.children?.length && !image
    return (
        <Tag {...frame} data-empty={empty ? '' : undefined}>
            {image && <Image src={imageUrl(image)} alt="" width={1600} height={900} className="st-n-back" />}
            {image && overlay && <span aria-hidden="true" className="st-n-over" />}
            {children}
        </Tag>
    )
}

const Heading = ({ node, frame }) => {
    const { text, level } = node.props || {}
    const Tag = levels.has(level) ? level : 'h2'
    return text || frame['data-edit'] !== undefined ? <Tag {...frame}>{text ? accent(text) : <Ghost>Heading</Ghost>}</Tag> : null
}
const Text = ({ node, frame }) => node.props?.text || frame['data-edit'] !== undefined ? <p {...frame}>{node.props?.text ? accent(node.props.text) : <Ghost>Text</Ghost>}</p> : null

const Picture = ({ node, frame }) => {
    const { image, alt } = node.props || {}
    if (image) return <div {...frame}><Image src={imageUrl(image)} alt={alt || ''} width={1600} height={1200} /></div>
    if (frame['data-edit'] === undefined) return null
    return <div {...frame} data-empty=""><span className="flex min-h-24 items-center justify-center gap-2 text-sm"><ImagePlusIcon size={18} /> Add a picture</span></div>
}

const Label = ({ icon, side, children }) => <>{side === 'before' && <NodeIcon name={icon} />}{children}{side !== 'before' && <NodeIcon name={icon} />}</>

const Button = ({ node, frame }) => {
    const { text, look, icon, iconSide } = node.props || {}
    const link = useLink(node.props)
    const editing = frame['data-edit'] !== undefined
    if ((!text && !icon && !editing) || (!link && !editing)) return null
    const className = `${frame.className} ${buttonClass(look)}`
    const inside = <Label icon={icon} side={iconSide}>{text || (!icon && <Ghost>Button</Ghost>)}</Label>
    const label = text ? undefined : icon
    if (link?.page) return <Link {...frame} className={className} href={link.href} aria-label={label}>{inside}</Link>
    return <a href={link?.href} onClick={link?.onClick} {...(link?.outside && { target: '_blank', rel: 'noopener noreferrer nofollow' })} {...frame} className={className} aria-label={label}>{inside}</a>
}

const Icon = ({ node, frame }) => {
    const { icon } = node.props || {}
    return icon || frame['data-edit'] !== undefined ? <span {...frame}><NodeIcon name={icon || 'star'} /></span> : null
}
const Divider = ({ frame }) => <hr {...frame} />

const Logo = ({ frame }) => {
    const { store } = useSite()
    if (store.logo) return <span {...frame}><Image src={thumbUrl(store.logo)} alt={store.name} width={160} height={160} /></span>
    return frame['data-edit'] === undefined ? null : <span {...frame}><Ghost>Logo</Ghost></span>
}

const Store = ({ node, frame }) => {
    const { store } = useSite()
    const { field = 'name', level } = node.props || {}
    const Tag = levels.has(level) ? level : 'p'
    const base = `/b/${store.slug}`
    const { rating } = store
    switch (field) {
        case 'email': return store.email ? <a {...frame} href={`mailto:${store.email}`}>{store.email}</a> : null
        case 'phone': return store.contact ? <a {...frame} href={`tel:${store.contact}`}>{store.contact}</a> : null
        case 'address': return store.address ? <p {...frame}>{store.address}</p> : null
        case 'description': return store.description ? <p {...frame}>{store.description}</p> : null
        case 'delivery': return <p {...frame}>{deliveryText(store)}</p>
        case 'returns': return <p {...frame}>{returnText(store)}</p>
        case 'rating': return rating.count ? <p {...frame}><Stars value={rating.average} /> {rating.average} from {rating.count} {rating.count === 1 ? 'review' : 'reviews'}</p> : <p {...frame}><Ghost>The rating shows here with your first review</Ghost></p>
        default: return <Tag {...frame}>{Tag === 'p' ? <Link href={base}>{store.name}</Link> : store.name}</Tag>
    }
}

const Cart = ({ node, frame }) => {
    const { text, look = 'both' } = node.props || {}
    const count = useCartCount()
    return (
        <Link {...frame} href="/cart" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            {look !== 'text' && <ShoppingBagIcon aria-hidden="true" style={{ width: '1.35em', height: '1.35em' }} />}
            {look !== 'icon' && (text || 'Cart')} <span>({count})</span>
        </Link>
    )
}

const Newsletter = ({ node, frame }) => {
    const { sending, done, error, submit } = useSignUp()
    const { placeholder, button } = node.props || {}
    return (
        <form {...frame} onSubmit={submit}>
            <span className="st-n-field">
                <input type="email" name="email" required maxLength={200} aria-label="Email address" placeholder={placeholder || 'Email address'} />
                <button disabled={sending} className="st-button">{button || 'Sign up'}</button>
            </span>
            <span role="status" className="mt-2 block text-[0.9em] empty:hidden">{done ? 'Thank you. You are on the list.' : error}</span>
        </form>
    )
}

// ---- Lists

// Each thing in a list, with the elements inside drawn for it.
const Items = ({ node, items, frame, nested, empty, children }) => {
    if (!items.length) {
        const text = empty || (frame['data-edit'] !== undefined && 'Nothing to show here yet. Shoppers see nothing now.')
        return text ? <div {...frame}><p className="col-span-full py-6 text-center opacity-70">{text}</p></div> : null
    }
    return (
        <div {...frame} data-flow={node.props?.flow} data-empty={!node.children?.length && frame['data-edit'] !== undefined ? '' : undefined}>
            {items.map((item, index) => <Fragment key={item.key}>{children(item, nested, index)}</Fragment>)}
        </div>
    )
}

const Products = ({ node, frame, nested }) => {
    const { live } = useSite()
    const navigate = useNavigate()
    const pathTo = useProductPath()
    const { hasPages, narrowed, change, pageCount } = useListing()
    const products = useProducts(node.props)
    const all = node.props?.source === 'all'
    const open = (event, product) => {
        if (!live || event.defaultPrevented || event.target.closest('a, button, input, select') || window.getSelection()?.toString()) return
        navigate(pathTo(product))
    }
    return (
        <>
            <Items node={node} frame={frame} nested={nested} items={products.map((product) => ({ key: product.id, product }))} empty={node.props?.empty || (all && 'No products match')}>
                {({ product }) => <div className="st-item" data-link={live ? '' : undefined} onClick={(event) => open(event, product)}><Item.Provider value={{ product }}>{nested}</Item.Provider></div>}
            </Items>
            {all && !products.length && narrowed && <p className="text-center"><button type="button" onClick={() => change({ q: '', category: '', sale: '' })} className="st-n-link underline">Show everything</button></p>}
            {/* More products than fit always can be reached. */}
            {all && !hasPages && pageCount > 1 && <div className="st-node st-n-pages"><PageButtons /></div>}
        </>
    )
}

const Categories = ({ node, frame, nested }) => {
    const { store } = useSite()
    const { change, scroll, exists, category } = useListing()
    const items = storeCategories(store).slice(0, node.props?.count ?? 6).map((item) => ({ key: item.name, category: item }))
    const pick = (event, name) => {
        if (frame['data-edit'] !== undefined || !exists) return
        change({ category: name })
        scroll(event.currentTarget)
    }
    return (
        <Items node={node} frame={frame} nested={nested} items={items}>
            {(item) => <button type="button" aria-pressed={item.category.name === category} className="st-item text-left" onClick={(event) => pick(event, item.category.name)}><Item.Provider value={item}>{nested}</Item.Provider></button>}
        </Items>
    )
}

const Reviews = ({ node, frame, nested }) => {
    const { store } = useSite()
    const items = storeReviews(store).filter(({ review }) => review.review.trim()).slice(0, node.props?.count ?? 3).map((item) => ({ key: item.review.id, ...item }))
    return <Items node={node} frame={frame} nested={nested} items={items}>{(item) => <figure className="st-item"><Item.Provider value={item}>{nested}</Item.Provider></figure>}</Items>
}

const Offers = ({ node, frame, nested }) => {
    const { store } = useSite()
    const items = store.offers.slice(0, node.props?.count ?? 3).map((offer) => ({ key: offer.id, offer }))
    return <Items node={node} frame={frame} nested={nested} items={items}>{(item) => <div className="st-item"><Item.Provider value={item}>{nested}</Item.Provider></div>}</Items>
}

// ---- In a product

const ProductImage = ({ node, frame }) => {
    const { product } = useContext(Item)
    const pathTo = useProductPath()
    if (!product) return null
    const [first, second] = product.images
    // The small file is 400 px wide, too small for a picture that fills half a page.
    const large = node.style?.width || node.style?.maxWidth || node.style?.size ? imageUrl : thumbUrl
    return (
        <Link {...frame} href={pathTo(product)} tabIndex={-1} aria-hidden="true" data-sold={product.inStock ? undefined : ''}>
            {first && <Image src={large(first)} alt="" width={800} height={800} />}
            {second && node.props?.second === 'yes' && <Image src={large(second)} alt="" width={800} height={800} className="st-n-second" />}
        </Link>
    )
}
const ProductName = ({ frame }) => {
    const { product } = useContext(Item)
    const pathTo = useProductPath()
    return product && <Link {...frame} href={pathTo(product)}>{product.name}</Link>
}
// The one place in a design with a price. It has no field to change what it says.
const ProductPrice = ({ frame }) => {
    const { product } = useContext(Item)
    if (!product) return null
    return (
        <span {...frame} data-protected="">
            {formatMoney(product.price, product.currency)}
            {product.offer && <s>{formatMoney(product.basePrice, product.currency)}</s>}
            {!product.inStock && <small>Out of stock</small>}
        </span>
    )
}
const ProductBadge = ({ frame }) => {
    const { product } = useContext(Item)
    return product?.offer ? <span {...frame} data-protected="">{offerLabel(product.offer, product.currency)}</span> : null
}
const ProductRating = ({ node, frame }) => {
    const { product } = useContext(Item)
    const average = product ? averageOf(product) : 0
    if (!average) return null
    const { look = 'stars' } = node.props || {}
    return <span {...frame}>{look !== 'number' && <Stars value={average} />}{look === 'number' && <><StarIcon style={{ width: '1em', height: '1em' }} fill="currentColor" /> {average}</>}{look === 'both' && ` ${product.rating.length}`}</span>
}
const ProductCategory = ({ frame }) => <span {...frame}>{useContext(Item).product?.category}</span>
const ProductDescription = ({ frame }) => <p {...frame}>{useContext(Item).product?.description}</p>

const CartButton = ({ node, frame }) => {
    const { product } = useContext(Item)
    return product ? <CartButtonOf node={node} frame={frame} product={product} /> : null
}
const CartButtonOf = ({ node, frame, product }) => {
    const { text, look, icon } = node.props || {}
    const pathTo = useProductPath()
    const { kind, run, count } = useCartAction(product)
    const className = `${frame.className} ${buttonClass(look)}`
    if (kind === 'out') return <button type="button" disabled {...frame} className={className}>Out of stock</button>
    if (kind === 'choose') return <Link {...frame} className={className} href={pathTo(product)} aria-label={`Choose options of ${product.name}`}>Choose options</Link>
    if (kind === 'cart') return <Link {...frame} className={className} href="/cart">View cart ({count})</Link>
    return <button type="button" onClick={run} {...frame} className={className} aria-label={`${text || 'Add to cart'}: ${product.name}`}><Label icon={icon}>{text || 'Add to cart'}</Label></button>
}

// ---- In a category, a review, an offer

const CategoryImage = ({ frame }) => {
    const { category } = useContext(Item)
    return category && <span {...frame} data-cover={category.cover ? '' : undefined}>{category.image && <Image src={thumbUrl(category.image)} alt="" width={400} height={400} />}</span>
}
const CategoryName = ({ frame }) => <span {...frame}>{useContext(Item).category?.name}</span>
const CategoryCount = ({ frame }) => {
    const count = useContext(Item).category?.count
    return <span {...frame}>{count} {count === 1 ? 'product' : 'products'}</span>
}
const Review = ({ node, frame }) => {
    const { review, product } = useContext(Item)
    if (!review) return null
    switch (node.props?.field) {
        case 'author': return <figcaption {...frame}>{review.user.name}</figcaption>
        case 'product': return <span {...frame}>{product.name}</span>
        case 'rating': return <span {...frame}><Stars value={review.rating} /></span>
        case 'date': return <time {...frame} dateTime={review.createdAt} suppressHydrationWarning>{new Date(review.createdAt).toLocaleDateString()}</time>
        default: return <blockquote {...frame}>{review.review}</blockquote>
    }
}
const Offer = ({ node, frame }) => {
    const { store } = useSite()
    const { offer } = useContext(Item)
    if (!offer) return null
    switch (node.props?.field) {
        case 'name': return <span {...frame}>{offer.name}</span>
        case 'product': return <span {...frame}>{offer.productName || 'Everything in store'}</span>
        case 'ends': return <span {...frame} suppressHydrationWarning>{offer.endsAt ? `Until ${new Date(offer.endsAt).toLocaleDateString()}` : ''}</span>
        default: return <span {...frame} data-protected="">{offerLabel(offer, store.currency)}</span>
    }
}

// ---- Finding products

const Search = ({ node, frame }) => {
    const { search } = useListing()
    const { placeholder, button } = node.props || {}
    return (
        <form {...frame} role="search" onSubmit={search.submit}>
            <SearchIcon aria-hidden="true" style={{ width: '1.1em', height: '1.1em' }} className="shrink-0 opacity-60" />
            <input {...search.input} maxLength={80} placeholder={placeholder || 'Search products'} />
            {button && <button className="st-button">{button}</button>}
        </form>
    )
}
const Filter = ({ node, frame }) => {
    const { store } = useSite()
    const { category, change } = useListing()
    const { look = 'chips', all } = node.props || {}
    const names = storeCategories(store).map(({ name }) => name)
    if (names.length < 2) return <div {...frame}><Ghost>Categories show here once your products are in two of them</Ghost></div>
    if (look === 'select') return (
        <label {...frame}><span className="sr-only">Category</span>
            <select value={category} onChange={(event) => change({ category: event.target.value })}>
                <option value="">{all || 'All'}</option>
                {names.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
        </label>
    )
    return (
        <div {...frame} data-look={look} role="group" aria-label="Category">
            {['', ...names].map((name) => <button key={name} type="button" aria-pressed={name === category} onClick={() => change({ category: name })} className={look === 'list' ? 'st-n-link' : 'st-chip'}>{name || all || 'All'}</button>)}
        </div>
    )
}
const Sale = ({ node, frame }) => {
    const { sale, change } = useListing()
    return <label {...frame}><input type="checkbox" checked={Boolean(sale)} onChange={(event) => change({ sale: event.target.checked ? '1' : '' })} /> {node.props?.text || 'Only on offer'}</label>
}
const Sort = ({ frame }) => {
    const { sort, change } = useListing()
    return (
        <label {...frame}><span className="sr-only">Sort by</span>
            <select value={Object.hasOwn(sorts, sort) ? sort : 'top'} onChange={(event) => change({ sort: event.target.value })}>
                {Object.entries(sorts).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
            </select>
        </label>
    )
}
const Count = ({ frame }) => {
    const { total } = useListing()
    return <p {...frame} role="status">{total} {total === 1 ? 'product' : 'products'}</p>
}
const PageButtons = () => {
    const { page, pageCount, turn, scroll } = useListing()
    const go = (event, number) => {
        turn(number)
        scroll(event.currentTarget)
    }
    return (
        <nav aria-label="Pages of products">
            <button type="button" aria-label="Previous page" disabled={page === 1} onClick={(event) => go(event, page - 1)} className="st-chip"><ArrowLeftIcon size={16} /></button>
            {pageNumbers(page, pageCount).map((number, index) => number
                ? <button key={index} type="button" aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined} aria-pressed={number === page} onClick={(event) => go(event, number)} className="st-chip">{number}</button>
                : <span key={index} aria-hidden="true">…</span>)}
            <button type="button" aria-label="Next page" disabled={page === pageCount} onClick={(event) => go(event, page + 1)} className="st-chip"><ArrowRightIcon size={16} /></button>
        </nav>
    )
}
const Pages = ({ frame }) => {
    const { pageCount } = useListing()
    if (pageCount < 2) return frame['data-edit'] === undefined ? null : <div {...frame}><Ghost>Page numbers show here once there is more than one page</Ghost></div>
    return <div {...frame}><PageButtons /></div>
}

const drawn = {
    box: Box, heading: Heading, text: Text, image: Picture, button: Button, icon: Icon, divider: Divider, logo: Logo, store: Store, cart: Cart, newsletter: Newsletter,
    products: Products, 'product-image': ProductImage, 'product-name': ProductName, 'product-price': ProductPrice, 'product-badge': ProductBadge, 'product-rating': ProductRating,
    'product-category': ProductCategory, 'product-description': ProductDescription, 'cart-button': CartButton,
    search: Search, filter: Filter, sale: Sale, sort: Sort, count: Count, pages: Pages,
    categories: Categories, 'category-image': CategoryImage, 'category-name': CategoryName, 'category-count': CategoryCount, reviews: Reviews, review: Review, offers: Offers, offer: Offer,
}

// A component, with the texts and pictures of this instance in it.
const Component = ({ node }) => {
    const { page } = useSite()
    const edit = useContext(EditContext)
    const outer = useContext(Instance)
    const id = node.props?.component
    const component = Object.hasOwn(page.components || {}, id ?? '') ? page.components[id] : null
    if (!component) return edit ? <div {...{ 'data-edit': '', className: 'st-node', 'data-empty': '', onClick: (event) => { event.stopPropagation(); edit.onNode(node.id) } }}><Ghost>Choose a component</Ghost></div> : null
    if (outer?.open.includes(id)) return null
    return (
        <Instance.Provider value={{ id: outer?.id ?? node.id, top: outer?.top ?? component.node.id, values: node.props.values || {}, open: [...(outer?.open || []), id] }}>
            <Node node={component.node} />
        </Instance.Provider>
    )
}

const Drawn = ({ node }) => {
    const instance = useContext(Instance)
    const value = instance && Object.hasOwn(instance.values, node.id) ? instance.values[node.id] : undefined
    const own = value ? { ...node, props: { ...node.props, [node.type === 'image' || node.type === 'box' ? 'image' : 'text']: value } } : node
    const frame = useFrame(node)
    const Element = drawn[node.type]
    const nested = node.children?.map((child) => <Node key={child.id} node={child} />)
    if (node.type === 'box') return <Box node={own} frame={frame}>{nested}</Box>
    return <Element node={own} frame={frame} nested={nested} />
}

const Conditional = ({ node, children }) => {
    const { product } = useContext(Item)
    const edit = useContext(EditContext)
    // The editor shows all of it, or there would be nothing to click.
    return useShown(node.props.show, product) || edit ? children : null
}

// An element this version does not know draws nothing.
const Node = ({ node }) => {
    if (node.type !== 'component' && !Object.hasOwn(drawn, node.type)) return null
    const element = node.type === 'component' ? <Component node={node} /> : <Drawn node={node} />
    return node.props?.show ? <Conditional node={node}>{element}</Conditional> : element
}

const FreeSection = ({ section }) => {
    const edit = useContext(EditContext)
    if (!section.nodes?.length) return edit && <p data-section-end="" onDragOver={(event) => edit.drag?.over(event, section.id, true, true)} onDrop={(event) => { event.preventDefault(); edit.drag?.drop() }} className="px-6 py-16 text-center text-sm italic opacity-60">An empty section. Add an element to it.</p>
    return section.nodes.map((node) => <Node key={node.id} node={node} />)
}

export default FreeSection
