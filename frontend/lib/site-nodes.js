// Free sections: turns the look of their elements into CSS, and changes their tree in the editor.
// backend/src/lib/site-nodes.js lists the elements and styles and has checked every value. Here a
// value is checked once more before it becomes CSS text, so a page from anywhere else is harmless.
import { fontFamily } from "@/components/site/fonts"

const HEX = /^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i
const ID = /^[a-z0-9-]{1,40}$/
const SIZE = /^-?\d{1,4}(\.\d{1,2})?(px|%|vw|vh)$/
const pageColors = { primary: '--st-primary', 'on-primary': '--st-on-primary', background: '--st-bg', surface: '--st-surface', text: '--st-text', muted: '--st-muted', line: '--st-line' }

const flex = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', between: 'space-between', around: 'space-evenly' }
const shapes = {
    none: 'none', circle: 'circle(50%)', arch: 'inset(0 round 999px 999px 0 0)', slant: 'polygon(0 0, 100% 8%, 100% 100%, 0 92%)', 'slant-up': 'polygon(0 8%, 100% 0, 100% 92%, 0 100%)',
    blob: 'polygon(50% 0%, 78% 6%, 96% 28%, 100% 56%, 88% 84%, 62% 99%, 34% 97%, 10% 82%, 0% 54%, 7% 25%, 26% 6%)', wave: 'polygon(0 6%, 25% 0, 50% 6%, 75% 0, 100% 6%, 100% 94%, 75% 100%, 50% 94%, 25% 100%, 0 94%)',
    hexagon: 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)', ticket: 'polygon(0 0, 100% 0, 100% 40%, 96% 50%, 100% 60%, 100% 100%, 0 100%, 0 60%, 4% 50%, 0 40%)',
}
const shadows = { none: 'none', soft: '0 4px 20px rgb(0 0 0 / 0.08)', medium: '0 10px 30px rgb(0 0 0 / 0.15)', strong: '0 20px 50px rgb(0 0 0 / 0.3)', hard: '8px 8px 0 currentColor' }
const pictures = new Set(['image', 'product-image', 'category-image'])
export const holders = new Set(['box', 'products', 'categories', 'reviews', 'offers'])
const lists = new Set(['products', 'categories', 'reviews', 'offers'])

const colorOf = (value, tokens) => {
    if (typeof value !== 'string') return null
    if (value[0] !== '$') return HEX.test(value) ? value : null
    const name = value.slice(1)
    if (Object.hasOwn(pageColors, name)) return `var(${pageColors[name]})`
    return Object.hasOwn(tokens, name) && HEX.test(tokens[name]) ? tokens[name] : null
}

