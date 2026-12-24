'use client'
import { Geologica } from "next/font/google"
import { StarIcon, UserRoundIcon } from "lucide-react"
import Link from "@/components/Link"
import { formatMoney } from "@/lib/money"
import { pictured } from "@/lib/shop-values"
import { pickedProducts, topProducts } from "@/lib/site"
import { useSelect } from "../parts"
import { Field, Go, useSite } from "../theme"
import { About, AddButton, Art, Badge, Button, CategoryPicture, Contact, InCart, Links, Logo, Name, NoCategories, PickNote, Price, Products, PromiseList, Rate, Reviews, SearchBox, Shot, SignUp, Title, count, toCategory, useCategories } from "./kit"
import shopTheme from "./ShopSite"
import "./drop.css"

// Drop: a dark, wide picture and heavy type, then clean white shelves.

const geologica = Geologica({ subsets: ["latin", "latin-ext"], preload: false })

const Nav = () => (
    <header className="dr-top">
        <div className="wrap r1">
            <Logo />
            <SearchBox />
            <div>
                <Link href="/orders" aria-label="My orders" className="user"><UserRoundIcon size={22} strokeWidth={1.8} /></Link>
                <Go to={{ name: 'cart' }} className="btn">Cart <InCart /></Go>
            </div>
        </div>
        <div className="wrap r2"><nav aria-label="Main"><Links /></nav></div>
    </header>
)

const Hero = ({ section }) => {
    const { store } = useSite()
    return (
        <div className={`dr-hero photo ${section.props.image ? '' : 'plain'}`}>
            <div className="scene"><Art section={section} src={pictured(store)?.images[0]} priority /></div>
            <div className="wrap">
                {store.rating.count > 0 && <p className="tag"><StarIcon size={16} fill="currentColor" /> {store.rating.average.toFixed(1)} from {count(store.rating.count, 'review')}</p>}
                <Title section={section} as="h1" fallback={store.name} />
                <Field section={section} name="text" placeholder="Text" className="line-clamp-4" />
                <div><Button section={section} to={{ name: 'products' }} className="btn blue" /><Button section={section} name="button2" to={{ name: 'offers' }} className="btn lite" /></div>
            </div>
        </div>
    )
}

const Promises = ({ section }) => <div className="facts"><div className="wrap"><PromiseList section={section} /></div></div>

const Categories = ({ section }) => {
    const categories = useCategories(10)
    if (!categories.length) return <NoCategories />
    return (
        <div className="wrap part">
            <Title section={section} />
            <div className="shelf">{categories.map((category) => <Go key={category.name} to={toCategory(category)}><i><CategoryPicture category={category} /></i><b>{category.name}</b></Go>)}</div>
        </div>
    )
}

const Looks = ({ section }) => {
    const { store } = useSite()
    const select = useSelect(section, 'products')
    const picked = pickedProducts(store, section.props.products)
    const products = picked.length ? picked : topProducts(store.products).filter(({ images }) => images[0]).slice(1, 4)
    if (!products.length) return null
    return (
        <div className="wrap part">
            <PickNote section={section} select={select} />
            <div className="looks" data-count={products.length}>
                {products.map((product, index) => (
                    <Go key={product.id} to={{ name: 'product', id: product.id }} className="photo">
                        <Art section={section} name={`image${index + 1}`} src={product.images[0]} />
                        <span className="name-bar">{product.name}<b>{formatMoney(product.price, product.currency)}</b></span>
                    </Go>
                ))}
            </div>
        </div>
    )
}

const Footer = ({ section }) => <footer className="dr-foot"><div className="wrap"><About /><Contact /><SignUp section={section} /></div></footer>

const Card = ({ product }) => (
    <article className="card">
        <div className="view"><Shot product={product} /><Badge product={product} /></div>
        <Name product={product} />
        <div className="line1"><Price product={product} /><Rate product={product} /></div>
        <AddButton product={product} />
    </article>
)

export default shopTheme({
    theme: 'drop',
    fonts: { '--display': geologica.style.fontFamily, '--text': geologica.style.fontFamily },
    blocks: { nav: Nav, hero: Hero, promises: Promises, categories: Categories, products: Products, looks: Looks, reviews: Reviews, footer: Footer },
    Card,
})
