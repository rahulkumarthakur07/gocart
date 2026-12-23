// The templates every installation starts with. The store_templates and playful_template
// migrations insert the same rows, and the seed writes them again. After that the Template table is what counts: admins
// edit it at /admin/templates.
import { parsePage } from './site-blocks.js'

const page = (sections, theme) => parsePage({ theme, sections: sections.map(([type, props]) => ({ id: type, type, props })) })

export const TEMPLATES = [
  {
    id: 'playful',
    name: 'Playful',
    description: 'A colorful storefront with stickers, category circles, reviews and a newsletter. It fills itself from your store and asks for the rest.',
    plans: ['growth', 'business'],
    page: page([
      ['play-bar', {}],
      ['play-nav', {}],
      ['play-hero', { button: 'Shop now', button2: 'Browse categories' }],
      ['play-categories', {}],
      ['play-products', { label: 'Top picks', heading: 'Our *favorites*' }],
      ['play-promo', { label: 'Special offer', button: 'I want it' }],
      ['play-collections', {}],
      // Checkout is cash on delivery only, so this one is true for every store.
      ['play-perks', { badge1: 'COD', title1: 'Cash on delivery', text1: 'Pay when your order arrives.' }],
      ['play-reviews', { label: 'Reviews', heading: 'What customers *say*' }],
      ['play-footer', { heading: 'Stay in *touch*', text: 'New products and offers, straight to your inbox.', button: 'Sign up' }],
    ], 'playful'),
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Your logo and story first, then your offers and products.',
    plans: ['starter', 'growth', 'business'],
    page: page([
      ['header', {}],
      ['about', { heading: 'About us' }],
      ['offers', { heading: 'Offers' }],
      ['products', { heading: 'Shop products' }],
      ['contact', { heading: 'Contact' }],
      ['footer', {}],
    ]),
  },
  {
    id: 'showcase',
    name: 'Showcase',
    description: 'A large picture and headline, with your best products up front.',
    plans: ['growth', 'business'],
    page: page([
      ['header', {}],
      ['hero', { text: 'Welcome to our store. Have a look around.', button: 'Shop now', style: 'cover' }],
      ['featured', { heading: 'Featured products', count: '4' }],
      ['offers', { heading: 'Offers' }],
      ['about', { heading: 'Our story' }],
      ['products', { heading: 'All products' }],
      ['contact', { heading: 'Contact' }],
      ['footer', {}],
    ]),
  },
  {
    id: 'catalog',
    name: 'Catalog',
    description: 'A compact page for many products, with categories to filter by.',
    plans: ['business'],
    page: page([
      ['header', { size: 'compact' }],
      ['offers', {}],
      ['categories', { heading: 'Categories' }],
      ['products', { heading: 'Catalog', density: 'dense' }],
      ['contact', { heading: 'Contact' }],
      ['footer', {}],
    ]),
  },
]