// One look, with everything that counts on that screen, as CSS. `inner` is for the picture in it.
function declare(style, node, tokens) {
    const own = {}
    const inner = {}
    const num = (key) => (typeof style[key] === 'number' && Number.isFinite(style[key]) ? style[key] : undefined)
    const px = (name, key) => { if (num(key) !== undefined) own[name] = `${num(key)}px` }
    const size = (name, key) => { if (SIZE.test(style[key] ?? '')) own[name] = style[key] }
    const color = (name, key) => { const value = colorOf(style[key], tokens); if (value) own[name] = value }
    const pick = (name, key, map) => { if (Object.hasOwn(map, style[key] ?? '')) own[name] = map[style[key]] }

    if (holders.has(node.type)) {
        const carousel = node.props?.flow === 'carousel'
        const layout = carousel ? 'row' : style.layout ?? 'stack'
        const grid = layout === 'grid' || layout === 'overlap'
        own.display = grid ? 'grid' : 'flex'
        own['flex-direction'] = layout === 'row' ? 'row' : 'column'
        own['grid-template-columns'] = layout === 'grid' ? `repeat(${num('columns') ?? 2}, minmax(0, 1fr))` : layout === 'overlap' ? 'minmax(0, 1fr)' : 'none'
        px('gap', 'gap')
        px('row-gap', 'rowGap')
        pick('align-items', 'align', flex)
        pick('justify-content', 'justify', flex)
        if (!carousel) pick('flex-wrap', 'wrap', { no: 'nowrap', yes: 'wrap' })
        // A product that is picked up by its hover effect must not lose its price.
        if (!carousel) pick('overflow', 'clip', { show: 'visible', cut: 'hidden' })
    }

    size('width', 'width')
    size('max-width', 'maxWidth')
    size('min-height', 'minHeight')
    size('height', 'height')
    if (/^\d{1,2}\/\d{1,2}$/.test(style.ratio ?? '')) own['aspect-ratio'] = style.ratio
    if (style.ratio === 'auto') own['aspect-ratio'] = 'auto'
    pick('flex', 'grow', { yes: '1 1 12rem', no: 'initial' })
    own['grid-column'] = num('span') ? `span ${num('span')}` : undefined
    own['grid-row'] = num('rowSpan') ? `span ${num('rowSpan')}` : undefined
    if (num('order') !== undefined) own.order = num('order')
    pick('align-self', 'self', { ...flex, auto: 'auto' })
    if (['start', 'center', 'end', 'stretch'].includes(style.self)) own['justify-self'] = style.self
    pick('position', 'position', { normal: 'relative', free: 'absolute' })
    for (const side of ['top', 'right', 'bottom', 'left']) size(side, side)
    if (num('layer') !== undefined) own['z-index'] = num('layer')

    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
        px(`padding-${side.toLowerCase()}`, `pad${side}`)
        px(`margin-${side.toLowerCase()}`, `mar${side}`)
    }
    if (style.center === 'yes') own['margin-left'] = own['margin-right'] = 'auto'

    color('color', 'color')
    color('--n-accent', 'accent')
    const font = fontFamily(style.font)
    if (font) own['font-family'] = own['--st-font'] = own['--st-heading-font'] = font
    px('font-size', 'size')
    pick('font-weight', 'weight', { 300: 300, 400: 400, 500: 500, 600: 600, 700: 700, 800: 800 })
    if (num('lineHeight') !== undefined) own['line-height'] = num('lineHeight')
    px('letter-spacing', 'letters')
    pick('text-transform', 'case', { none: 'none', uppercase: 'uppercase', lowercase: 'lowercase' })
    pick('font-style', 'italic', { yes: 'italic', no: 'normal' })
    pick('text-decoration-line', 'line', { none: 'none', underline: 'underline' })
    pick('text-align', 'textAlign', { left: 'left', center: 'center', right: 'right' })
    if (num('lines') && !holders.has(node.type)) Object.assign(own, { display: '-webkit-box', '-webkit-box-orient': 'vertical', '-webkit-line-clamp': num('lines'), overflow: 'hidden' })

    color('background-color', 'background')
    const to = colorOf(style.gradient, tokens)
    if (to) {
        const from = colorOf(style.background, tokens) ?? 'transparent'
        own['background-image'] = style.gradientShape === 'radial' ? `radial-gradient(circle, ${from}, ${to})` : `linear-gradient(${num('gradientAngle') ?? 180}deg, ${from}, ${to})`
    }
    px('border-radius', 'radius')
    pick('clip-path', 'shape', shapes)
    // A line drawn by <divider> has its width already.
    if (num('borderWidth') !== undefined) {
        const side = ['top', 'bottom', 'left', 'right'].includes(style.borderSide) ? style.borderSide : null
        own['border-width'] = side ? ['top', 'right', 'bottom', 'left'].map((one) => (one === side ? `${num('borderWidth')}px` : '0')).join(' ') : `${num('borderWidth')}px`
    }
    color('border-color', 'borderColor')
    pick('border-style', 'borderStyle', { solid: 'solid', dashed: 'dashed', dotted: 'dotted', double: 'double' })
    pick('box-shadow', 'shadow', shadows)
    if (num('opacity') !== undefined) own.opacity = num('opacity') / 100
    if (num('blur') !== undefined) own.filter = `blur(${num('blur')}px)`
    if (num('glass') !== undefined) own['backdrop-filter'] = `blur(${num('glass')}px)`
    if (pictures.has(node.type) && ((style.ratio && style.ratio !== 'auto') || style.height)) inner.height = '100%'
    if (['cover', 'contain'].includes(style.fit)) inner['object-fit'] = style.fit
    if (num('focusX') !== undefined || num('focusY') !== undefined) inner['object-position'] = `${num('focusX') ?? 50}% ${num('focusY') ?? 50}%`

    if (num('rotate') !== undefined) own.rotate = `${num('rotate')}deg`
    if (num('scale') !== undefined) own.scale = num('scale') / 100
    if (num('moveX') !== undefined || num('moveY') !== undefined) own.translate = `${num('moveX') ?? 0}px ${num('moveY') ?? 0}px`
    if (num('motionTime') !== undefined) own['--n-time'] = `${num('motionTime')}s`
    if (num('speed') !== undefined) own['transition-duration'] = `${num('speed')}ms`
    return { own, inner }
}

