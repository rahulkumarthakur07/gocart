'use client'
import { Hanken_Grotesk, Source_Serif_4 } from "next/font/google"
import { ArrowRightIcon, HouseIcon, LayoutGridIcon, SearchIcon, ShoppingBagIcon, TagIcon, UserRoundIcon } from "lucide-react"
import Link from "@/components/Link"
import { promoOf } from "@/lib/shop-values"
import { storeValue } from "@/lib/site"
import { Field, Go, useSite } from "../theme"
import { About, Art, Badge, Button, CategoryPicture, Contact, InCart, Links, Logo, Name, NoCategories, Price, Products, Promises, Quick, Rate, Reviews, Shot, SignUp, Title, toCategory, useCategories } from "./kit"
import shopTheme from "./ShopSite"
import "./bloom.css"

// Bloom: soft and light. On a phone it is like an app, with a bar at the bottom.

const serif = Source_Serif_4({ subsets: ["latin", "latin-ext"], preload: false })
const hanken = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], preload: false })

const Nav = () => (
    <header className="bl-top">
        <div className="wrap">
            <Logo />
            <nav aria-label="Main"><Links /></nav>
            <div className="acts">
                <Go to={{ name: 'products' }} aria-label="Search"><SearchIcon size={22} strokeWidth={1.8} /></Go>
                <Go to={{ name: 'cart' }} aria-label="Cart"><ShoppingBagIcon size={22} strokeWidth={1.8} /><InCart /></Go>
            </div>
        </div>
    </header>
)

const tabs = [['home', 'Home', HouseIcon], ['products', 'Shop', LayoutGridIcon], ['offers', 'Offers', TagIcon], ['cart', 'Cart', ShoppingBagIcon]]
const Bar = () => {
    const { view } = useSite()
    return (
        <nav aria-label="Shop" className="tabs">
            {tabs.map(([name, label, Icon]) => <Go key={name} to={{ name }} aria-current={view.name === name ? 'page' : undefined}><Icon size={23} strokeWidth={1.8} />{label}{name === 'cart' && <InCart />}</Go>)}
            <Link href="/orders"><UserRoundIcon size={23} strokeWidth={1.8} />Orders</Link>
        </nav>
    )
}

const Hero = ({ section }) => {
    const { store } = useSite()
    return (
        <div className="wrap">
            <div className={`bl-hero photo ${section.props.image ? '' : 'plain'}`}>
                <Art section={section} src={storeValue(store, section.type, 'image')} priority />
                <div>
                    <Title section={section} as="h1" fallback={store.name} />
                    <Field section={section} name="text" placeholder="Text" className="line-clamp-4" />
                    <Button section={section} to={{ name: 'products' }}><ArrowRightIcon size={20} /></Button>
                </div>
            </div>
        </div>
    )
}

const Categories = () => {
    const categories = useCategories(10)
    if (!categories.length) return <NoCategories />
    return <nav aria-label="Categories" className="wrap rounds">{categories.map((category) => <Go key={category.name} to={toCategory(category)}><i><CategoryPicture category={category} /></i>{category.name}</Go>)}</nav>
}

const Promo = ({ section }) => {
    const { store } = useSite()
    return (
        <div className="wrap pair">
            {[1, 2].map((number) => {
                const { image, cover, to, heading } = promoOf(store, number)
                const own = section.props[`heading${number}`]
                if (!heading && !own) return null
                return (
                    <Go key={number} to={own ? { name: 'products' } : to} className={`photo ${section.props[`image${number}`] || cover ? 'full' : ''}`}>
                        <Art section={section} name={`image${number}`} src={image} cover={cover} />
                        <div><Title section={section} name={`heading${number}`} /><Field section={section} name={`text${number}`} placeholder="Text" /><span className="round"><ArrowRightIcon size={20} /></span></div>
                    </Go>
                )
            })}
        </div>
    )
}

const Footer = ({ section }) => <footer className="bl-foot"><div className="wrap"><About /><Contact /><SignUp section={section} /></div></footer>

const Card = ({ product }) => (
    <article className="card">
        <div className="view"><Shot product={product} /><Badge product={product} /></div>
        <Name product={product} />
        <div className="foot"><div><Price product={product} /><Rate product={product} /></div><Quick product={product} icon={ShoppingBagIcon} /></div>
    </article>
)

export default shopTheme({
    theme: 'bloom',
    fonts: { '--display': `${serif.style.fontFamily}, Georgia, serif`, '--text': hanken.style.fontFamily },
    blocks: { nav: Nav, hero: Hero, categories: Categories, promo: Promo, products: Products, promises: Promises, reviews: Reviews, footer: Footer },
    Card,
    Bar,
})
