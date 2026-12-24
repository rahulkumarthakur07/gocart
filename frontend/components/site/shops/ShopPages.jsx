'use client'
import { useContext, useEffect, useState } from "react"
import { ArrowLeftIcon, ArrowRightIcon, ListFilterIcon, SearchIcon } from "lucide-react"
import { useDispatch } from "react-redux"
import Counter from "@/components/Counter"
import OrderSummary from "@/components/OrderSummary"
import ProductImage from "@/components/ProductImage"
import { issueText, useCartQuote } from "@/lib/cart-quote"
import { deliveryText } from "@/lib/delivery"
import { addToCart, deleteItemFromCart } from "@/lib/features/cart/cartSlice"
import { formatMoney, offerLabel } from "@/lib/money"
import { optionText } from "@/lib/options"
import { useProductOptions } from "@/lib/product-options"
import { returnText } from "@/lib/returns"
import { pictured } from "@/lib/shop-values"
import { storeCategories, topProducts } from "@/lib/site"
import { Go, Product, averageOf, factLabels, pathOf, relatedTo, sorts, storeReviews, useProductList, useSite } from "../theme"
import { CartSkeleton } from "./ShopSkeleton"
import { Badge, Cards, Empty, Paged, Price, Review, Shop, Stars, count, day } from "./kit"

// The pages of a shop besides its home page, the same for all six themes. They hold no text of
// the vendor's own.

