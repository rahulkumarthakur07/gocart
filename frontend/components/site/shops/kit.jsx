'use client'
import { createContext, useContext, useState } from "react"
import Image from "next/image"
import { ArrowRightIcon, ArrowUpRightIcon, BanknoteIcon, CheckIcon, ImagePlusIcon, PlusIcon, RotateCcwIcon, SearchIcon, TruckIcon } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import Link from "@/components/Link"
import ViewLocation from "@/components/ViewLocation"
import { addToCart } from "@/lib/features/cart/cartSlice"
import { imageUrl, thumbUrl } from "@/lib/images"
import { formatMoney, offerLabel } from "@/lib/money"
import { pickedProducts, storeCategories, storeValue, topProducts } from "@/lib/site"
import { EditContext, Text, useSelect } from "../parts"
import { Field, Go, Product, Paged as ThemePaged, Stars as ThemeStars, averageOf, menu, storeReviews, useSignUp, useSite } from "../theme"

// The pieces the six shop themes are made of: Stride, Blocks, Notch, Bloom, Market and Drop. They
// have the same markup, and shops.css draws them in each theme's own colors and shapes.

// { theme, Card, FilterSide }: what the pages take from the theme they are shown in.
export const Shop = createContext(null)

export const day = (date) => new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })
export const count = (number, one, many = `${one}s`) => `${number} ${number === 1 ? one : many}`
export const starred = (value) => value.split(/\*([^*]+)\*/).map((part, index) => index % 2 ? <em key={index}>{part}</em> : part)

// ---- Store, menu and cart

export const Logo = () => {
    const { store, page, view } = useSite()
    const Name = view.name !== 'home' || page.sections.some(({ type }) => type.endsWith('-hero')) ? 'span' : 'h1'
    return (
        <Go to={{ name: 'home' }} className="logo">
            {store.logo && <Image src={thumbUrl(store.logo)} alt="" width={80} height={80} />}
            <Name>{store.name}</Name>
        </Go>
    )
}

export const Links = () => {
    const { view } = useSite()
    return menu.map(([name, label]) => <Go key={name} to={{ name }} aria-current={view.name === name ? 'page' : undefined}>{label}</Go>)
}

// The number in the cart. A preview has none.
export const InCart = () => {
    const { live } = useSite()
    const total = useSelector((state) => state.cart.total)
    return live && total > 0 ? <b className="number">{total}</b> : null
}

export const SearchBox = () => {
    const { view, go } = useSite()
    const edit = useContext(EditContext)
    const q = view.name === 'products' ? view.params.q || '' : ''
    const submit = (event) => {
        event.preventDefault()
        if (!edit) go({ name: 'products', params: { q: new FormData(event.currentTarget).get('q').trim() } })
    }
    return (
        <form role="search" onSubmit={submit} className="search">
            <SearchIcon size={20} />
            <input key={q} type="search" name="q" defaultValue={q} aria-label="Search products" placeholder="Search products" className="field" />
        </form>
    )
}

// ---- Products

export const Stars = (props) => <ThemeStars on="star-on" off="star-off" {...props} />

export const Rate = ({ product }) => {
    const average = averageOf(product)
    return average > 0 && <span className="rate"><Stars value={average} size={15} /><small>{average.toFixed(1)} ({product.rating.length})</small></span>
}

export const Price = ({ product }) => (
    <span className="price">
        <b>{formatMoney(product.price, product.currency)}</b>
        {product.offer && <s>{formatMoney(product.basePrice, product.currency)}</s>}
    </span>
)

export const Badge = ({ product }) => !product.inStock ? <span className="badge out">Sold out</span>
    : product.offer ? <span className="badge">{offerLabel(product.offer, product.currency)}</span> : null

export const Shot = ({ product }) => (
    <Go to={{ name: 'product', id: product.id }} aria-hidden="true" tabIndex={-1} className={product.inStock ? 'inside' : 'inside faded'}>
        <Product src={product.images[0]} size={500} />
    </Go>
)

export const Name = ({ product }) => <h3><Go to={{ name: 'product', id: product.id }}>{product.name}</Go></h3>

function useAdd(product) {
    const { live } = useSite()
    const dispatch = useDispatch()
    const inCart = useSelector((state) => state.cart.cartItems[product.id]) || 0
    return {
        inCart: live ? inCart : 0,
        full: inCart >= product.quantity,
        add: () => live && dispatch(addToCart({ key: product.id })),
        // Colors and sizes are chosen on the product page.
        choose: product.variants.length > 0,
    }
}

