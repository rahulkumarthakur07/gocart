'use client'
import { useContext } from "react"
import { Instrument_Sans } from "next/font/google"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, SearchIcon } from "lucide-react"
import { formatMoney } from "@/lib/money"
import { pictured } from "@/lib/shop-values"
import { EditContext, useSelect } from "../parts"
import { Field, Go, useField, useSite } from "../theme"
import { About, Art, Badge, Button, CategoryPicture, Contact, Empty, InCart, Links, Logo, Name, NoCategories, PickNote, Price, Promises, Quick, Rate, Reviews, Shot, SignUp, Stars, Title, count, toCategory, useCategories, useProducts, useSlider } from "./kit"
import shopTheme from "./ShopSite"
import "./notch.css"

// Notch: rounded picture cards with a corner cut out for the title or the button.

const instrument = Instrument_Sans({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], preload: false })

const Nav = () => (
    <header className="nt-top">
        <div className="wrap">
            <Logo />
            <nav aria-label="Main"><Links /></nav>
            <div className="right">
                <Go to={{ name: 'products' }} className="circle edge" aria-label="Search"><SearchIcon size={20} /></Go>
                <Go to={{ name: 'cart' }} className="pill-cart">Cart <InCart /><i><ArrowUpRightIcon size={18} /></i></Go>
            </div>
        </div>
    </header>
)

const Hero = ({ section }) => {
    const { store } = useSite()
    const card = (number) => {
        const product = !section.props[`image${number}`] && pictured(store, number - 1)
        return {
            to: product ? { name: 'product', id: product.id } : { name: 'products' },
            label: product ? `View, ${formatMoney(product.price, product.currency)}` : 'View',
            picture: <Art section={section} name={`image${number}`} src={pictured(store, number - 1)?.images[0]} priority />,
        }
    }
    const [one, two, three] = [1, 2, 3].map(card)
    const title = (number, as) => <Field as={as} section={section} name={`title${number}`} placeholder="Title" />
    return (
        <div className="wrap nt-hero">
            <div className="head">
                <Title section={section} as="h1" fallback={store.name} />
                <div className="proof">
                    {store.rating.count > 0 && <><Stars value={store.rating.average} size={20} /><p><b>{store.rating.average.toFixed(1)}</b> from {count(store.rating.count, 'review')}</p></>}
                    <Button section={section} to={{ name: 'products' }} />
                </div>
            </div>
            {(store.products.length > 0 || section.props.image1) && (
                <div className="three">
                    <div className="n1"><Go to={one.to} className="photo">{one.picture}</Go>{title(1, 'h2')}<Go to={one.to} className="btn white">{one.label}</Go></div>
                    <div className="n2"><Go to={two.to} className="photo">{two.picture}</Go>{title(2)}<Go to={two.to} className="circle" aria-label="View"><ArrowUpRightIcon size={22} /></Go></div>
                    <div className="n3"><Go to={three.to} className="photo">{three.picture}</Go><Go to={three.to} className="btn white">{three.label}</Go>{title(3, 'h2')}</div>
                </div>
            )}
        </div>
    )
}

const Products = ({ section }) => {
    const { store } = useSite()
    const select = useSelect(section, 'products')
    const slider = useSlider()
    const products = useProducts(section, 10)
    if (!store.products.length) return <div className="wrap part"><Title section={section} /><Empty>New products are on their way.</Empty></div>
    return (
        <div className="wrap part">
            <div className="see">
                <Title section={section} />
                {products.length > 4 && <div className="arrows"><button type="button" onClick={slider.back} aria-label="Back"><ArrowLeftIcon size={20} /></button><button type="button" onClick={slider.next} aria-label="Next"><ArrowRightIcon size={20} /></button></div>}
            </div>
            <PickNote section={section} select={select} />
            <div ref={slider.ref} tabIndex={0} role="group" aria-label="Products" className="slider">{products.map((product) => <Card key={product.id} product={product} />)}</div>
        </div>
    )
}

const Wall = ({ section }) => {
    const { store } = useSite()
    const edit = useContext(EditContext)
    const categories = useCategories(4)
    const heading = useField(section, 'heading')
    const [offer] = store.offers
    if (!categories.length) return <NoCategories />
    // Only what is written here may be about something else than the running offer.
    const to = !section.props.heading && offer?.productId ? { name: 'product', id: offer.productId } : { name: offer ? 'offers' : 'products' }
    return (
        <div className="wrap bento" data-count={categories.length}>
            {categories.map((category, index) => <Go key={category.name} to={toCategory(category)} className={`photo b${index + 1}`}><CategoryPicture category={category} /><b>{category.name}</b></Go>)}
            <div className="dark-tile">
                {heading || edit ? <><Field section={section} name="text" placeholder="Text" /><Field as="strong" section={section} name="heading" placeholder="-20%" /></>
                    : <><p>In the store</p><strong>{store.products.length}</strong></>}
                <Button section={section} to={to} />
            </div>
        </div>
    )
}

const Footer = ({ section }) => <footer className="nt-foot"><div className="wrap"><div className="inner-foot"><About /><Contact /><SignUp section={section} /></div></div></footer>

const Card = ({ product }) => (
    <article className="card">
        <div className="view"><Shot product={product} /><Badge product={product} /><div className="corner"><Quick product={product} /></div></div>
        <div className="foot"><Name product={product} /><Price product={product} /></div>
        <Rate product={product} />
    </article>
)

export default shopTheme({
    theme: 'notch',
    fonts: { '--display': instrument.style.fontFamily, '--text': instrument.style.fontFamily },
    blocks: { nav: Nav, hero: Hero, products: Products, wall: Wall, promises: Promises, reviews: Reviews, footer: Footer },
    Card,
})
