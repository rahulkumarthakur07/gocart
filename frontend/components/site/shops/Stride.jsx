'use client'
import { Anton, Poppins } from "next/font/google"
import { ArrowUpRightIcon, SearchIcon, ShoppingBagIcon } from "lucide-react"
import Link from "@/components/Link"
import { pictured } from "@/lib/shop-values"
import { Field, Go, useField, useSite } from "../theme"
import { Art, Badge, Button, CategoryPicture, Contact, FooterLinks, InCart, Links, Logo, Name, NoCategories, Price, Products, Promises, Quick, Reviews, Shot, SignUp, Title, toCategory, useBare, useCategories } from "./kit"
import shopTheme from "./ShopSite"
import "./stride.css"

// Stride: one huge line of type, three tall pictures and a moving strip.

const anton = Anton({ subsets: ["latin", "latin-ext"], weight: "400", preload: false })
const poppins = Poppins({ subsets: ["latin", "latin-ext", "devanagari"], weight: ["400", "500", "600", "700"], preload: false })

// Type that fills the width of the page: the more letters, the smaller. A long line may wrap.
const fit = (text, most) => {
    const letters = Math.max([...text.replaceAll('*', '')].length, 7)
    return { fontSize: `min(${195 / letters}vw, ${2640 / letters}px, ${most}px)`, ...(letters > 26 && { fontSize: 'clamp(44px, 9vw, 120px)' }) }
}

const Nav = ({ section }) => (
    <header className="st-top">
        <div className="mini-bar"><div className="wrap"><Field section={section} name="text" placeholder="Line at the top" /><Link href="/orders">My orders</Link></div></div>
        <div className="wrap main">
            <Logo />
            <nav aria-label="Main"><Links /></nav>
            <div className="acts">
                <Go to={{ name: 'products' }} aria-label="Search"><SearchIcon size={23} strokeWidth={1.8} /></Go>
                <Go to={{ name: 'cart' }} aria-label="Cart"><ShoppingBagIcon size={23} strokeWidth={1.8} /><InCart /></Go>
            </div>
        </div>
    </header>
)

const Hero = ({ section }) => {
    const { store } = useSite()
    const heading = useField(section, 'heading') || store.name
    const bare = useBare(section, 'image', 'image2', 'image3')
    // A picture of the vendor's own may show anything, so it opens all products.
    const to = (name, index) => {
        const product = !section.props[name] && pictured(store, index)
        return product ? { name: 'product', id: product.id } : { name: 'products' }
    }
    const picture = (name, index, priority) => <Go to={to(name, index)} className={`photo p${index + 1}`}><Art section={section} name={name} src={pictured(store, index)?.images[0]} priority={priority} /></Go>
    const caption = (field, image, index) => <div className="cap"><Field section={section} name={field} placeholder="Text" /><Go to={to(image, index)} className="go" aria-label="See it"><ArrowUpRightIcon size={24} /></Go></div>
    return (
        <div className="wrap st-hero">
            <div className="huge" style={fit(heading, 222)}><Title section={section} as="h1" fallback={store.name} /></div>
            {!bare && <div className="trio">
                <div className="a">{caption('text', 'image', 0)}{picture('image', 0)}</div>
                {picture('image2', 1, true)}
                <div className="c">{picture('image3', 2)}{caption('text2', 'image3', 2)}</div>
            </div>}
        </div>
    )
}

const Star = () => <i aria-hidden="true" />
const TapeText = ({ section, name }) => useField(section, name) ? <><Field as="span" section={section} name={name} /><Star /></> : null
// Drawn four times, so the strip is longer than any screen. Only the first is read out.
const Tape = ({ section }) => (
    <div className="tape"><div>
        {[0, 1, 2, 3].map((run) => <div key={run} aria-hidden={run > 0}>{[1, 2, 3, 4].map((number) => <TapeText key={number} section={section} name={`text${number}`} />)}</div>)}
    </div></div>
)

const Feature = ({ section }) => {
    const { store } = useSite()
    const bare = useBare(section, 'heading', 'image')
    const product = !section.props.heading && !section.props.image && pictured(store, 3)
    const to = product ? { name: 'product', id: product.id } : { name: 'products' }
    if (bare) return null
    return (
        <div className="split">
            <Go to={to} className="photo"><Art section={section} src={pictured(store, 3)?.images[0]} /></Go>
            <div><Title section={section} /><Field section={section} name="text" placeholder="Text" /><Button section={section} to={to} /></div>
        </div>
    )
}

const Categories = ({ section }) => {
    const categories = useCategories(5)
    if (!categories.length) return <NoCategories />
    return (
        <div className="wrap part">
            <Title section={section} />
            <div className="cats" data-count={categories.length}>{categories.map((category) => <Go key={category.name} to={toCategory(category)}><span>{category.name}</span><CategoryPicture category={category} /></Go>)}</div>
        </div>
    )
}

const Footer = ({ section }) => {
    const { store } = useSite()
    return (
        <footer className="st-foot">
            <div className="wrap"><SignUp section={section} /><Contact /><FooterLinks /></div>
            <div className="wrap big-name" aria-hidden="true" style={fit(store.name, 384)}><span>{store.name}</span></div>
        </footer>
    )
}

const Card = ({ product }) => (
    <article className="card">
        <div className="view"><Shot product={product} /><Badge product={product} /></div>
        <div className="foot"><div><Name product={product} /><Price product={product} /></div><Quick product={product} /></div>
    </article>
)

export default shopTheme({
    theme: 'stride',
    fonts: { '--display': `${anton.style.fontFamily}, Impact, sans-serif`, '--text': poppins.style.fontFamily },
    blocks: { nav: Nav, hero: Hero, tape: Tape, products: Products, feature: Feature, categories: Categories, promises: Promises, reviews: Reviews, footer: Footer },
    Card,
})