// The small round or square button on a card.
export const Quick = ({ product, icon: Icon = PlusIcon }) => {
    const { inCart, full, add, choose } = useAdd(product)
    if (!product.inStock || choose) return <Go to={{ name: 'product', id: product.id }} aria-label={`See ${product.name}`} className="quick"><ArrowUpRightIcon size={20} /></Go>
    return (
        <button type="button" onClick={add} disabled={full} aria-label={inCart ? `${product.name}: ${inCart} in cart, add one more` : `Add ${product.name} to cart`} className="quick">
            {inCart ? <><CheckIcon size={14} />{inCart}</> : <Icon size={20} />}
        </button>
    )
}

export const AddButton = ({ product, children = 'Add to cart' }) => {
    const { inCart, full, add, choose } = useAdd(product)
    if (!product.inStock) return <Go to={{ name: 'product', id: product.id }} className="btn quiet">Sold out</Go>
    if (choose) return <Go to={{ name: 'product', id: product.id }} className="btn">Choose</Go>
    return <button type="button" onClick={add} disabled={full} aria-label={`Add ${product.name} to cart`} className="btn">{inCart ? `${inCart} in cart` : children}</button>
}

// Pictures in a row for a finger, or with the two arrows.
export const Cards = ({ products }) => {
    const { Card } = useContext(Shop)
    return <div className="items">{products.map((product, index) => <Card key={product.id} product={product} index={index} />)}</div>
}

export const Paged = (props) => <ThemePaged look={{ nav: 'pages', button: 'turn', on: 'on', off: '' }} {...props} />

export const Empty = ({ children }) => <div className="empty">{children}</div>

// What the editor says where shoppers see nothing.
export const Note = ({ children }) => useContext(EditContext) && <p className="wrap note-edit">{children}</p>

// ---- Pictures

// A picture of the vendor's own fills its place. That of a product stands inside it.
export const Art = ({ section, name = 'image', src, cover, priority, alt = '' }) => {
    const select = useSelect(section, name)
    const chosen = section.props[name]
    const shown = imageUrl(chosen || src)
    if (!shown) return select ? <span role="button" tabIndex={0} onClick={select} className="add-image"><ImagePlusIcon size={18} /> Add an image</span> : null
    return <Image src={shown} alt={alt} width={1200} height={1200} priority={priority} onClick={select || undefined} className={chosen || cover ? 'fills' : 'stands'} />
}

export const CategoryPicture = ({ category }) => category.image && <Image src={category.cover ? imageUrl(category.image) : thumbUrl(category.image)} alt="" width={500} height={500} className={category.cover ? 'fills' : 'stands'} />

// A button of the page: its label is the vendor's, and without one there is none.
export const Button = ({ section, name = 'button', to, className = 'btn', children }) => {
    const edit = useContext(EditContext)
    const select = useSelect(section, name)
    const label = section.props[name]
    if (!label && !edit) return null
    return <Go to={to} onClick={select || undefined} className={className}>{label ? <span>{label}</span> : <span className="unset">Button</span>}{children}</Go>
}

export const Title = ({ section, name = 'heading', as = 'h2', ...props }) => <Field as={as} section={section} name={name} placeholder="Heading" render={starred} {...props} />

// ---- Sections

export const useProducts = (section, size = 8) => {
    const { store } = useSite()
    const picked = pickedProducts(store, section.props.products)
    return picked.length ? picked : topProducts(store.products).slice(0, size)
}

export const SeeAll = ({ name = 'products', children = 'See all' }) => <Go to={{ name }} className="see-all">{children} <ArrowRightIcon size={20} /></Go>

export const Products = ({ section }) => {
    const { store } = useSite()
    const select = useSelect(section, 'products')
    const products = useProducts(section)
    if (!store.products.length) return <div className="wrap part"><Title section={section} /><Empty>New products are on their way.</Empty></div>
    return (
        <div className="wrap part">
            <div className="see"><Title section={section} />{store.products.length > products.length && <SeeAll>{`See all ${store.products.length}`}</SeeAll>}</div>
            <PickNote section={section} select={select} />
            <Cards products={products} />
        </div>
    )
}

export const PickNote = ({ section, select }) => select && !section.props.products?.length && <button type="button" onClick={select} className="pick">Pick the products yourself. These are your best ones.</button>

