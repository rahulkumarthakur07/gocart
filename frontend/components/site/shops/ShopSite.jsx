'use client'
import { useContext } from "react"
import Link from "@/components/Link"
import Canvas from "../Canvas"
import { EditContext } from "../parts"
import { Go, Site, networks, useThemedSite } from "../theme"
import { CartPage, OffersPage, ProductPage, ProductsPage, ReviewsPage } from "./ShopPages"
import ShopSkeleton from "./ShopSkeleton"
import { InCart, Shop } from "./kit"
import "./shops.css"

const pages = { products: ProductsPage, product: ProductPage, offers: OffersPage, reviews: ReviewsPage, cart: CartPage }

// Makes the component of a theme. `blocks` are its sections by name (backend/src/lib/shop-blocks.js
// has their fields), `Card` a product in a list, `fonts` the two CSS variables of its letters and
// `Bar` what stands below everything on a phone.
export default function shopTheme({ theme, blocks, Card, fonts, Bar, sideFilters = false }) {
    const plain = { theme }
    const shop = { theme, Card, sideFilters }

    return function ThemedShop({ store, page, live, view, isOwner }) {
        const edit = useContext(EditContext)
        const { site, opening, find } = useThemedSite({ store, page, live, view })
        const [nav, footer] = [find(`${theme}-nav`), find(`${theme}-footer`)]
        const socials = Object.entries(networks).filter(([name]) => footer?.props[name])
        const Page = pages[site.view.name]
        // The cart ends in the checkout, so nothing of a store's design reaches it.
        const look = site.view.name === 'cart' ? plain : page

        const draw = (section) => {
            const Block = blocks[section.type.slice(theme.length + 1)]
            if (!Block) return null
            return (
                <section key={section.id} id={section.id} data-hide={section.style?.hide} onClick={edit ? () => edit.onSelect(section.id) : undefined} className={`${section === nav ? 'contents' : 'scroll-mt-24'} ${edit?.selected === section.id ? 'outline-2 -outline-offset-2 outline-green-500' : ''}`}>
                    <Block section={section} />
                </section>
            )
        }

        return (
            <Site.Provider value={site}>
                <Shop.Provider value={shop}>
                    <div data-store-site id="top" style={{ ...fonts, ...(page.look && { backgroundColor: page.look.background, color: page.look.text }) }} className={`shop t-${theme}`}>
                        <Canvas store={store} page={look} css={site.view.name === 'home'} className="flex-1">
                            {Page ? <>{nav && draw(nav)}<main><Page /></main></> : page.sections.map(draw)}
                        </Canvas>
                        {opening && <ShopSkeleton name={opening} />}
                        {Page && footer && <Canvas store={store} page={look} css={false}>{draw(footer)}</Canvas>}
                        {/* Not a section, so no template can leave the platform's name or the cart out. */}
                        <div className="platform">
                            <div className="wrap">
                                <p>
                                    <span>© {new Date().getFullYear()} {store.name}</span>
                                    <Link href="/">Powered by <b>yetiwize.</b></Link>
                                    {isOwner && <Link href="/store">Dashboard</Link>}
                                    {!nav && <Go to={{ name: 'cart' }}>Cart <InCart /></Go>}
                                </p>
                                <p>{socials.map(([name, label]) => <a key={name} href={footer.props[name]} target="_blank" rel="noopener noreferrer">{label}</a>)}</p>
                            </div>
                        </div>
                        {Bar && nav && <Bar />}
                    </div>
                </Shop.Provider>
            </Site.Provider>
        )
    }
}