// What a smaller screen gets by itself, so that a page made on a computer still works there. The
// vendor's own `tablet` and `mobile` come after it.
function adapt(style, node, screen) {
    const next = { ...style }
    const phone = screen === 'mobile'
    const list = lists.has(node.type)
    const spans = node.children?.some((child) => child.style?.span)
    if (style.columns && (style.layout === 'grid' || list)) {
        if (phone) next.columns = list ? Math.min(style.columns, 2) : 1
        else if (!spans) next.columns = Math.min(style.columns, list ? 3 : 4)
    }
    if (style.size > (phone ? 28 : 56)) next.size = phone ? Math.min(56, Math.max(26, Math.round(style.size * 0.6))) : Math.round(style.size * 0.75)
    for (const key of ['padTop', 'padBottom', 'padLeft', 'padRight', 'gap', 'rowGap']) {
        if (style[key] > (phone ? 24 : 80)) next[key] = Math.max(phone ? 20 : 60, Math.round(style[key] * (phone ? 0.5 : 0.7)))
    }
    if (phone) {
        // One column, so nothing takes several.
        delete next.span
        delete next.rowSpan
        if (style.layout === 'row' && !style.wrap && node.type === 'box') next.wrap = 'yes'
        for (const key of ['marLeft', 'marRight']) if (style[key] < 0) next[key] = 0
    }
    return next
}

