'use client'
import { useContext } from "react"
import { Caveat, Schibsted_Grotesk } from "next/font/google"
import { ArrowRightIcon } from "lucide-react"
import { formatMoney } from "@/lib/money"
import { pictured } from "@/lib/shop-values"
import { EditContext } from "../parts"
import { Field, Go, useSite } from "../theme"
import { About, AddButton, Art, Badge, Button, CategoryPicture, Contact, InCart, Links, Logo, Name, NoCategories, Price, Products, Promises, Rate, Reviews, Shot, SignUp, Title, toCategory, useBare, useCategories } from "./kit"
import shopTheme from "./ShopSite"
import "./blocks.css"

// Blocks: pictures and fields of color in different sizes, with a few hand-drawn marks.

const schibsted = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], preload: false })
const caveat = Caveat({ subsets: ["latin", "latin-ext"], weight: "600", preload: false })

const Star = () => <svg className="ink star" viewBox="0 0 80 72" aria-hidden="true"><path d="M8 30 32 27 40 6l11 21 25-3-19 18 9 24-24-12-20 14 4-25Z" /></svg>
const Curl = () => <svg className="ink curl" viewBox="0 0 110 60" aria-hidden="true"><path d="M104 22C86 44 60 42 56 22 53 4 78 4 70 26 62 46 30 46 8 44m16-14L6 44l18 12" /></svg>
const Spark = () => <svg className="ink spark" viewBox="0 0 40 34" aria-hidden="true"><path d="m4 14 10 12M18 5l4 17M36 3l-4 17" /></svg>
const Arrow = () => <ArrowRightIcon size={22} />

const Nav = () => (
    <header className="bk-top">
        <div className="wrap"><Logo /><nav aria-label="Main"><Links /></nav><Go to={{ name: 'cart' }} className="btn">Cart <InCart /></Go></div>
    </header>
)

// The label names the product in the picture, so a picture of the vendor's has none.
const Tile = ({ section, name, index, className, children }) => {
    const { store } = useSite()
    const product = !section.props[name] && pictured(store, index)
    return (
        <Go to={product ? { name: 'product', id: product.id } : { name: 'products' }} className={`tile photo ${className}`}>
            <Art section={section} name={name} src={product?.images?.[0]} priority />
            {children}
            {product && <b>{product.name}<span>{formatMoney(product.price, product.currency)}</span></b>}
        </Go>
    )
}

const Hero = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    return (
        <div className={`wrap collage ${section.props.note || edit ? '' : 'no-note'}`}>
            <div className="say">
                <Title section={section} as="h1" fallback={store.name} />
                <Field section={section} name="text" placeholder="Text" />
                <Button section={section} to={{ name: 'products' }} className="duo"><Arrow /></Button>
                <Star />
            </div>
            <Tile section={section} name="image" index={0} className="tall teal"><Spark /></Tile>
            <div className="note"><Field as="span" section={section} name="note" placeholder="Handwritten note" /><Curl /></div>
            <Tile section={section} name="image2" index={1} className="wide pinky" />
        </div>
    )
}

const Feature = ({ section }) => {
    const { store } = useSite()
    const bare = useBare(section, 'heading', 'image')
    const own = section.props.heading || section.props.image
    const product = !own && pictured(store, 3)
    const second = !section.props.image2 && pictured(store, 4)
    const to = product ? { name: 'product', id: product.id } : { name: 'products' }
    if (bare) return null
    return (
        <div className="band">
            <Go to={to} className="photo lime"><Art section={section} src={pictured(store, 3)?.images[0]} /></Go>
            <div className="indigo"><Title section={section} /><Field section={section} name="text" placeholder="Text" /><Button section={section} to={to} className="duo"><Arrow /></Button></div>
            <Go to={second ? { name: 'product', id: second.id } : to} className="photo sun"><Art section={section} name="image2" src={second?.images?.[0]} /></Go>
        </div>
    )
}

const tones = ['lime', 'teal', 'sun', 'pinky', 'lilac']
const Categories = () => {
    const categories = useCategories(4)
    if (!categories.length) return <NoCategories />
    return <div className="wrap mosaic" data-count={categories.length}>{categories.map((category, index) => <Go key={category.name} to={toCategory(category)} className={`photo ${tones[(index + 1) % 5]}`}><CategoryPicture category={category} /><b>{category.name}</b></Go>)}</div>
}

const Footer = ({ section }) => <footer className="bk-foot"><div className="wrap"><About /><Contact /><SignUp section={section} /></div></footer>

const Card = ({ product, index }) => (
    <article className="card">
        <div className={`view ${tones[index % 5]}`}><Shot product={product} /><Badge product={product} /></div>
        <Name product={product} />
        <Rate product={product} />
        <div className="foot"><Price product={product} /><AddButton product={product}>Add</AddButton></div>
    </article>
)

export default shopTheme({
    theme: 'blocks',
    fonts: { '--display': schibsted.style.fontFamily, '--text': schibsted.style.fontFamily, '--hand': caveat.style.fontFamily },
    blocks: { nav: Nav, hero: Hero, feature: Feature, products: Products, categories: Categories, promises: Promises, reviews: Reviews, footer: Footer },
    Card,
})