export const icons = [BanknoteIcon, TruckIcon, RotateCcwIcon]
export const PromiseList = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    // What the store has stands in for a promise only while the vendor has not named one.
    const items = [1, 2, 3].map((number) => ({ number, written: section.props[`title${number}`] }))
        .filter(({ number, written }) => written || edit || number === 2 || (number === 3 && store.returnDays))
    return (
        <ul className="promises" data-count={items.length}>
            {items.map(({ number, written }) => {
                const Icon = icons[number - 1]
                return (
                    <li key={number}>
                        <Icon size={28} strokeWidth={1.6} />
                        <div>
                            <Field as="b" section={section} name={`title${number}`} placeholder={`Promise ${number}`} />
                            {written ? <Text as="span" section={section} name={`text${number}`} placeholder="Text" /> : <Field as="span" section={section} name={`text${number}`} placeholder="Text" />}
                        </div>
                    </li>
                )
            })}
        </ul>
    )
}
export const Promises = ({ section }) => <div className="wrap part"><PromiseList section={section} /></div>

export const Review = ({ review, product, full }) => (
    <figure className="review">
        <Stars value={review.rating} size={16} />
        {review.review.trim() && <blockquote className={full ? '' : 'line-clamp-6'}>{review.review}</blockquote>}
        <figcaption>
            <b>{review.user.name}</b>
            <span>{new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}{product && <>, bought <Go to={{ name: 'product', id: product.id }}>{product.name}</Go></>}</span>
        </figcaption>
        {full && review.reply && <p className="reply"><b>The store replied:</b> {review.reply}</p>}
    </figure>
)

export const Reviews = ({ section }) => {
    const { store } = useSite()
    const reviews = storeReviews(store).filter(({ review }) => review.review.trim()).slice(0, 6)
    if (!reviews.length) return <Note>Reviews show here once customers write them.</Note>
    return (
        <div className="wrap part">
            <div className="see"><Title section={section} />{store.rating.count > reviews.length && <SeeAll name="reviews">{`All ${store.rating.count}`}</SeeAll>}</div>
            <div className="reviews home-reviews" data-count={reviews.length}>{reviews.map(({ review, product }) => <Review key={review.id} review={review} product={product} />)}</div>
        </div>
    )
}

export const useCategories = (size) => storeCategories(useSite().store).slice(0, size)
export const toCategory = ({ name }) => ({ name: 'products', params: { category: name } })
export const NoCategories = () => <Note>Your categories show here once you have products.</Note>

// Whether shoppers would see nothing here: not one of the fields has a value. The editor shows
// the empty fields.
export const useBare = (section, ...names) => {
    const { store } = useSite()
    return !useContext(EditContext) && !names.some((name) => section.props[name] || storeValue(store, section.type, name))
}

// ---- Footer

export const SignUp = ({ section }) => {
    const select = useSelect(section, 'button')
    const { submit, sending, done, error } = useSignUp()
    return (
        <div className="sign-up">
            <Title section={section} as="h2" />
            <Field section={section} name="text" placeholder="Text" />
            <form onSubmit={submit}>
                <input type="email" name="email" required maxLength={200} autoComplete="email" aria-label="Email address" placeholder="Your email address" className="field" />
                <button disabled={sending} onClick={select || undefined} className="btn">{section.props.button || 'Sign up'}</button>
            </form>
            <p role="status">{done ? 'Thanks, you are on the list.' : error}</p>
        </div>
    )
}

export const Contact = () => {
    const { store } = useSite()
    return (
        <address>
            <span>{store.address}</span>
            <a href={`mailto:${store.email}`}>{store.email}</a>
            <a href={`tel:${store.contact}`}>{store.contact}</a>
            {store.location && <ViewLocation store={store} className="place" />}
        </address>
    )
}

export const About = () => {
    const { store } = useSite()
    return <div className="about"><p className="store-name">{store.name}</p>{store.description && <p className="line-clamp-4">{store.description}</p>}</div>
}

export const FooterLinks = () => <nav aria-label="Pages"><Links /><Link href="/orders">My orders</Link></nav>

// Moves a row of cards by one screen.
export function useSlider() {
    const [row, setRow] = useState(null)
    const move = (by) => row?.scrollBy({ left: by * row.clientWidth * 0.8, behavior: 'smooth' })
    return { ref: setRow, back: () => move(-1), next: () => move(1) }
}
