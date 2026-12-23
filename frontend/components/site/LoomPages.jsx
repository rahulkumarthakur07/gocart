'use client'
import { useDispatch } from "react-redux"
import Counter from "@/components/Counter"
import OrderSummary from "@/components/OrderSummary"
import ProductImage from "@/components/ProductImage"
import { issueText, useCartQuote } from "@/lib/cart-quote"
import { addToCart, deleteItemFromCart } from "@/lib/features/cart/cartSlice"
import { deliveryText } from "@/lib/delivery"
import { formatMoney, offerLabel } from "@/lib/money"
import { optionText } from "@/lib/options"
import { useProductOptions } from "@/lib/product-options"
import { returnText } from "@/lib/returns"
import { storeCategories, topProducts } from "@/lib/site"
import { Cards, Empty, Paged, Pictured, Price, Review, Stars, accent, cloth, clothButton, control, count, day, h2, mainButton, press, stitch, textLink, title, wide, wrap } from "./loom-shared"
import { CartSkeleton } from "./LoomSkeleton"
import { Go, averageOf, factLabels, pathOf, relatedTo, sorts, storeReviews, useProductList, useSite } from "./theme"

// The pages of a Loom store besides its home page. They hold no text of the vendor's own.

const Heading = ({ children, text }) => (
    <div>
        <h1 className={h2}>{accent(children)}</h1>
        {text && <p className="mt-3 text-lg text-loom-cloth/75">{text}</p>}
    </div>
)