const text = (rules) => Object.entries(rules).filter(([, value]) => value !== undefined).map(([name, value]) => `${name}:${value}`).join(';')
// Only what is different from the wider screen. What is gone goes back to its standard.
const changed = (before, after) => Object.fromEntries([...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((key) => before[key] !== after[key]).map((key) => [key, after[key] ?? (key.startsWith('grid-') ? 'auto' : 'initial')]))
const SCREENS = [['tablet', '(max-width: 1023px)'], ['mobile', '(max-width: 767px)']]
const ONLY = { style: '(min-width: 1024px)', tablet: '(min-width: 768px) and (max-width: 1023px)', mobile: '(max-width: 767px)' }

const walk = (nodes, visit, parent = null) => nodes.forEach((node, index) => {
    visit(node, parent, index)
    if (node.children) walk(node.children, visit, node)
})

// The CSS of all elements in these sections, and of the components they use. Every rule stays in
// the canvas of the store.
export function nodesCss(page, sections, storeId) {
    const tokens = page.tokens || {}
    const scope = `[data-canvas="${String(storeId).replace(/[^\w-]/g, '')}"]`
    const groups = { base: [], tablet: [], mobile: [], hover: [] }
    const hidden = { style: [], tablet: [], mobile: [] }
    const add = (group, selector, rules) => {
        const body = text(rules)
        if (body) groups[group].push(`${selector}{${body}}`)
    }
    const draw = (node) => {
        if (!ID.test(node.id)) return
        const at = `${scope} [data-n="${node.id}"]`
        const picture = pictures.has(node.type)
        let style = node.style || {}
        let last = declare(style, node, tokens)
        let overlap = style.layout === 'overlap'
        add('base', at, last.own)
        add('base', `${at}>img`, last.inner)
        if (overlap) add('base', `${at}>*`, { 'grid-area': '1/1' })
        if (style.hide === 'yes') hidden.style.push(at)
        const overlay = node.type === 'box' && colorOf(node.props?.overlay, tokens)
        if (overlay) add('base', `${at}>.st-n-over`, { 'background-color': overlay, opacity: Math.min(100, Math.max(0, Number(node.props.overlayOpacity ?? 50))) / 100 })
        for (const [screen] of SCREENS) {
            style = { ...adapt(style, node, screen), ...node[screen] }
            const next = declare(style, node, tokens)
            if (style.hide === 'yes') hidden[screen].push(at)
            add(screen, at, changed(last.own, next.own))
            add(screen, `${at}>img`, changed(last.inner, next.inner))
            if (overlap !== (style.layout === 'overlap')) {
                overlap = !overlap
                add(screen, `${at}>*`, { 'grid-area': overlap ? '1/1' : 'auto' })
            }
            last = next
        }
        for (const [look, trigger] of [['hover', `${at}:hover`], ['itemHover', `${scope} .st-item:hover [data-n="${node.id}"]`]]) {
            if (!node[look]) continue
            const { own } = declare(node[look], { type: node.type === 'box' ? 'box' : 'text' }, tokens)
            const { rotate, scale, translate, ...rest } = own
            for (const key of ['display', 'flex-direction', 'grid-template-columns']) delete rest[key]
            // A picture grows inside its frame.
            add('hover', trigger, picture ? rest : { ...rest, rotate, scale, translate })
            if (picture) add('hover', `${trigger}>img`, { rotate, scale, translate })
        }
    }
    const used = new Set()
    const read = (nodes) => walk(nodes, (node) => {
        draw(node)
        const id = node.type === 'component' && node.props?.component
        if (!id || used.has(id) || !Object.hasOwn(page.components || {}, id)) return
        used.add(id)
        read([page.components[id].node])
    })
    for (const section of sections) read(section.nodes || [])
    const media = (query, rules) => rules.length ? `@media ${query}{${rules.join('')}}` : ''
    return [
        ...groups.base,
        ...SCREENS.map(([screen, query]) => media(query, groups[screen])),
        ...Object.entries(ONLY).map(([screen, query]) => media(query, hidden[screen].length ? [`${hidden[screen].join(',')}{display:none}`] : [])),
        media('(hover: hover)', groups.hover),
    ].join('').replaceAll('<', '')
}

// ---- The tree, for the editor. A page is never changed: each of these gives back a new one.

export const isFree = (section) => section?.type === 'free'
const newId = () => `n-${Math.random().toString(36).slice(2, 10)}`

// { node, parent, index, section, component, path } of an element, or null. `path` is what it is in.
export function findNode(page, id) {
    const search = (nodes, root, path) => {
        for (const [index, node] of nodes.entries()) {
            if (node.id === id) return { node, index, parent: path.at(-1) ?? null, path, ...root }
            const found = node.children && search(node.children, root, [...path, node])
            if (found) return found
        }
        return null
    }
    for (const section of page.sections) {
        const found = isFree(section) && search(section.nodes || [], { section }, [])
        if (found) return found
    }
    for (const [component, { node }] of Object.entries(page.components || {})) {
        const found = search([node], { component }, [])
        if (found) return found
    }
    return null
}

// `change` gets each list of elements and gives back the list that takes its place.
const mapLists = (nodes, change, parent) => change(nodes, parent).map((node) => node.children ? { ...node, children: mapLists(node.children, change, node) } : node)
function mapPage(page, change) {
    const sections = page.sections.map((section) => isFree(section) ? { ...section, nodes: mapLists(section.nodes || [], (nodes, parent) => change(nodes, parent, section), null) } : section)
    if (!page.components) return { ...page, sections }
    const components = Object.fromEntries(Object.entries(page.components).map(([id, component]) => [id, { ...component, node: mapLists([component.node], (nodes, parent) => (parent ? change(nodes, parent, null) : change(nodes, null, null).slice(0, 1)), null)[0] ?? component.node }]))
    return { ...page, sections, components }
}
export const updateNode = (page, id, change) => mapPage(page, (nodes) => nodes.map((node) => node.id === id ? change(node) : node))
export const removeNode = (page, id) => mapPage(page, (nodes) => nodes.filter((node) => node.id !== id))
// Puts elements into `target`: { parent } is the id of a container, { section } the top of a section.
export const insertNodes = (page, { parent, section, index }, added) => mapPage(page, (nodes, holder, root) =>
    (parent ? holder?.id === parent : !holder && root && root.id === section) ? nodes.toSpliced(index ?? nodes.length, 0, ...added) : nodes)

// A copy with ids of its own.
export const copyNode = (node) => ({ ...structuredClone(node), id: newId(), ...(node.children && { children: node.children.map(copyNode) }) })
export const copySection = (section) => ({ ...structuredClone(section), id: `free-${Math.random().toString(36).slice(2, 8)}`, nodes: (section.nodes || []).map(copyNode) })
export const makeNode = (type, more) => copyNode({ id: '', type, ...(holders.has(type) && { children: [] }), ...more })
export function countNodes(page) {
    let count = 0
    for (const section of page.sections) walk(section.nodes || [], () => { count += 1 })
    for (const { node } of Object.values(page.components || {})) walk([node], () => { count += 1 })
    return count
}
const contains = (node, id) => node.id === id || Boolean(node.children?.some((child) => contains(child, id)))

// Moves an element next to, or into, another: place is 'before', 'after' or 'inside'.
export function moveNode(page, id, targetId, place) {
    const from = findNode(page, id)
    // An empty section has no element to drop next to.
    if (from && !(from.component && !from.parent) && page.sections.some((section) => section.id === targetId && isFree(section))) return insertNodes(removeNode(page, id), { section: targetId }, [from.node])
    const to = findNode(page, targetId)
    if (!from || !to || contains(from.node, targetId) || (from.component && !from.parent)) return page
    if (place !== 'inside' && to.component && !to.parent) return page
    const without = removeNode(page, id)
    const at = findNode(without, targetId)
    return insertNodes(without, place === 'inside' ? { parent: targetId } : { parent: at.parent?.id, section: at.section?.id, index: at.index + (place === 'after' ? 1 : 0) }, [from.node])
}

// The elements a component can be given other values for: [{ id, type, key, value }].
export function valuesOf(component, fields) {
    const found = []
    if (component) walk([component.node], ({ id, type, props }) => { if (fields[type] && (type !== 'box' || props?.image)) found.push({ id, type, key: fields[type], value: props?.[fields[type]] ?? '' }) })
    return found
}

// Turns an element into a component, and leaves an instance of it where it was.
export function makeComponent(page, id, name) {
    const found = findNode(page, id)
    if (!found || found.component) return null
    const key = `c-${Math.random().toString(36).slice(2, 8)}`
    const next = updateNode(page, id, () => makeNode('component', { props: { component: key } }))
    return { page: { ...next, components: { ...page.components, [key]: { name, node: found.node } } }, key }
}

// Puts the elements of a component back in the place of one instance.
export const detachComponent = (page, id) => updateNode(page, id, (node) => {
    const component = page.components?.[node.props?.component]
    if (!component) return node
    const values = node.props.values || {}
    const fill = (one) => ({ ...one, ...(Object.hasOwn(values, one.id) && { props: { ...one.props, [one.type === 'image' || one.type === 'box' ? 'image' : 'text']: values[one.id] } }), ...(one.children && { children: one.children.map(fill) }) })
    return copyNode(fill(component.node))
})

// Whether a page has this element anywhere.
export function hasNode(page, type) {
    let found = false
    const look = (node) => { found ||= node.type === type }
    for (const section of page.sections) walk(section.nodes || [], look)
    for (const { node } of Object.values(page.components || {})) walk([node], look)
    return found
}

// The section with the list that search, filters and pages work on, and that list.
export function listingOf(page) {
    for (const section of page.sections) {
        if (section.type === 'products') return { section }
        let node = null
        if (isFree(section)) walk(section.nodes || [], (one) => {
            const inside = one.type === 'component' ? page.components?.[one.props?.component]?.node : one
            if (inside) walk([inside], (item) => { if (item.type === 'products' && item.props?.source === 'all') node ??= item })
        })
        if (node) return { section, node }
    }
    return null
}

// ---- Bigger changes, for the editor

const colorKeys = ['color', 'accent', 'background', 'gradient', 'borderColor']
// Calls change(name) for each "$name" and puts what it gives back in its place.
const recolor = (node, change) => {
    const swap = (values, keys) => values && Object.fromEntries(Object.entries(values).map(([key, value]) => [key, keys.includes(key) && value?.[0] === '$' ? change(value.slice(1)) ?? value : value]))
    const next = { ...node }
    for (const look of ['style', 'tablet', 'mobile', 'hover', 'itemHover']) if (node[look]) next[look] = swap(node[look], colorKeys)
    if (node.props?.overlay) next.props = swap(node.props, ['overlay'])
    if (node.children) next.children = node.children.map((child) => recolor(child, change))
    return next
}
const everyRoot = (page, change) => ({
    ...page,
    sections: page.sections.map((section) => isFree(section) ? { ...section, nodes: (section.nodes || []).map(change) } : section),
    ...(page.components && { components: Object.fromEntries(Object.entries(page.components).map(([id, one]) => [id, { ...one, node: change(one.node) }])) }),
})

// What uses the color keeps its look.
export function removeToken(page, name) {
    const { [name]: hex, ...tokens } = page.tokens
    return { ...everyRoot(page, (node) => recolor(node, (used) => used === name ? hex : null)), tokens }
}

// Where the component was, its elements stay.
export function removeComponent(page, id) {
    let next = page
    for (;;) {
        let instance = null
        const look = (node) => { if (node.type === 'component' && node.props?.component === id) instance ??= node.id }
        for (const section of next.sections) walk(section.nodes || [], look)
        for (const { node } of Object.values(next.components)) walk([node], look)
        if (!instance) break
        next = detachComponent(next, instance)
    }
    const { [id]: _, ...components } = next.components
    return { ...next, components: Object.keys(components).length ? components : undefined }
}

// Elements for a page that has a list with search and filters already: there is only one.
export const settle = (page, nodes) => {
    const one = (node) => ({
        ...node,
        ...(node.type === 'products' && node.props?.source === 'all' && { props: { ...node.props, source: 'featured' } }),
        ...(node.children && { children: node.children.map(one) }),
    })
    return listingOf(page) ? nodes.map(one) : nodes
}

// A section of a ready page, for another page: it brings the colors that page named.
export function adoptSection(section, from) {
    const copy = copySection(section)
    return { ...copy, nodes: copy.nodes.map((node) => recolor(node, (name) => from.tokens?.[name])) }
}
export const hasListing = (section) => Boolean(listingOf({ sections: [section] }))

// What is around a new element: 'product', 'category', 'review', 'offer' or null.
const kinds = { products: 'product', categories: 'category', reviews: 'review', offers: 'offer' }
export const listAround = (path) => path.map(({ type }) => kinds[type]).findLast(Boolean) ?? null

// An element as it is added from the library: with what it needs to be of use right away.
const part = (type, props, style) => ({ id: '', type, ...(props && { props }), ...(style && { style }) })
const starts = {
    box: { style: { padTop: 24, padRight: 24, padBottom: 24, padLeft: 24, gap: 16 } },
    heading: { style: { size: 36, weight: 700 } },
    button: { props: { text: 'Shop now', action: 'products' } },
    icon: { props: { icon: 'star' }, style: { size: 24 } },
    image: { style: { ratio: '4/3' } },
    products: {
        props: { source: 'featured', count: 8 }, style: { layout: 'grid', columns: 4, gap: 24 },
        children: [part('product-image', null, { ratio: '1/1' }), part('product-name', null, { marTop: 10, weight: 500 }), part('product-price'), part('cart-button', { look: 'outline' }, { marTop: 10 })],
    },
    categories: { props: { count: 6 }, style: { layout: 'grid', columns: 6, gap: 16 }, children: [part('category-image'), part('category-name', null, { marTop: 8, weight: 500 })] },
    reviews: { props: { count: 3 }, style: { layout: 'grid', columns: 3, gap: 24 }, children: [part('review', { field: 'rating' }), part('review', { field: 'text' }, { marTop: 8 }), part('review', { field: 'author' }, { marTop: 8, weight: 600 })] },
    offers: { props: { count: 3 }, style: { layout: 'grid', columns: 3, gap: 24 }, children: [part('offer', { field: 'discount' }, { size: 28, weight: 700 }), part('offer', { field: 'product' }), part('offer', { field: 'ends' })] },
}
export const newNode = (page, type, props) => settle(page, [makeNode(type, { ...starts[type], ...(type === 'products' && !listingOf(page) && { props: { source: 'all', count: 12 } }), ...(props && { props }) })])[0]
