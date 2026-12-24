// Turns the `design` of a page and the `style` of a section into CSS variables and data
// attributes for components/site/storefront.css. backend/src/lib/site-design.js lists the fields
// and has checked the values. Here they are only looked up, never put together as CSS text.
import { fontFamily } from "@/components/site/fonts"

const channel = (value) => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
const luminance = (hex) => [1, 3, 5].reduce((sum, at, index) => sum + channel(parseInt(hex.slice(at, at + 2), 16) / 255) * [0.2126, 0.7152, 0.0722][index], 0)

const DARK = '#1e293b'
const LIGHT = '#f8fafc'
// The color of text that can be read on `hex`. The API uses the same two.
export const readable = (hex) => luminance(hex) > 0.22 ? DARK : LIGHT

const pick = (values, name, standard) => values[name] ?? values[standard]
const radii = { none: ['0', '0'], small: ['4px', '4px'], standard: ['12px', '8px'], large: ['28px', '16px'] }
const widths = { narrow: '60rem', standard: '80rem', wide: '96rem', full: '100%' }
const attributes = {
    buttonStyle: 'data-button', buttonSize: 'data-button-size', shadow: 'data-shadow', motion: 'data-motion', headerLayout: 'data-header',
    menuStyle: 'data-menu', footerLayout: 'data-footer', cardStyle: 'data-card', cardAlign: 'data-card-align', cardHover: 'data-hover',
    imageFit: 'data-fit', listLayout: 'data-list', productLayout: 'data-product', gallery: 'data-gallery', headingCase: 'data-heading-case',
}

// The colors that follow from a background and a text color.
const palette = (background, text) => ({
    '--st-text': text,
    '--st-muted': `color-mix(in srgb, ${text} 72%, ${background})`,
    '--st-line': `color-mix(in srgb, ${text} 16%, ${background})`,
    color: text,
})

const fontProps = ({ font, headingFont }) => {
    const [body, heading] = [fontFamily(font), fontFamily(headingFont)]
    return {
        style: { ...(body && { '--st-font': body, fontFamily: body }), ...(heading && { '--st-heading-font': heading }) },
        ...(body && { 'data-font': '' }),
        ...(heading && { 'data-heading-font': '' }),
    }
}

// The attributes of the canvas of a page: { style, 'data-…' }.
export function canvasProps(page) {
    const design = page.design || {}
    const { style, ...marks } = fontProps(design)
    // A theme has colors of its own. Two of them can be changed.
    if (page.theme) {
        const { background, primary } = design
        return {
            ...marks,
            style: {
                ...style,
                ...(background && { '--color-play-cream': background, '--loom-paper': background, '--bg': background, '--st-bg': background, backgroundColor: background }),
                ...(primary && { '--color-play-violet': primary, '--loom-accent': primary, '--accent': primary, '--on-accent': readable(primary), '--btn': primary, '--on-btn': readable(primary), '--st-primary': primary }),
            },
        }
    }

    const background = design.background || page.look?.background || '#ffffff'
    const text = design.text || page.look?.text || readable(background)
    const colors = palette(background, text)
    const surface = design.surface || `color-mix(in srgb, ${text} 5%, ${background})`
    const primary = design.primary || text
    const [radius, small] = pick(radii, design.radius, 'standard')
    const header = design.header || background
    const footer = design.footer || background
    const chosen = Object.fromEntries(Object.entries(attributes).filter(([key]) => design[key]).map(([key, name]) => [name, design[key]]))
    return {
        ...marks,
        ...chosen,
        style: {
            ...colors,
            ...style,
            backgroundColor: background,
            '--st-bg': background,
            '--st-surface': surface,
            ...(design.muted && { '--st-muted': design.muted }),
            '--st-primary': primary,
            '--st-on-primary': readable(primary),
            '--st-header': header,
            '--st-on-header': design.header ? readable(header) : text,
            '--st-footer': footer,
            '--st-on-footer': design.footer ? readable(footer) : text,
            '--st-size': pick({ small: '0.9rem', standard: '1rem', large: '1.125rem' }, design.textSize, 'standard'),
            '--st-heading': pick({ small: 0.8, standard: 1, large: 1.3, huge: 1.7 }, design.headingSize, 'standard'),
            '--st-heading-weight': design.headingWeight || 600,
            '--st-button-radius': pick({ square: '0', rounded: '6px', pill: '999px' }, design.buttonShape, 'rounded'),
            '--st-radius': radius,
            '--st-radius-small': small,
            '--st-width': pick(widths, design.width, 'standard'),
            '--st-space': pick({ compact: '1.5rem', standard: '3.5rem', airy: '6.5rem' }, design.spacing, 'standard'),
            '--st-speed': pick({ fast: '120ms', standard: '250ms', slow: '600ms' }, design.speed, 'standard'),
            '--st-cols': design.columns ?? 4,
            '--st-cols-tablet': design.columnsTablet ?? 3,
            '--st-cols-mobile': design.columnsMobile ?? 2,
            '--st-gap': pick({ small: '0.75rem', standard: '1.5rem', large: '2.5rem' }, design.gap, 'standard'),
            '--st-ratio': pick({ square: '1', portrait: '4 / 5', landscape: '4 / 3' }, design.imageRatio, 'square'),
            // What is shared with the rest of the site, like the product page, is drawn in these.
            '--color-slate-900': 'var(--st-text)', '--color-slate-800': 'var(--st-text)', '--color-slate-700': 'var(--st-text)',
            '--color-slate-600': 'var(--st-muted)', '--color-slate-500': 'var(--st-muted)', '--color-slate-400': 'var(--st-muted)',
            '--color-slate-300': 'var(--st-line)', '--color-slate-200': 'var(--st-line)', '--color-gray-300': 'var(--st-line)', '--color-gray-600': 'var(--st-muted)',
            '--color-slate-100': 'var(--st-surface)', '--color-slate-50': 'var(--st-surface)',
        },
    }
}

// The attributes of one section.
export function sectionProps(page, { style = {}, type, props }) {
    const { hide, background, text, align, width, height, space, spaceMobile, columns } = style
    const on = background || page.design?.background || page.look?.background || '#ffffff'
    const front = text || (background && readable(background))
    return {
        ...(hide && { 'data-hide': hide }),
        ...(align && { 'data-align': align }),
        // The space of a colored band is inside of it.
        ...(background && { 'data-band': '' }),
        ...((type === 'header' || props?.place === 'header') && page.design?.headerSticky === 'yes' && { 'data-sticky': '' }),
        style: {
            ...(front && palette(on, front)),
            ...(background && { backgroundColor: background, '--st-bg': background, '--st-surface': `color-mix(in srgb, ${front} 7%, ${background})` }),
            ...(width && { '--st-width': widths[width] }),
            ...(height && { minHeight: height }),
            ...(space !== undefined && { '--st-space': `${space}px` }),
            ...((spaceMobile ?? space) !== undefined && { '--st-space-mobile': `${spaceMobile ?? Math.round(space * 0.6)}px` }),
            ...(columns && { '--st-cols': columns, '--st-cols-tablet': Math.min(columns, 4) }),
        },
    }
}

// Standard pages with a design are drawn by DesignSite, and have product pages of their own.
export const isDesigned = (page) => Boolean(page) && !page.theme && Boolean(page.design)
