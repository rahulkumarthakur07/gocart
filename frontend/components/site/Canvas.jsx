'use client'
import { canvasProps } from "@/lib/site-design"
import "./storefront.css"

// The box a store's own design lives in. Its colors, fonts and CSS reach what is inside and
// nothing else: the platform's bars, the cart, the checkout and the chat are outside of it.
// `page.styles` was made by backend/src/lib/site-css.js, with every selector inside this
// data-canvas. `css={false}` leaves it out: a product page and a cart show prices to pay. `closed`: the
// page has free sections, which could stick out of the box just like CSS could.
const Canvas = ({ store, page, css = true, closed = false, className = '', children }) => {
    const { style, ...marks } = canvasProps(page)
    const styles = css && typeof page.styles === 'string' && !page.styles.includes('<') ? page.styles : ''
    return (
        <div data-canvas={store.id} data-styled={styles || closed ? '' : undefined} {...marks} style={style} className={className}>
            {styles && <style dangerouslySetInnerHTML={{ __html: styles }} />}
            {children}
        </div>
    )
}

export default Canvas
