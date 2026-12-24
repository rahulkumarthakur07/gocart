'use client'
import { useEffect, useRef, useState } from "react"
import { PlusIcon, Trash2Icon } from "lucide-react"
import toast from "react-hot-toast"
import Drawer, { drawerField as field } from "@/components/dashboard/Drawer"
import IconButton from "@/components/dashboard/IconButton"
import Toggle from "@/components/dashboard/Toggle"
import ImageSlots, { toSlots, uploadSlots } from "./ImageSlots"
import StockFields, { stockChanges, stockIsValid } from "./StockFields"
import { api } from "@/lib/api"
import { priceStep } from "@/lib/money"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"
import { announceCreated } from "@/lib/tour"
import Required from "@/components/Required"

const sections = ['Details', 'Images', 'Colors', 'Sizes', 'Inventory', 'Publishing']
const blank = { name: '', description: '', category: '', mrp: '', price: '', sku: '', lowStockThreshold: 5 }
const detailFields = [
    ['brand', 'Brand'], ['material', 'Material'], ['weight', 'Weight'], ['dimensions', 'Dimensions'],
    ['care', 'Care'], ['inTheBox', "What's in the box"],
]
const chip = "rounded-lg px-4 py-2 text-sm transition"

// Adds a product, or edits the one passed in. A new one starts in `category`.
const ProductDrawer = ({ product, category: startIn = '', onClose, onSaved }) => {

    const [section, setSection] = useState('Details')
    const [info, setInfo] = useState(() => Object.fromEntries(Object.keys(blank).map((key) => [key, String(product?.[key] ?? (key === 'category' ? startIn : blank[key]))])))
    const [details, setDetails] = useState(() => product?.details || {})
    const [images, setImages] = useState(() => toSlots(product?.images))
    // key stays the same while a color is edited; id is only there once it is saved.
    const [colors, setColors] = useState(() => (product?.colors || []).map((color) => ({ ...color, key: color.id, images: toSlots(color.images) })))
    const [sizes, setSizes] = useState(() => product?.sizes || [])
    const [stock, setStock] = useState({})
    const [published, setPublished] = useState(product?.published ?? true)
    // The store's own categories come first, then the shared ones.
    const [own, setOwn] = useState([])
    const [shared, setShared] = useState([])
    // The name of a category being added, or null.
    const [newCategory, setNewCategory] = useState(null)
    const [currency, setCurrency] = useState(product?.currency || null)
    const [saving, setSaving] = useState(false)
    const nextKey = useRef(1)

    const snapshot = JSON.stringify(
        [info, details, images, colors, sizes, stock, published],
        (_, value) => value instanceof File ? `${value.name} ${value.size} ${value.lastModified}` : value,
    )
    const [initial] = useState(snapshot)

    useEffect(() => {
        api('/api/vendor/categories').then((data) => { setOwn(data.categories); setShared(data.shared) }).catch((error) => toast.error(`Could not load categories: ${error.message}`))
        if (!product) api('/api/vendor/currency').then(setCurrency).catch((error) => toast.error(error.message))
    }, [])

    // A new product comes with its first stock. After that, stock needs its own permission.
    const stockLocked = Boolean(product) && !can('inventory.write')
    const unit = currency && ` (${currency.symbol})`

    // Until the list arrives, or if it cannot load, the product keeps its own category and sizes.
    const categories = [...own, ...shared]
    const unlisted = info.category && !categories.some(({ name }) => name === info.category)
    const sizesOf = (name) => {
        const listed = categories.find((category) => category.name === name)?.sizes || []
        const kept = name === product?.category ? product.sizes : []
        return [...listed, ...kept.filter((size) => !listed.includes(size))]
    }
    const sizeOptions = sizesOf(info.category)
    const chosenSizes = sizeOptions.filter((size) => sizes.includes(size))

    const hasOptions = colors.length > 0 || chosenSizes.length > 0
    const stockBefore = (color, size) => product?.variants.find((variant) => variant.colorId === (color?.id ?? null) && variant.size === size)?.quantity ?? 0
    const rows = hasOptions
        ? (colors.length ? colors : [null]).flatMap((color) => (chosenSizes.length ? chosenSizes : [null]).map((size) => ({
            key: `${color?.key ?? ''}|${size ?? ''}`,
            label: [color && (color.name.trim() || 'New color'), size].filter(Boolean).join(' / '),
            hex: color?.hex,
            color: color?.name.trim() ?? null,
            size,
            was: stockBefore(color, size),
        })))
        : [{ key: '', label: 'Quantity in stock', was: product?.quantity ?? 0 }]

    const addCategory = async () => {
        if (!newCategory.trim()) return toast.error('Enter a name for the category')
        setSaving(true)
        const added = await notify(api('/api/vendor/categories', { method: 'POST', body: { name: newCategory } }), 'Adding category...', 'Category added')
        setSaving(false)
        if (!added) return
        setOwn([...own, added])
        setShared(shared.filter(({ name }) => name !== added.name))
        setInfo((current) => ({ ...current, category: added.name }))
        setNewCategory(null)
    }

    const onInfo = (e) => setInfo({ ...info, [e.target.name]: e.target.value })
    const setColor = (key, change) => setColors(colors.map((color) => color.key === key ? { ...color, ...change } : color))
    const toggleSize = (size) => setSizes(sizes.includes(size) ? sizes.filter((item) => item !== size) : [...sizes, size])

    // The first problem, and the section it is in.
    const findProblem = () => {
        const colorNames = colors.map((color) => color.name.trim().toLowerCase())
        return [
            [!info.name.trim(), 'Details', 'Enter a name'],
            [!info.description.trim(), 'Details', 'Enter a description'],
            [!info.category, 'Details', 'Select a category'],
            [!(Number(info.mrp) > 0), 'Details', 'Enter the MRP'],
            [!(Number(info.price) > 0), 'Details', 'Enter the price'],
            [Number(info.price) > Number(info.mrp), 'Details', 'The price cannot be higher than the MRP'],
            [colorNames.includes(''), 'Colors', 'Name each color'],
            [new Set(colorNames).size !== colorNames.length, 'Colors', 'Give each color a different name'],
            [!stockIsValid(rows, stock) || !/^\d+$/.test(info.lowStockThreshold), 'Inventory', 'Enter whole numbers, 0 or more'],
        ].find(([wrong]) => wrong)
    }

    const send = async () => {
        const { lowStockThreshold, ...fields } = info
        const changes = stockChanges(rows, stock)
        const body = {
            ...fields,
            details,
            sizes: chosenSizes,
            images: await uploadSlots(images),
            colors: await Promise.all(colors.map(async ({ id, name, hex, images: slots }) => ({ id, name, hex, images: await uploadSlots(slots) }))),
            ...changes,
        }
        if (!product) return api('/api/vendor/products', { method: 'POST', body: { ...body, quantity: changes.adjust || 0, lowStockThreshold, published } })
        if (lowStockThreshold !== String(product.lowStockThreshold)) body.lowStockThreshold = lowStockThreshold
        if (published !== product.published) body.published = published
        return api(`/api/vendor/products/${product.id}`, { method: 'PATCH', body })
    }

    const save = async () => {
        const problem = findProblem()
        if (problem) {
            setSection(problem[1])
            return toast.error(problem[2])
        }
        setSaving(true)
        const saved = await notify(send(), product ? 'Saving product...' : 'Adding Product...', product ? 'Product saved' : 'Product added')
        setSaving(false)
        if (!saved) return
        onSaved(saved)
        if (!product) announceCreated('product', saved)
    }

    const tabs = (
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-4 py-2">
            {sections.map((name) => (
                <button key={name} type="button" onClick={() => setSection(name)} aria-pressed={name === section} className={`shrink-0 rounded-lg px-3 py-2 transition ${name === section ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                    {name}
                </button>
            ))}
        </div>
    )

    return (
        <Drawer wide title={product ? product.name : 'Add Product'} tabs={tabs} onClose={onClose} onSubmit={save} submitLabel={product ? 'Save Product' : 'Add Product'} saving={saving} dirty={snapshot !== initial}>

            {section === 'Details' && (
                <div className="space-y-5">
                    <label className="block">Name<Required /><input type="text" aria-required name="name" maxLength={150} onChange={onInfo} value={info.name} placeholder="Enter product name" className={field} /></label>
                    <label className="block">Description<Required /><textarea aria-required name="description" maxLength={5000} onChange={onInfo} value={info.description} placeholder="Enter product description" rows={5} className={`${field} resize-none`} /></label>
                    <div>
                        <label className="block">Category<Required />
                            <select name="category" aria-required onChange={onInfo} value={info.category} className={field}>
                                <option value="">Select a category</option>
                                {unlisted && <option value={info.category}>{info.category}</option>}
                                {[['Your categories', own], ['More categories', shared]].map(([label, list]) => list.length > 0 && (
                                    <optgroup key={label} label={label}>
                                        {list.map(({ name }) => <option key={name} value={name}>{name}</option>)}
                                    </optgroup>
                                ))}
                            </select>
                        </label>
                        {newCategory === null ? (
                            <button type="button" onClick={() => setNewCategory('')} className="mt-2 inline-flex items-center gap-1 font-medium text-green-700 hover:underline"><PlusIcon size={14} /> New category</button>
                        ) : (
                            <div className="mt-3 flex items-center gap-2">
                                <input
                                    autoFocus
                                    aria-label="New category name"
                                    placeholder="New category name *"
                                    aria-required
                                    maxLength={60}
                                    value={newCategory}
                                    onChange={(e) => setNewCategory(e.target.value)}
                                    // Enter adds the category and does not save the product.
                                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory() } }}
                                    className={`${field} mt-0`}
                                />
                                <button type="button" disabled={saving} onClick={addCategory} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-60">Add</button>
                                <button type="button" onClick={() => setNewCategory(null)} className="px-2 py-2 hover:text-slate-800">Cancel</button>
                            </div>
                        )}
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block">MRP{unit}<Required /><input aria-required type="number" min={priceStep(currency)} step={priceStep(currency)} name="mrp" onChange={onInfo} value={info.mrp} placeholder="0" className={field} /></label>
                        <label className="block">Price{unit}<Required /><input aria-required type="number" min={priceStep(currency)} step={priceStep(currency)} name="price" onChange={onInfo} value={info.price} placeholder="0" className={field} /></label>
                    </div>
                    <div className="border-t border-slate-100 pt-5">
                        <p className="font-medium text-slate-800">Product details</p>
                        <p className="mt-1 text-slate-400">Optional. Shoppers see these under the description.</p>
                        <div className="mt-4 grid gap-5 sm:grid-cols-2">
                            {detailFields.map(([key, label]) => (
                                <label key={key} className="block">{label}<input type="text" maxLength={200} value={details[key] || ''} onChange={(e) => setDetails({ ...details, [key]: e.target.value })} className={field} /></label>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {section === 'Images' && (
                <div>
                    <p className="mb-4">The first image is the one in lists. {colors.length > 0 && 'A color with its own images shows those on the product page instead.'}</p>
                    <ImageSlots slots={images} onChange={setImages} label="Product image" />
                </div>
            )}

            {section === 'Colors' && (
                <div className="space-y-4">
                    <p>Picking a color on the product page shows its images.</p>
                    {colors.map((color) => (
                        <div key={color.key} className="rounded-xl bg-white border border-slate-100 p-4">
                            <div className="mb-4 flex items-center gap-3">
                                <input type="color" aria-label="Color" value={color.hex} onChange={(e) => setColor(color.key, { hex: e.target.value })} className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-1" />
                                <input type="text" aria-label="Color name" aria-required maxLength={40} placeholder="Color name, such as Navy *" value={color.name} onChange={(e) => setColor(color.key, { name: e.target.value })} className={`${field} mt-0`} />
                                <IconButton icon={Trash2Icon} label={`Remove ${color.name || 'color'}`} danger onClick={() => setColors(colors.filter((item) => item.key !== color.key))} />
                            </div>
                            <ImageSlots slots={color.images} onChange={(slots) => setColor(color.key, { images: slots })} label={`Image of ${color.name || 'color'}`} />
                        </div>
                    ))}
                    {colors.length < 12 && (
                        <button type="button" onClick={() => setColors([...colors, { key: `new-${nextKey.current++}`, name: '', hex: '#1e293b', images: toSlots() }])} className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">
                            <PlusIcon size={16} /> Add color
                        </button>
                    )}
                </div>
            )}

            {section === 'Sizes' && (
                !info.category ? <p>Select a category first. It decides which sizes there are.</p>
                    : !sizeOptions.length ? <p>Products in {info.category} have no sizes.</p>
                        : (
                            <div>
                                <p className="mb-4">Choose the sizes you sell.</p>
                                <div className="flex flex-wrap gap-2">
                                    {sizeOptions.map((size) => (
                                        <button key={size} type="button" onClick={() => toggleSize(size)} aria-pressed={sizes.includes(size)} className={`${chip} ${sizes.includes(size) ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{size}</button>
                                    ))}
                                </div>
                            </div>
                        )
            )}

            {section === 'Inventory' && (
                <div className="space-y-6">
                    <label className="block">SKU (optional)<input type="text" name="sku" maxLength={60} onChange={onInfo} value={info.sku} placeholder="Your own product code" className={field} /></label>
                    <div>
                        {hasOptions && <p className="mb-3 font-medium text-slate-800">Quantity in stock{!stockLocked && <Required />}</p>}
                        {hasOptions && product && !product.variants.length && product.quantity > 0 && (
                            <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-amber-600">You had {product.quantity} in stock. Share them out below: the old count is replaced.</p>
                        )}
                        <StockFields rows={rows} values={stock} onChange={setStock} disabled={stockLocked} />
                    </div>
                    <label className="block">Low stock level{!stockLocked && <Required />}<input aria-required type="number" min="0" step="1" name="lowStockThreshold" onChange={onInfo} value={info.lowStockThreshold} disabled={stockLocked} className={field} /></label>
                    {stockLocked && <p className="text-slate-400">You do not have permission to change stock.</p>}
                </div>
            )}

            {section === 'Publishing' && (
                <div className="flex items-center justify-between gap-4 rounded-xl bg-white border border-slate-100 p-4">
                    <div>
                        <p className="font-medium text-slate-800">Published</p>
                        <p className="mt-1">{published ? 'Shoppers can find this product.' : 'Only you can see this product.'}</p>
                    </div>
                    <Toggle checked={published} onChange={() => setPublished(!published)} label="Published" />
                </div>
            )}
        </Drawer>
    )
}

export default ProductDrawer
