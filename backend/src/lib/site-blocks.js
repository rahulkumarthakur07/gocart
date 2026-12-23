// The sections a store page is made of. A page is { sections: [{ id, type, props }] }: plain
// data, never HTML. The editor builds its form from this list, and
// frontend/components/site/StoreSite.jsx draws each type, so a new one needs both.
//
// `layout` fields belong to the template: only admins change them. Vendors change the rest.
// `fallback` names the store data shown while the field is empty.
import { AppError } from './http.js'
import { image } from './validate.js'

const MAX_SECTIONS = 20
const heading = { kind: 'text', label: 'Heading', max: 120 }
const intro = { kind: 'text', label: 'Text', max: 300, multiline: true }

export const BLOCKS = {
  header: {
    label: 'Header',
    hint: 'Your logo and store name come from My Store.',
    once: true,
    fields: {
      tagline: { kind: 'text', label: 'Tagline', max: 120 },
      size: { kind: 'choice', label: 'Size', options: { standard: 'Standard', compact: 'Compact' }, layout: true },
    },
  },
  hero: {
    label: 'Hero',
    fields: {
      image: { kind: 'image', label: 'Image', aspect: 16 / 9 },
      heading: { ...heading, fallback: 'Your store name' },
      text: intro,
      button: { kind: 'text', label: 'Button label', max: 40, hint: 'The button goes to your products. Leave it empty for no button.' },
      style: { kind: 'choice', label: 'Layout', options: { cover: 'Full width', split: 'Image beside text' }, layout: true },
    },
  },
  about: {
    label: 'About',
    fields: {
      image: { kind: 'image', label: 'Image', aspect: 4 / 3 },
      heading,
      text: { kind: 'text', label: 'Text', max: 3000, multiline: true, fallback: 'Your store description' },
    },
  },
  offers: {
    label: 'Offers',
    hint: 'Shows the offers running now. Without any, shoppers do not see this section.',
    fields: { heading },
  },
  categories: {
    label: 'Categories',
    hint: 'Shows the categories of your products. Picking one filters the product grid.',
    once: true,
    fields: { heading },
  },
  featured: {
    label: 'Featured products',
    hint: 'Shows products on offer first, then the best rated.',
    fields: {
      heading,
      text: intro,
      count: { kind: 'choice', label: 'Products', options: { 4: '4', 8: '8' }, layout: true },
    },
  },
  products: {
    label: 'All products',
    hint: 'Shows every published product.',
    once: true,
    fields: {
      heading,
      text: intro,
      density: { kind: 'choice', label: 'Grid', options: { standard: 'Standard', dense: 'Dense' }, layout: true },
    },
  },
  contact: {
    label: 'Contact',
    hint: 'The address, email and phone number come from My Store.',
    fields: { heading, text: intro },
  },
  footer: {
    label: 'Footer',
    once: true,
    fields: { text: { kind: 'text', label: 'Text', max: 300, multiline: true } },
  },
}

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

function parseField(field, value, label) {
  if (field.kind === 'choice') {
    const choice = value === undefined ? Object.keys(field.options)[0] : String(value)
    if (!Object.hasOwn(field.options, choice)) throw new AppError(400, `${label} is not one of the choices`)
    return choice
  }
  if (value !== undefined && value !== null && typeof value !== 'string') throw new AppError(400, `${label} is invalid`)
  const result = (value ?? '').trim()
  if (field.kind === 'image') return result && image(result, label)
  if (result.length > field.max) throw new AppError(400, `${label} must be ${field.max} characters or fewer`)
  return result
}

// A template page from the editor. Fields that do not exist are dropped, unknown sections refused.
export function parsePage(value) {
  if (!isObject(value) || !Array.isArray(value.sections)) throw new AppError(400, 'The page is invalid')
  if (value.sections.length > MAX_SECTIONS) throw new AppError(400, `A page can have up to ${MAX_SECTIONS} sections`)
  const ids = new Set()
  const types = new Set()
  const sections = value.sections.map((section) => {
    const type = String(section?.type)
    if (!Object.hasOwn(BLOCKS, type)) throw new AppError(400, `Unknown section: ${type.slice(0, 40)}`)
    const block = BLOCKS[type]
    const id = String(section.id ?? '')
    if (!/^[a-z0-9-]{1,40}$/.test(id) || ids.has(id)) throw new AppError(400, 'Each section needs its own id')
    if (block.once && types.has(type)) throw new AppError(400, `A page can have one ${block.label} section`)
    ids.add(id)
    types.add(type)
    const given = isObject(section.props) ? section.props : {}
    const props = Object.entries(block.fields).map(([key, field]) => [key, parseField(field, given[key], `${block.label}: ${field.label}`)])
    return { id, type, props: Object.fromEntries(props) }
  })
  return { sections }
}

// What a vendor wrote over the template: { [section id]: { [field]: value } }. Only text and
// images can be changed. A value equal to the template's is left out, so a newer template can
// still improve it. Content of sections the page no longer has is kept from `existing`.
export function parseContent(page, value, existing = {}) {
  if (!isObject(value)) throw new AppError(400, 'The content is invalid')
  const sections = new Map(page.sections.map((section) => [section.id, section]))
  const content = Object.fromEntries(Object.entries(existing).filter(([id]) => !sections.has(id)))
  for (const [id, fields] of Object.entries(value)) {
    const section = sections.get(id)
    if (!section) continue
    if (!isObject(fields)) throw new AppError(400, 'The content is invalid')
    const block = BLOCKS[section.type]
    const changed = {}
    for (const [key, given] of Object.entries(fields)) {
      const field = Object.hasOwn(block.fields, key) ? block.fields[key] : null
      if (!field || field.layout) throw new AppError(400, `${block.label} has no text or image called ${key.slice(0, 40)}`)
      const parsed = parseField(field, given, `${block.label}: ${field.label}`)
      if (parsed !== (section.props[key] ?? '')) changed[key] = parsed
    }
    if (Object.keys(changed).length) content[id] = changed
  }
  return content
}

export const mergePage = (page, content) => ({
  sections: page.sections.map((section) => ({ ...section, props: { ...section.props, ...content[section.id] } })),
})

// Every uploaded image in a page or its content.
export function imagesIn(value) {
  if (typeof value === 'string') return value.startsWith('/uploads/') ? [value] : []
  return value && typeof value === 'object' ? Object.values(value).flatMap(imagesIn) : []
}
