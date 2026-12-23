'use client'
import { useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { SearchIcon, Trash2Icon } from "lucide-react"
import Counter from "@/components/Counter"
import OrderSummary from "@/components/OrderSummary"
import ProductImage from "@/components/ProductImage"
import { issueText, useCartQuote } from "@/lib/cart-quote"
import { addToCart, deleteItemFromCart } from "@/lib/features/cart/cartSlice"
import { deliveryText } from "@/lib/delivery"
import { returnText } from "@/lib/returns"
import { formatMoney, offerLabel } from "@/lib/money"
import { optionText } from "@/lib/options"
import { useProductOptions } from "@/lib/product-options"
import { searchProducts, storeCategories, topProducts } from "@/lib/site"
import { Arrow, CardGrid, Empty, Go, Paged, Price, Product, Review, Stars, averageOf, darkButton, display, h2, pathOf, pastel, press, storeReviews, tab, tiles, title, useSite, violet, wrap } from "./playful-shared"
import { CartSkeleton } from "./PlayfulSkeleton"

// The pages of a Playful store besides its home page. They hold no text of the vendor's own.

const Heading = ({ children, text }) => (
    <div>
        <h1 className={h2}>{violet(children)}</h1>
        {text && <p className="mt-4 text-play-ink/60">{text}</p>}
    </div>
)

const sorts = {
    top: ['Recommended', () => 0],
    new: ['Newest', (a, b) => new Date(b.createdAt) - new Date(a.createdAt)],
    low: ['Price: low to high', (a, b) => a.price - b.price],
    high: ['Price: high to low', (a, b) => b.price - a.price],
    rated: ['Best rated', (a, b) => averageOf(b) - averageOf(a)],
}

// Everything that narrows the list is in the address, so it can be shared and "back" works.
export const ProductsPage = () => {
    const { store, view, setParams } = useSite()
    const { q = '', category = '', sort = 'top', sale = '' } = view.params
    const [typed, setTyped] = useState(q)
    useEffect(() => setTyped(q), [q])

    const change = (params) => setParams({ q: typed.trim(), category, sort, sale, ...params })
    const products = searchProducts(topProducts(store.products), typed)
        .filter((product) => (!category || product.category === category) && (!sale || product.offer))
        .sort((sorts[sort] || sorts.top)[1])
    // A search that is still being typed starts at the first page.
    const params = typed.trim() === q ? view.params : { ...view.params, q: typed.trim(), page: '' }
    const chip = (on) => `${tab} ${on ? 'bg-play-ink text-white' : 'bg-white text-play-ink hover:text-play-violet'}`

    return (
        <div className={`${wrap} pb-24 pt-8`}>
            <Heading text={`${products.length} ${products.length === 1 ? 'product' : 'products'}`}>{category ? `*${category}*` : 'All *products*'}</Heading>
            <div className="mt-8 flex flex-wrap gap-3">
                <form role="search" onSubmit={(e) => { e.preventDefault(); change({}) }} className="relative min-w-0 flex-1 basis-64">
                    <SearchIcon size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-play-ink/40" />
                    <input type="search" aria-label="Search products" placeholder="Search products" value={typed} onChange={(e) => setTyped(e.target.value)} onBlur={() => typed.trim() !== q && change({})} className="h-12 w-full rounded-full bg-white pl-12 pr-5 text-play-ink outline-none focus:ring-2 focus:ring-play-violet" />
                </form>
                <select aria-label="Sort by" value={sort} onChange={(e) => change({ sort: e.target.value })} className={`${display.className} h-12 rounded-full border-r-16 border-transparent bg-white pl-5 font-medium text-play-ink outline-none focus:ring-2 focus:ring-play-violet`}>
                    {Object.entries(sorts).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
                </select>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" aria-pressed={!category} onClick={() => change({ category: '' })} className={chip(!category)}>All</button>
                {storeCategories(store).map(({ name }) => <button key={name} type="button" aria-pressed={category === name} onClick={() => change({ category: name })} className={chip(category === name)}>{name}</button>)}
                {store.products.some(({ offer }) => offer) && <button type="button" aria-pressed={Boolean(sale)} onClick={() => change({ sale: sale ? '' : '1' })} className={chip(sale)}>On offer</button>}
            </div>
            {products.length ? <Paged items={products} size={12} label="Pages of products" params={params}>{(shown) => <CardGrid products={shown} />}</Paged> : (
                <Empty>
                    <p>{store.products.length ? 'No products match your search.' : 'This store has no products yet'}</p>
                    {store.products.length > 0 && <button type="button" onClick={() => { setTyped(''); setParams({}) }} className="mt-3 font-semibold text-play-violet hover:underline">Show all products</button>}
                </Empty>
            )}
        </div>
    )
}

export const OffersPage = () => {
    const { store } = useSite()
    const onOffer = topProducts(store.products).filter(({ offer }) => offer)
    return (
        <div className={`${wrap} pb-24 pt-8`}>
            <Heading text={store.offers.length ? 'The lower price is already on the product. No code needed.' : null}>{'Offers *right now*'}</Heading>
            {!store.offers.length ? (
                <Empty>
                    <p>There are no offers running at the moment.</p>
                    <Go to={{ name: 'products' }} className="mt-3 inline-block font-semibold text-play-violet hover:underline">See all products</Go>
                </Empty>
            ) : (
                <>
                    <Paged items={store.offers} size={6} label="Pages of offers" param="offers">{(shown) => <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {shown.map((offer, index) => {
                            const product = store.products.find(({ id }) => id === offer.productId)
                            return (
                                <Go key={offer.id} to={product ? { name: 'product', id: product.id } : { name: 'products', params: { sale: '1' } }} className={`${press} relative flex min-h-60 flex-col items-start overflow-hidden rounded-[2rem] p-7 ${pastel[(index + 3) % pastel.length]}`}>
                                    <span className={`${title} text-5xl`}>{offerLabel(offer, store.currency)}</span>
                                    <span className={`${display.className} mt-3 max-w-[60%] text-lg font-semibold text-play-ink`}>{offer.productName || 'Everything in store'}</span>
                                    <span className="mt-1 max-w-[60%] text-sm text-play-ink/70">{offer.name}</span>
                                    <span className="mt-auto rounded-full bg-white px-4 py-2 text-sm font-medium text-play-ink">Until {new Date(offer.endsAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}</span>
                                    <Product src={(product || onOffer[0])?.images[0]} className="absolute -bottom-2 right-3 h-[70%] w-[40%]" />
                                </Go>
                            )
                        })}
                    </div>}</Paged>
                    {onOffer.length > 0 && <><h2 className={`${title} mt-16 text-3xl sm:text-4xl`}>Products on offer</h2><Paged items={onOffer} size={12} label="Pages of products on offer">{(shown) => <CardGrid products={shown} />}</Paged></>}
                </>
            )}
        </div>
    )
}

export const ReviewsPage = () => {
    const { store } = useSite()
    const reviews = storeReviews(store)
    return (
        <div className={`${wrap} pb-24 pt-8`}>
            <div className="flex flex-wrap items-end justify-between gap-6">
                <Heading>{'What customers *say*'}</Heading>
                {reviews.length > 0 && (
                    <div className="flex items-center gap-4">
                        <p className={`${title} text-6xl`}>{store.rating.average.toFixed(1)}</p>
                        <div className="space-y-1.5"><Stars value={store.rating.average} size={18} /><p className="text-sm text-play-ink/60">from {store.rating.count} {store.rating.count === 1 ? 'review' : 'reviews'}</p></div>
                    </div>
                )}
            </div>
            {reviews.length ? (
                <Paged items={reviews} size={9} label="Pages of reviews">{(shown) => <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {shown.map(({ review, product }, index) => <Review key={review.id} reply review={review} product={product} color={['bg-play-yellow', 'bg-play-lilac', 'bg-play-peach'][index % 3]} />)}
                </div>}</Paged>
            ) : <Empty>No reviews yet. Customers can write one after their order arrives.</Empty>}
        </div>
    )
}

const factLabels = { brand: 'Brand', material: 'Material', weight: 'Weight', dimensions: 'Dimensions', care: 'Care', inTheBox: "What's in the box" }

const Details = ({ product }) => {
    const { store, live } = useSite()
    const dispatch = useDispatch()
    const { colors, sizes, hasOptions, stockOf, colorId, color, pickColor, size, setSize, images, mainImage, setMainImage, needsSize, key, inCart, available, inStock } = useProductOptions(product)
    const average = averageOf(product)
    const facts = Object.entries(factLabels).filter(([name]) => product.details?.[name])
    const tile = tiles[Math.max(0, storeCategories(store).findIndex(({ name }) => name === product.category)) % 4]

    return (
        <div className="mt-6 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
                <div className={`flex aspect-square items-center justify-center overflow-hidden rounded-[2.5rem] ${tile}`}>
                    <ProductImage full src={mainImage} alt={product.name} width={900} height={900} className="h-[72%] w-[72%] object-contain" />
                </div>
                {images.length > 1 && (
                    <div className="mt-4 flex flex-wrap gap-3">
                        {images.map((image, index) => (
                            <button key={image} type="button" aria-label={`Picture ${index + 1}`} aria-pressed={image === mainImage} onClick={() => setMainImage(image)} className={`${press} flex size-20 items-center justify-center rounded-2xl border-[1.5px] bg-white ${image === mainImage ? 'border-play-ink' : 'border-transparent'}`}>
                                <Product src={image} className="size-14" />
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <div className="text-play-ink">
                <Go to={{ name: 'products', params: { category: product.category } }} className={`${display.className} inline-block rounded-full border-[1.5px] border-play-ink bg-play-lilac px-4 py-1.5 text-sm font-semibold`}>{product.category}</Go>
                <h1 className={`${title} mt-5 text-4xl leading-tight sm:text-5xl`}>{product.name}</h1>
                <p className="mt-4 flex items-center gap-3 text-sm text-play-ink/60">{average > 0 ? <><Stars value={average} size={16} /> {average.toFixed(1)} from {product.rating.length} {product.rating.length === 1 ? 'review' : 'reviews'}</> : 'No reviews yet'}</p>
                <Price product={product} className="mt-6 text-4xl" />
                <p className="mt-3 text-sm text-play-ink/60">{deliveryText(store)}. {returnText(store)}.</p>
                {product.offer && <p className="mt-3 inline-block rounded-full bg-play-pink px-4 py-1.5 text-sm font-medium">{product.offer.name}: {offerLabel(product.offer, product.currency)} until {new Date(product.offer.endsAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>}
                {colors.length > 0 && (
                    <div className="mt-7">
                        <p className="text-sm text-play-ink/60">Color: <span className="font-semibold text-play-ink">{color?.name}</span></p>
                        <div className="mt-3 flex flex-wrap gap-3">
                            {colors.map((item) => <button key={item.id} type="button" title={item.name} aria-label={item.name} aria-pressed={item.id === colorId} onClick={() => pickColor(item)} style={{ backgroundColor: item.hex }} className={`${press} size-10 rounded-full border border-play-ink/20 ring-offset-2 ring-offset-play-cream ${item.id === colorId ? 'ring-2 ring-play-ink' : 'hover:ring-2 hover:ring-play-ink/30'}`} />)}
                        </div>
                    </div>
                )}
                {sizes.length > 0 && (
                    <div className="mt-7">
                        <p className="text-sm text-play-ink/60">Size{size && <>: <span className="font-semibold text-play-ink">{size}</span></>}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {sizes.map((item) => <button key={item} type="button" aria-pressed={item === size} disabled={!stockOf(colorId, item)} onClick={() => setSize(item)} className={`${tab} disabled:line-through disabled:opacity-40 ${item === size ? 'bg-play-ink text-white' : 'bg-white enabled:hover:text-play-violet'}`}>{item}</button>)}
                        </div>
                    </div>
                )}
                {!inStock ? <p className="mt-6 text-sm text-play-ink/60">{hasOptions && product.inStock ? 'This option is sold out' : 'Sold out'}</p>
                    : !needsSize && available <= 5 && <p className="mt-6 text-sm text-play-ink/60">Only {available} left</p>}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                    {live && inCart > 0 ? (
                        <>
                            <div className="rounded-full bg-white p-1.5 [&>div]:rounded-full [&>div]:border-0"><Counter itemKey={key} max={available} /></div>
                            <Go to={{ name: 'cart' }} className={darkButton}>View cart <Arrow /></Go>
                        </>
                    ) : (
                        <button type="button" disabled={!inStock || needsSize} onClick={() => live && dispatch(addToCart({ key }))} className={`${darkButton} disabled:opacity-40`}>{!inStock ? 'Sold out' : needsSize ? 'Choose a size' : 'Add to cart'} <Arrow /></button>
                    )}
                </div>
                <div className="mt-10 rounded-[2rem] bg-white p-7">
                    <h2 className={`${title} text-2xl`}>About this product</h2>
                    <p className="mt-3 whitespace-pre-line break-words leading-relaxed text-play-ink/75">{product.description}</p>
                    {facts.length > 0 && (
                        <dl className="mt-5 divide-y divide-play-ink/10 border-t border-play-ink/10 text-sm">
                            {facts.map(([name, label]) => <div key={name} className="flex gap-6 py-3"><dt className="w-32 shrink-0 text-play-ink/50">{label}</dt><dd className="min-w-0 break-words">{product.details[name]}</dd></div>)}
                        </dl>
                    )}
                </div>
            </div>
        </div>
    )
}

export const ProductPage = () => {
    const { store, view } = useSite()
    const product = store.products.find(({ id }) => id === view.id)
    if (!product) return <div className={wrap}><Empty>This product is not available</Empty></div>
    const others = topProducts(store.products).filter(({ id }) => id !== product.id)
    // The same category first.
    const related = [...others.filter(({ category }) => category === product.category), ...others.filter(({ category }) => category !== product.category)].slice(0, 4)
    return (
        <div className={`${wrap} pb-24 pt-6`}>
            <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-play-ink/50 [&_a:hover]:text-play-violet">
                <Go to={{ name: 'home' }}>Home</Go> / <Go to={{ name: 'products' }}>Products</Go> / <span className="text-play-ink">{product.name}</span>
            </nav>
            <Details key={product.id} product={product} />
            {product.rating.length > 0 && (
                <div className="mt-20">
                    <h2 className={`${title} text-3xl sm:text-4xl`}>Reviews</h2>
                    <Paged items={product.rating} size={6} label="Pages of reviews">{(shown) => <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{shown.map((review, index) => <Review key={review.id} reply review={review} color={['bg-play-yellow', 'bg-play-lilac', 'bg-play-peach'][index % 3]} />)}</div>}</Paged>
                </div>
            )}
            {related.length > 0 && <div className="mt-20"><h2 className={`${title} text-3xl sm:text-4xl`}>You may also like</h2><CardGrid products={related} /></div>}
        </div>
    )
}

const field = "rounded-full border border-transparent bg-play-cream px-5 text-sm text-play-ink placeholder:text-play-ink/40 focus:border-play-violet"
const wideButton = `${display.className} rounded-full bg-play-ink py-4 text-base font-semibold hover:bg-play-violet`

const summaryLook = {
    box: 'rounded-[2rem] bg-white lg:max-w-none',
    heading: `${title} text-2xl`,
    select: `${field} h-12`,
    coupon: `${field} h-11 min-w-0`,
    apply: `${display.className} rounded-full bg-play-ink px-5 font-semibold hover:bg-play-violet`,
    button: wideButton,
    address: {
        overlay: 'items-start overflow-y-auto bg-play-ink/50 p-4 sm:items-center',
        box: 'relative my-auto max-w-lg gap-3 rounded-[2.5rem] bg-white p-6 pt-8 sm:p-10',
        heading: `${title} mb-3 pr-10 text-3xl sm:text-4xl`,
        accent: 'text-play-violet',
        field: `${field} h-13`,
        phone: 'h-13 rounded-full border border-transparent bg-play-cream text-sm focus-within:border-play-violet',
        button: `${wideButton} mt-3`,
    },
}

const LiveCart = () => {
    const { store } = useSite()
    const dispatch = useDispatch()
    const { quote, failed, fetchQuote, applyCoupon, removeCoupon } = useCartQuote()

    if (failed) return <Empty>Could not load your cart. Reload the page to try again.</Empty>
    if (!quote) return <CartSkeleton />
    if (!quote.items.length) return (
        <Empty>
            <p>Your cart is empty.</p>
            <Go to={{ name: 'products' }} className={`${darkButton} mt-6`}>See products <Arrow /></Go>
        </Empty>
    )
    return (
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
            <ul className="space-y-4">
                {quote.items.map((item, index) => {
                    // A shopper has one cart for all stores on Yetiwize.
                    const other = item.store.id !== store.id
                    const name = <span className={`${display.className} text-lg font-semibold text-play-ink`}>{item.name}</span>
                    return (
                        <li key={item.key} className="flex flex-wrap items-center gap-4 rounded-[1.75rem] bg-white p-3 pr-5">
                            <span className={`flex size-24 shrink-0 items-center justify-center rounded-3xl ${tiles[index % 4]}`}><Product src={item.variant?.image || item.images[0]} className="size-16" /></span>
                            <div className="min-w-0 flex-1 basis-40">
                                {other ? name : <Go to={{ name: 'product', id: item.id }} className="hover:underline">{name}</Go>}
                                <p className="text-sm text-play-ink/50">{optionText(item.variant) || item.category}{other && ` • from ${item.store.name}`}</p>
                                <p className="mt-1 text-sm text-play-ink/70">{formatMoney(item.price, item.currency)} each</p>
                                {item.issue && <p className="mt-1 text-sm font-medium text-red-600">{issueText[item.issue](item)}</p>}
                            </div>
                            <div className="rounded-full bg-play-cream px-1 [&>div]:border-0"><Counter itemKey={item.key} max={item.availableQuantity} /></div>
                            <p className={`${title} min-w-20 text-right text-xl`}>{formatMoney(item.price * item.quantity, item.currency)}</p>
                            <button type="button" aria-label={`Remove ${item.name}`} onClick={() => dispatch(deleteItemFromCart({ key: item.key }))} className={`${press} rounded-full p-2.5 text-play-ink/50 hover:bg-red-50 hover:text-red-600`}><Trash2Icon size={18} /></button>
                        </li>
                    )
                })}
            </ul>
            <OrderSummary quote={quote} applyCoupon={applyCoupon} removeCoupon={removeCoupon} refresh={fetchQuote} cartPath={pathOf(store, { name: 'cart' })} look={summaryLook} />
        </div>
    )
}

export const CartPage = () => {
    const { live } = useSite()
    return (
        <div className={`${wrap} pb-24 pt-8`}>
            <Heading>{'Your *cart*'}</Heading>
            {live ? <LiveCart /> : <Empty>Shoppers see their cart and place their order here.</Empty>}
        </div>
    )
}