const Sort = ({ sort, change }) => (
    <select aria-label="Sort by" value={sort} onChange={(e) => change({ sort: e.target.value })} className="field">
        {Object.entries(sorts).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
    </select>
)

const Results = ({ products, params, reset }) => {
    const { store } = useSite()
    if (products.length) return <Paged items={products} size={12} label="Pages of products" params={params}>{(shown) => <Cards products={shown} />}</Paged>
    return (
        <Empty>
            <p>{store.products.length ? 'No products match.' : 'This store has no products yet.'}</p>
            {store.products.length > 0 && <button type="button" onClick={reset} className="btn">Show all products</button>}
        </Empty>
    )
}

// A price is applied when the shopper leaves the field or presses Enter.
const PriceField = ({ label, value, onChange }) => {
    const [typed, setTyped] = useState(value)
    useEffect(() => setTyped(value), [value])
    const apply = () => typed !== value && onChange(typed)
    return <input type="number" min="0" step="any" aria-label={label} placeholder={label} value={typed} onChange={(e) => setTyped(e.target.value)} onBlur={apply} onKeyDown={(e) => e.key === 'Enter' && apply()} className="field" />
}

const Filters = ({ list }) => {
    const { store } = useSite()
    const { category, sale, min, max, stock, rated, change, reset } = list
    const Pick = (name, number, value) => <button key={value} type="button" aria-pressed={category === value} onClick={() => change({ category: value })}>{name} <span>{number}</span></button>
    const Tick = (key, on, label) => <label><input type="checkbox" checked={Boolean(on)} onChange={() => change({ [key]: on ? '' : '1' })} /> {label}</label>
    return (
        <div className="filters">
            <h2>Category</h2>
            {Pick('All products', store.products.length, '')}
            {storeCategories(store).map(({ name, count: number }) => Pick(name, number, name))}
            <h2>Price</h2>
            <div className="range"><PriceField label="From" value={min} onChange={(value) => change({ min: value })} /><PriceField label="To" value={max} onChange={(value) => change({ max: value })} /></div>
            <h2>Rating</h2>
            {[['', 'All'], ['4', '4 stars and up'], ['3', '3 stars and up']].map(([value, label]) => <label key={value}><input type="radio" name="rated" checked={rated === value} onChange={() => change({ rated: value })} /> {label}</label>)}
            <h2>Show only</h2>
            {Tick('stock', stock, 'In stock')}
            {store.offers.length > 0 && Tick('sale', sale, 'On offer')}
            {(category || sale || min || max || stock || rated) && <button type="button" onClick={reset} className="link">Clear filters</button>}
        </div>
    )
}

export const ProductsPage = () => {
    const { store } = useSite()
    const { sideFilters } = useContext(Shop)
    const list = useProductList()
    const { products, category, sort, sale, params, change, reset, search } = list
    const results = <Results products={products} params={params} reset={reset} />

    if (sideFilters) return (
        <div className="wrap part with-filters">
            <details className="filter-box"><summary><ListFilterIcon size={20} /> Filters</summary><Filters list={list} /></details>
            <div>
                <div className="see"><h1>{category || 'Products'}</h1><Sort sort={sort} change={change} /></div>
                <p role="status" className="found">{count(products.length, 'product')}{params.q && <> for <b>{params.q}</b></>}</p>
                {results}
            </div>
        </div>
    )
    return (
        <div className="wrap part">
            <h1>{category || 'All products'}</h1>
            <div className="tools">
                <form {...search.form} className="search"><SearchIcon size={20} /><input {...search.input} className="field" /></form>
                <Sort sort={sort} change={change} />
            </div>
            <div role="group" aria-label="Categories" className="chips">
                <button type="button" aria-pressed={!category} onClick={() => change({ category: '' })}>Everything</button>
                {storeCategories(store).map(({ name }) => <button key={name} type="button" aria-pressed={category === name} onClick={() => change({ category: name })}>{name}</button>)}
                {store.offers.length > 0 && <button type="button" aria-pressed={Boolean(sale)} onClick={() => change({ sale: sale ? '' : '1' })}>On offer</button>}
            </div>
            <p role="status" className="found">{count(products.length, 'product')}</p>
            {results}
        </div>
    )
}

export const OffersPage = () => {
    const { store } = useSite()
    const onOffer = topProducts(store.products).filter(({ offer }) => offer)
    return (
        <div className="wrap part">
            <h1>Offers</h1>
            {!store.offers.length ? (
                <Empty><p>There are no offers running at the moment.</p><Go to={{ name: 'products' }} className="btn">See all products</Go></Empty>
            ) : (
                <Paged items={store.offers} size={6} label="Pages of offers" param="offers">{(shown) => shown.map((offer, index) => {
                    const product = store.products.find(({ id }) => id === offer.productId)
                    const picture = product || pictured(store, index)
                    return (
                        <article key={offer.id} className="offer">
                            <Product src={picture?.images[0]} size={700} />
                            <div>
                                <h2>{offerLabel(offer, store.currency)} {offer.productName || 'everything in store'}</h2>
                                <p>{offer.name}, until {day(offer.endsAt)}. The lower price is already on the product.</p>
                                {product && <Price product={product} />}
                                <Go to={product ? { name: 'product', id: product.id } : { name: 'products', params: { sale: '1' } }} className="btn">{product ? 'See the product' : 'See the products'}</Go>
                            </div>
                        </article>
                    )
                })}</Paged>
            )}
            {onOffer.length > 0 && <><h2>Products on offer</h2><Paged items={onOffer} size={12} label="Pages of products on offer">{(shown) => <Cards products={shown} />}</Paged></>}
        </div>
    )
}

export const ReviewsPage = () => {
    const { store } = useSite()
    const reviews = storeReviews(store)
    return (
        <div className="wrap part">
            <h1>Reviews</h1>
            {!reviews.length ? <Empty><p>No reviews yet. Customers can write one after their order arrives.</p></Empty> : (
                <>
                    <div className="score">
                        <strong>{store.rating.average.toFixed(1)}</strong>
                        <div><Stars value={store.rating.average} size={24} /><p>from {count(store.rating.count, 'review')}</p></div>
                        <ul className="bars">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const number = reviews.filter(({ review }) => review.rating === star).length
                                return <li key={star} aria-label={`${star} stars: ${number}`}>{star}<i><b style={{ width: `${number / reviews.length * 100}%` }} /></i>{number}</li>
                            })}
                        </ul>
                    </div>
                    <Paged items={reviews} size={12} label="Pages of reviews">{(shown) => <div className="reviews" data-count={shown.length}>{shown.map(({ review, product }) => <Review key={review.id} full review={review} product={product} />)}</div>}</Paged>
                </>
            )}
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
        <div className="two">
            <div>
                <div className="shot"><Badge product={product} /><ProductImage full src={mainImage} alt={product.name} width={1000} height={1000} /></div>
                {images.length > 1 && (
                    <div className="thumbs">
                        {images.map((image, index) => <button key={image} type="button" aria-label={`Picture ${index + 1}`} aria-pressed={image === mainImage} onClick={() => setMainImage(image)}><Product src={image} size={160} /></button>)}
                    </div>
                )}
            </div>
            <div className="info">
                <h1>{product.name}</h1>
                {average > 0 && <p className="rate"><Stars value={average} size={17} /> {average.toFixed(1)} from {count(product.rating.length, 'review')}</p>}
                <Price product={product} />
                {product.offer && <p className="deal">{product.offer.name}: {offerLabel(product.offer, product.currency)} until {day(product.offer.endsAt)}</p>}
                {colors.length > 0 && (
                    <fieldset>
                        <legend>Color: <b>{color?.name}</b></legend>
                        {colors.map((item) => <button key={item.id} type="button" title={item.name} aria-label={item.name} aria-pressed={item.id === colorId} onClick={() => pickColor(item)} style={{ backgroundColor: item.hex }} className="dot" />)}
                    </fieldset>
                )}
                {sizes.length > 0 && (
                    <fieldset>
                        <legend>Size{size && <>: <b>{size}</b></>}</legend>
                        {sizes.map((item) => <button key={item} type="button" aria-pressed={item === size} disabled={!stockOf(colorId, item)} onClick={() => setSize(item)} className="size">{item}</button>)}
                    </fieldset>
                )}
                <div className="buy">
                    {live && inCart > 0
                        ? <><div className="stepper"><Counter itemKey={key} max={available} /></div><Go to={{ name: 'cart' }} className="btn">View cart</Go></>
                        : <button type="button" disabled={!inStock || needsSize} onClick={() => live && dispatch(addToCart({ key }))} className="btn">{!inStock ? 'Sold out' : needsSize ? 'Choose a size' : 'Add to cart'}</button>}
                </div>
                {!inStock ? hasOptions && product.inStock && <p className="low">This option is sold out.</p>
                    : !needsSize && available <= 5 && <p className="low">Only {available} left.</p>}
                <p className="small">{deliveryText(store)}. {returnText(store)}.</p>
                <p className="description">{product.description}</p>
                {facts.length > 0 && <dl>{facts.map(([name, label]) => <div key={name}><dt>{label}</dt><dd>{product.details[name]}</dd></div>)}</dl>}
            </div>
        </div>
    )
}

