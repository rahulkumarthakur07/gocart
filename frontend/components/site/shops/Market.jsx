'use client'
import { Geist } from "next/font/google"
import { LayoutGridIcon, ShoppingBagIcon, TruckIcon } from "lucide-react"
import Link from "@/components/Link"
import { offerLabel } from "@/lib/money"
import { promoOf } from "@/lib/shop-values"
import { storeValue } from "@/lib/site"
import { Field, Go, useSite } from "../theme"
import { AddButton, Art, Button, CategoryPicture, Contact, InCart, Logo, Name, NoCategories, Price, Products, PromiseList, Rate, Reviews, SearchBox, Shot, SignUp, Title, count, toCategory, useBare, useCategories } from "./kit"
import shopTheme from "./ShopSite"
import "./market.css"

// Market: made for finding things. The search is always on top, filters stand on the left and the
// products in a tight grid.

const geist = Geist({ subsets: ["latin", "latin-ext"], preload: false })

const Nav = () => {
    const { view } = useSite()
    const categories = useCategories(7)
    const current = (name) => view.name === name ? 'page' : undefined
    return (
        <header className="mk-top">
            <div className="wrap row1">
                <Logo />
                <SearchBox />
                <nav aria-label="Your shopping">
                    <Link href="/orders" aria-label="Orders"><TruckIcon size={21} strokeWidth={1.8} /><span>Orders</span></Link>
                    <Go to={{ name: 'cart' }} aria-label="Cart"><ShoppingBagIcon size={21} strokeWidth={1.8} /><span>Cart</span><InCart /></Go>
                </nav>
            </div>
            <nav aria-label="Main" className="wrap row2">
                <Go to={{ name: 'products' }} aria-current={view.params.category ? undefined : current('products')}><LayoutGridIcon size={18} /> All products</Go>
                {categories.map((category) => <Go key={category.name} to={toCategory(category)} aria-current={view.name === 'products' && view.params.category === category.name ? 'page' : undefined}>{category.name}</Go>)}
                <Go to={{ name: 'offers' }} aria-current={current('offers')}>Offers</Go>
                <Go to={{ name: 'reviews' }} aria-current={current('reviews')}>Reviews</Go>
            </nav>
        </header>
    )
}

const Hero = ({ section }) => {
    const { store } = useSite()
    const bare = { 1: useBare(section, 'heading1', 'image1'), 2: useBare(section, 'heading2', 'image2') }
    const tiles = [1, 2].filter((number) => !bare[number])
    return (
        <div className="wrap mk-hero" data-tiles={tiles.length}>
            <div className={`lead-tile photo ${section.props.image ? '' : 'plain'}`}>
                <Art section={section} src={storeValue(store, section.type, 'image')} priority />
                <div>
                    <Title section={section} as="h1" fallback={store.name} />
                    <Field section={section} name="text" placeholder="Text" className="line-clamp-3" />
                    <Button section={section} to={{ name: 'products' }} />
                </div>
            </div>
            {tiles.map((number) => {
                const { image, cover, to } = promoOf(store, number)
                const full = section.props[`image${number}`] || cover
                return (
                    <Go key={number} to={section.props[`heading${number}`] ? { name: 'products' } : to} className={`side-tile photo s${number} ${full ? 'full' : ''}`}>
                        <Art section={section} name={`image${number}`} src={image} cover={cover} />
                        <div><Title section={section} as="b" name={`heading${number}`} /><Field as="span" section={section} name={`text${number}`} placeholder="Text" /></div>
                    </Go>
                )
            })}
        </div>
    )
}

const Categories = ({ section }) => {
    const categories = useCategories(10)
    if (!categories.length) return <NoCategories />
    return (
        <div className="wrap part">
            <Title section={section} />
            <div className="kinds">{categories.map((category) => <Go key={category.name} to={toCategory(category)}><CategoryPicture category={category} /><span><b>{category.name}</b>{count(category.count, 'product')}</span></Go>)}</div>
        </div>
    )
}

const Promises = ({ section }) => <div className="mk-facts"><div className="wrap"><PromiseList section={section} /></div></div>

const Footer = ({ section }) => <footer className="mk-foot"><div className="wrap"><Contact /><SignUp section={section} /></div></footer>

const stockText = ({ inStock, quantity }) => !inStock ? 'Sold out' : quantity <= 10 ? `Only ${quantity} left` : 'In stock'
const Card = ({ product }) => (
    <article className="cell">
        <div className="view"><Shot product={product} /></div>
        <div className="money"><Price product={product} />{product.offer && <em>{offerLabel(product.offer, product.currency)}</em>}</div>
        <Name product={product} />
        <Rate product={product} />
        <p>{stockText(product)}</p>
        <AddButton product={product} />
    </article>
)

export default shopTheme({
    theme: 'market',
    fonts: { '--display': geist.style.fontFamily, '--text': geist.style.fontFamily },
    blocks: { nav: Nav, hero: Hero, categories: Categories, products: Products, promises: Promises, reviews: Reviews, footer: Footer },
    Card,
    sideFilters: true,
})
