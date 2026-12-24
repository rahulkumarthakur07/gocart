import { deliveryText } from "./delivery"
import { formatMoney, offerLabel } from "./money"
import { storeCategories, topProducts } from "./site"

// What a store has for the empty fields of Stride, Blocks, Notch, Bloom, Market and Drop
// (backend/src/lib/shop-blocks.js), so their pages look complete before anything is written.

// The product shown in the nth picture. A small store shows the same one again.
export function pictured(store, index = 0) {
    const products = topProducts(store.products).filter(({ images }) => images[0])
    return products.length ? products[index % products.length] : null
}

const offerPicture = (store, offer) => store.products.find(({ id }) => id === offer.productId)?.images[0] || pictured(store)?.images[0]
// The product on offer has a picture of its own beside this one.
const heroOf = (store) => pictured(store, store.offers.length ? 1 : 0)?.images[0]

// The two pictures with words on them: the running offer first, then the largest categories.
// { heading, text, image, cover, to }
export function promoOf(store, number) {
    const [offer] = store.offers
    // Not the pictures that are next to it already.
    const shown = [heroOf(store), offer && offerPicture(store, offer)]
    const all = storeCategories(store)
    const fresh = all.filter(({ image }) => !shown.includes(image))
    const categories = fresh.length > 1 ? fresh : all
    if (offer && number === 1) {
        const product = store.products.find(({ id }) => id === offer.productId)
        return {
            heading: offerLabel(offer, store.currency),
            text: offer.productName || 'Everything in store',
            image: offerPicture(store, offer),
            to: product ? { name: 'product', id: product.id } : { name: 'offers' },
        }
    }
    const category = categories[number - (offer ? 2 : 1)]
    if (!category) return { to: { name: 'products' } }
    return {
        heading: category.name,
        text: `${category.count} ${category.count === 1 ? 'product' : 'products'}`,
        image: category.image,
        cover: category.cover,
        to: { name: 'products', params: { category: category.name } },
    }
}

const short = (text = '', max = 160) => text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')}…` : text

const values = {
    'nav.text': deliveryText,
    'feature.image': (store) => pictured(store, 3)?.images[0],
    'feature.image2': (store) => pictured(store, 4)?.images[0],
    'feature.heading': (store) => pictured(store, 3)?.name,
    'feature.text': (store) => short(pictured(store, 3)?.description),
    'promises.title2': (store) => store.deliveryFee ? `Delivery for ${formatMoney(store.deliveryFee, store.currency)}` : 'Free delivery',
    'promises.text2': (store) => store.deliveryFee && store.freeDeliveryFrom ? `Free from ${formatMoney(store.freeDeliveryFrom, store.currency)}.` : 'To your door.',
    'promises.title3': ({ returnDays }) => returnDays ? `${returnDays} ${returnDays === 1 ? 'day' : 'days'} to return` : undefined,
    'promises.text3': ({ returnDays }) => returnDays ? 'Counted from the day it arrives.' : undefined,
    'wall.heading': ({ offers: [offer], currency }) => offer && (offer.type === 'PERCENT' ? `-${offer.value}%` : `-${formatMoney(offer.value, currency)}`),
    'wall.text': ({ offers: [offer] }) => offer && (offer.productName || 'Everything in store'),
    'stride-hero.text': (store) => pictured(store, 0)?.name,
    'stride-hero.text2': (store) => pictured(store, 2)?.name,
    'notch-hero.title1': (store) => pictured(store, 0)?.name,
    'notch-hero.title2': (store) => pictured(store, 1)?.name,
    'notch-hero.title3': (store) => pictured(store, 2)?.name,
    'hero.text': (store) => short(store.description, 200),
    'bloom-hero.image': heroOf,
    'market-hero.image': heroOf,
    'hero.image': (store) => pictured(store)?.images[0],
    'tape.text1': ({ offers: [offer], currency }) => offer && `${offerLabel(offer, currency)} ${offer.productName || 'everything'}`,
    'tape.text2': deliveryText,
    'tape.text3': () => 'Pay on delivery',
}

export const shopThemes = ['stride', 'blocks', 'notch', 'bloom', 'market', 'drop']

export function shopValue(store, type, key) {
    const [theme, name] = type.split('-')
    if (!shopThemes.includes(theme)) return undefined
    const value = values[`${type}.${key}`] || values[`${name}.${key}`]
    if (value) return value(store)
    const [, field, number] = key.match(/^(heading|text|image)([12])$/) || []
    if (field && (type === 'bloom-promo' || type === 'market-hero')) return promoOf(store, Number(number))[field]
    if (field === 'image' || /^image3$/.test(key)) return pictured(store, Number(key.at(-1)) - 1)?.images[0]
    return undefined
}