export const ProductsPage = () => {
    const { store } = useSite()
    const { products, category, sort, sale, params, change, reset, search } = useProductList()
    const Filter = ({ on, number, ...props }) => (
        <button type="button" aria-pressed={on} {...props} className={`${press} flex items-baseline justify-between gap-3 text-left max-lg:border max-lg:px-4 max-lg:py-2 lg:w-full lg:py-1.5 ${on ? 'font-bold text-loom-accent max-lg:border-loom-accent' : 'text-loom-cloth hover:text-loom-accent max-lg:border-loom-cloth/25'}`}>
            <span>{props.children}</span><span className="text-sm font-normal text-loom-cloth/65">{number}</span>
        </button>
    )
    return (
        <div className={`${wrap} pb-24 pt-10 lg:pt-14`}>
            <Heading text={count(products.length, 'product')}>{category || 'All *products*'}</Heading>
            <div className="mt-10 grid items-start gap-x-14 gap-y-8 lg:grid-cols-[15rem_1fr]">
                <div className="space-y-6 lg:sticky lg:top-28">
                    <form {...search.form}><input {...search.input} className={control} /></form>
                    <div role="group" aria-label="Categories" className="flex flex-wrap gap-2 lg:block">
                        {Filter({ on: !category, number: store.products.length, onClick: () => change({ category: '' }), children: 'Everything' })}
                        {storeCategories(store).map(({ name, count: number }) => <div key={name}>{Filter({ on: category === name, number, onClick: () => change({ category: name }), children: name })}</div>)}
                    </div>
                    {store.products.some(({ offer }) => offer) && (
                        <label className="flex items-center gap-3 text-loom-cloth"><input type="checkbox" checked={Boolean(sale)} onChange={() => change({ sale: sale ? '' : '1' })} className="size-5 accent-loom-accent" /> Only on offer</label>
                    )}
                    <label className="block text-loom-cloth">Sort by
                        <select value={sort} onChange={(e) => change({ sort: e.target.value })} className={`${control} mt-1.5`}>
                            {Object.entries(sorts).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
                        </select>
                    </label>
                </div>
                {products.length ? <Paged items={products} size={12} label="Pages of products" params={params}>{(shown) => <Cards products={shown} className="md:grid-cols-3" />}</Paged> : (
                    <Empty>
                        <p className="text-lg">{store.products.length ? 'No products match your search.' : 'This store has no products yet.'}</p>
                        {store.products.length > 0 && <button type="button" onClick={reset} className={`${textLink} mt-4`}>Show all products</button>}
                    </Empty>
                )}
            </div>
        </div>
    )
}

export const OffersPage = () => {
    const { store } = useSite()
    const onOffer = topProducts(store.products).filter(({ offer }) => offer)
    return (
        <div className={`${wrap} pb-24 pt-10 lg:pt-14`}>
            <Heading text={store.offers.length ? 'The lower price is already on the product. No code needed.' : null}>{'On offer *now*'}</Heading>
            <div className="mt-10">
                {!store.offers.length ? (
                    <Empty>
                        <p className="text-lg">There are no offers running at the moment.</p>
                        <Go to={{ name: 'products' }} className={`${textLink} mt-4 inline-block`}>See all products</Go>
                    </Empty>
                ) : (
                    <Paged items={store.offers} size={6} label="Pages of offers" param="offers">{(shown) => <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {shown.map((offer) => {
                            const product = store.products.find(({ id }) => id === offer.productId)
                            return (
                                <Go key={offer.id} to={product ? { name: 'product', id: product.id } : { name: 'products', params: { sale: '1' } }} className={`${cloth} ${press} group/offer block p-6 pt-24`}>
                                    <span className={`${stitch} flex min-h-52 flex-col items-start bg-white p-6 text-loom-cloth`}>
                                        <span className={`${title} text-4xl text-loom-accent`}>{offerLabel(offer, store.currency)}</span>
                                        <span className={`${wide} mt-2 text-lg font-semibold group-hover/offer:underline`}>{offer.productName || 'Everything in store'}</span>
                                        <span className="text-loom-cloth/75">{offer.name}</span>
                                        <span className="mt-auto pt-4">Until {day(offer.endsAt)}</span>
                                    </span>
                                </Go>
                            )
                        })}
                    </div>}</Paged>
                )}
            </div>
            {onOffer.length > 0 && <><h2 className={`${title} mb-8 mt-20 text-3xl text-loom-cloth`}>Products on offer</h2><Paged items={onOffer} size={12} label="Pages of products on offer">{(shown) => <Cards products={shown} />}</Paged></>}
        </div>
    )
}

export const ReviewsPage = () => {
    const { store } = useSite()
    const reviews = storeReviews(store)
    return (
        <div className={`${wrap} pb-24 pt-10 lg:pt-14`}>
            <Heading text={reviews.length ? `${store.rating.average.toFixed(1)} out of 5, from ${count(store.rating.count, 'review')}` : null}>{'What customers *say*'}</Heading>
            <div className="mt-12">
                {reviews.length ? (
                    <Paged items={reviews} size={9} label="Pages of reviews">{(shown) => <div className="grid gap-x-12 gap-y-14 md:grid-cols-2 lg:grid-cols-3">{shown.map(({ review, product }) => <Review key={review.id} full review={review} product={product} />)}</div>}</Paged>
                ) : <Empty>No reviews yet. Customers can write one after their order arrives.</Empty>}
            </div>
        </div>
    )
}

const Details = ({ product }) => {
    const { store, live } = useSite()
    const dispatch = useDispatch()
    const { colors, sizes, hasOptions, stockOf, colorId, color, pickColor, size, setSize, images, mainImage, setMainImage, needsSize, key, inCart, available, inStock } = useProductOptions(product)
    const average = averageOf(product)
    const facts = Object.entries(factLabels).filter(([name]) => product.details?.[name])

    return (
        <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
            <div className="min-w-0">
                <div className="flex aspect-square items-center justify-center overflow-hidden bg-loom-pale">
                    <ProductImage full src={mainImage} alt={product.name} width={1000} height={1000} className="h-[82%] w-[82%] object-contain mix-blend-multiply" />
                </div>
                {images.length > 1 && (
                    <div className="mt-3 grid grid-cols-5 gap-3">
                        {images.map((image, index) => (
                            <button key={image} type="button" aria-label={`Picture ${index + 1}`} aria-pressed={image === mainImage} onClick={() => setMainImage(image)} className={`flex aspect-square items-center justify-center bg-loom-pale outline-2 -outline-offset-2 ${image === mainImage ? 'outline-loom-accent' : 'outline-transparent hover:outline-loom-cloth/30'}`}>
                                <Pictured src={image} className="size-[76%]" />
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <div className="text-loom-cloth lg:sticky lg:top-28">
                <h1 className={`${title} text-3xl leading-[1.1] sm:text-4xl xl:text-5xl`}>{product.name}</h1>
                <Price product={product} className="mt-4 text-2xl" />
                <p className="mt-2 text-loom-cloth/75">{deliveryText(store)}. {returnText(store)}.</p>
                {product.offer && <p className="mt-1 text-loom-accent">{product.offer.name}: {offerLabel(product.offer, product.currency)} until {day(product.offer.endsAt)}</p>}
                {average > 0 && <p className="mt-4 flex items-center gap-3"><Stars value={average} size={16} /> {average.toFixed(1)} from {count(product.rating.length, 'review')}</p>}
                {colors.length > 0 && (
                    <div className="mt-8">
                        <p>Color: <span className="font-semibold">{color?.name}</span></p>
                        <div className="mt-3 flex flex-wrap gap-3">
                            {colors.map((item) => <button key={item.id} type="button" title={item.name} aria-label={item.name} aria-pressed={item.id === colorId} onClick={() => pickColor(item)} style={{ backgroundColor: item.hex }} className={`size-11 border border-loom-cloth/25 ring-offset-2 ring-offset-loom-paper ${item.id === colorId ? 'ring-2 ring-loom-cloth' : 'hover:ring-2 hover:ring-loom-cloth/30'}`} />)}
                        </div>
                    </div>
                )}
                {sizes.length > 0 && (
                    <div className="mt-8">
                        <p>Size{size && <>: <span className="font-semibold">{size}</span></>}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {sizes.map((item) => <button key={item} type="button" aria-pressed={item === size} disabled={!stockOf(colorId, item)} onClick={() => setSize(item)} className={`${press} min-h-11 min-w-12 border px-4 font-semibold disabled:line-through disabled:opacity-40 ${item === size ? 'border-loom-cloth bg-loom-cloth text-white' : 'border-loom-cloth/25 bg-white enabled:hover:border-loom-cloth'}`}>{item}</button>)}
                        </div>
                    </div>
                )}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                    {live && inCart > 0 ? (
                        <>
                            <div className="bg-white [&>div]:min-h-13 [&>div]:rounded-none [&>div]:border-loom-cloth/25"><Counter itemKey={key} max={available} /></div>
                            <Go to={{ name: 'cart' }} className={`${clothButton} flex-1`}>View cart</Go>
                        </>
                    ) : (
                        <button type="button" disabled={!inStock || needsSize} onClick={() => live && dispatch(addToCart({ key }))} className={`${mainButton} w-full disabled:bg-loom-cloth/60 disabled:brightness-100`}>{!inStock ? 'Sold out' : needsSize ? 'Choose a size' : 'Add to cart'}</button>
                    )}
                </div>
                {!inStock ? hasOptions && product.inStock && <p className="mt-3">This option is sold out.</p>
                    : !needsSize && available <= 5 && <p className="mt-3">Only {available} left.</p>}
                <p className="mt-10 max-w-prose whitespace-pre-line break-words text-lg leading-relaxed">{product.description}</p>
                {facts.length > 0 && (
                    <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2.5">
                        {facts.map(([name, label]) => <div key={name} className="contents"><dt className="text-loom-cloth/70">{label}</dt><dd className="min-w-0 break-words">{product.details[name]}</dd></div>)}
                    </dl>
                )}
            </div>
        </div>
    )
}

export const ProductPage = () => {
    const { store, view } = useSite()
    const product = store.products.find(({ id }) => id === view.id)
    if (!product) return <div className={`${wrap} py-14`}><Empty>This product is not available.</Empty></div>
    const related = relatedTo(store, product)
    return (
        <div className={`${wrap} pb-24 pt-8`}>
            <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-loom-cloth/70 [&_a:hover]:text-loom-accent">
                <Go to={{ name: 'products' }}>Products</Go> / <Go to={{ name: 'products', params: { category: product.category } }}>{product.category}</Go>
            </nav>
            <Details key={product.id} product={product} />
            {product.rating.length > 0 && (
                <div className="mt-24">
                    <h2 className={`${title} text-3xl text-loom-cloth`}>Reviews</h2>
                    <Paged items={product.rating} size={6} label="Pages of reviews">{(shown) => <div className="mt-8 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{shown.map((review) => <Review key={review.id} full review={review} />)}</div>}</Paged>
                </div>
            )}
            {related.length > 0 && <div className="mt-24"><h2 className={`${title} mb-8 text-3xl text-loom-cloth`}>You may also like</h2><Cards products={related} /></div>}
        </div>
    )
}

const wideButton = `${stitch} ${wide} bg-loom-accent py-4 text-base font-semibold hover:brightness-90`
const summaryLook = {
    box: 'bg-white text-loom-cloth lg:max-w-none',
    heading: `${title} text-2xl text-loom-cloth`,
    select: control,
    coupon: `${control} min-w-0`,
    apply: 'bg-loom-cloth px-5 font-semibold hover:bg-loom-accent',
    button: wideButton,
    address: {
        overlay: 'items-start overflow-y-auto bg-loom-cloth/60 p-4 sm:items-center',
        box: 'relative my-auto max-w-lg gap-3 bg-white p-6 pt-8 sm:p-10',
        heading: `${title} mb-3 pr-10 text-3xl text-loom-cloth`,
        accent: 'text-loom-accent',
        field: control,
        phone: 'h-12 border border-loom-cloth/25 bg-white text-loom-cloth focus-within:border-loom-accent',
        button: `${wideButton} mt-3`,
    },
}

const LiveCart = () => {
    const { store } = useSite()
    const dispatch = useDispatch()
    const { quote, failed, fetchQuote, applyCoupon, removeCoupon } = useCartQuote()

    if (failed) return <div className="mt-10"><Empty>Could not load your cart. Reload the page to try again.</Empty></div>
    if (!quote) return <CartSkeleton />
    if (!quote.items.length) return (
        <div className="mt-10">
            <Empty>
                <p className="text-lg">Your cart is empty.</p>
                <Go to={{ name: 'products' }} className={`${mainButton} mt-6`}>See products</Go>
            </Empty>
        </div>
    )
    return (
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_24rem]">
            <ul className="space-y-7">
                {quote.items.map((item) => {
                    // A shopper has one cart for all stores on Yetiwize.
                    const other = item.store.id !== store.id
                    return (
                        <li key={item.key} className="flex gap-5 text-loom-cloth">
                            <span className="flex h-32 w-26 shrink-0 items-center justify-center bg-loom-pale"><Pictured src={item.variant?.image || item.images[0]} className="size-[78%]" /></span>
                            <div className="flex min-w-0 flex-1 flex-col">
                                <div className="flex flex-wrap justify-between gap-x-6">
                                    {other ? <span className="text-lg font-semibold">{item.name}</span> : <Go to={{ name: 'product', id: item.id }} className="text-lg font-semibold hover:text-loom-accent">{item.name}</Go>}
                                    <p className="text-lg font-semibold">{formatMoney(item.price * item.quantity, item.currency)}</p>
                                </div>
                                <p className="text-loom-cloth/75">{[optionText(item.variant), item.quantity > 1 && `${formatMoney(item.price, item.currency)} each`, other && `from ${item.store.name}`].filter(Boolean).join(', ')}</p>
                                {item.issue && <p className="mt-1 font-medium text-red-700">{issueText[item.issue](item)}</p>}
                                <div className="mt-auto flex flex-wrap items-center gap-5 pt-3">
                                    <div className="bg-white [&>div]:rounded-none [&>div]:border-loom-cloth/25"><Counter itemKey={item.key} max={item.availableQuantity} /></div>
                                    <button type="button" aria-label={`Remove ${item.name}`} onClick={() => dispatch(deleteItemFromCart({ key: item.key }))} className="underline underline-offset-4 hover:text-loom-accent">Remove</button>
                                </div>
                            </div>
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
        <div className={`${wrap} pb-24 pt-10 lg:pt-14`}>
            <Heading>Your cart</Heading>
            {live ? <LiveCart /> : <div className="mt-10"><Empty>Shoppers see their cart and place their order here.</Empty></div>}
        </div>
    )
}