export const ProductPage = () => {
    const { store, view } = useSite()
    const product = store.products.find(({ id }) => id === view.id)
    if (!product) return <div className="wrap part"><Empty><p>This product is not available.</p><Go to={{ name: 'products' }} className="btn">See all products</Go></Empty></div>
    const related = relatedTo(store, product)
    return (
        <>
            <div className="wrap product">
                <Go to={{ name: 'products', params: { category: product.category } }} className="crumb"><ArrowLeftIcon size={18} /> {product.category}</Go>
                <Details key={product.id} product={product} />
            </div>
            {product.rating.length > 0 && (
                <div className="wrap part">
                    <h2>Reviews</h2>
                    <Paged items={product.rating} size={6} label="Pages of reviews">{(shown) => <div className="reviews" data-count={shown.length}>{shown.map((review) => <Review key={review.id} full review={review} />)}</div>}</Paged>
                </div>
            )}
            {related.length > 0 && <div className="wrap part"><h2>You may also like</h2><Cards products={related} /></div>}
        </>
    )
}

const summaryLook = {
    box: 'sum',
    heading: 'sum-title',
    select: 'field',
    coupon: 'field',
    apply: 'btn',
    button: 'btn',
    address: {
        overlay: 'items-start overflow-y-auto bg-black/50 p-4 sm:items-center',
        box: 'form-box relative my-auto max-w-lg gap-3 p-6 pt-8 sm:p-9',
        heading: 'form-title',
        accent: '',
        field: 'field',
        phone: 'field',
        button: 'btn mt-3',
    },
}

const LiveCart = () => {
    const { store } = useSite()
    const dispatch = useDispatch()
    const { quote, failed, fetchQuote, applyCoupon, removeCoupon } = useCartQuote()

    if (failed) return <Empty><p>Could not load your cart. Reload the page to try again.</p></Empty>
    if (!quote) return <CartSkeleton />
    if (!quote.items.length) return <Empty><p>Your cart is empty.</p><Go to={{ name: 'products' }} className="btn">See products <ArrowRightIcon size={18} /></Go></Empty>
    return (
        <div className="two pay">
            <ul>
                {quote.items.map((item) => {
                    // A shopper has one cart for all stores on Yetiwize.
                    const other = item.store.id !== store.id
                    return (
                        <li key={item.key} className="line">
                            <span className="line-shot"><Product src={item.variant?.image || item.images[0]} size={200} /></span>
                            <div>
                                {other ? <b>{item.name}</b> : <Go to={{ name: 'product', id: item.id }}><b>{item.name}</b></Go>}
                                <p className="small">{[optionText(item.variant), item.quantity > 1 && `${formatMoney(item.price, item.currency)} each`, other && `from ${item.store.name}`].filter(Boolean).join(', ')}</p>
                                {item.issue && <p className="low">{issueText[item.issue](item)}</p>}
                                <div className="stepper"><Counter itemKey={item.key} max={item.availableQuantity} /></div>
                            </div>
                            <div className="end">
                                <b>{formatMoney(item.price * item.quantity, item.currency)}</b>
                                <button type="button" aria-label={`Remove ${item.name}`} onClick={() => dispatch(deleteItemFromCart({ key: item.key }))} className="link">Remove</button>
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
        <div className="wrap part">
            <h1>Your cart</h1>
            {live ? <LiveCart /> : <Empty><p>Shoppers see their cart and place their order here.</p></Empty>}
        </div>
    )
}
