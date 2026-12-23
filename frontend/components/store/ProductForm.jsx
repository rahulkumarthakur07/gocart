'use client'
import { assets } from "@/assets/assets"
import { api } from "@/lib/api"
import { imageUrl } from "@/lib/images"
import { priceStep } from "@/lib/money"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"
import { uploadImage } from "@/lib/upload"
import Image from "next/image"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

const field = "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"
const blank = { name: "", description: "", mrp: "", price: "", category: "", quantity: "", sku: "", lowStockThreshold: 5 }

// Adds a product, or edits the one passed in.
const ProductForm = ({ product, onSaved, onCancel }) => {

    // Four slots: an uploaded path, a newly picked File, or null.
    const [images, setImages] = useState(() => Array.from({ length: 4 }, (_, i) => product?.images[i] ?? null))
    const [productInfo, setProductInfo] = useState(() => product
        ? Object.fromEntries(Object.keys(blank).map((key) => [key, product[key] ?? ""]))
        : blank)
    const [loading, setLoading] = useState(false)
    // A new product comes with its first stock. After that, stock needs its own permission.
    const stockLocked = Boolean(product) && !can('inventory.write')
    const [categories, setCategories] = useState([])
    const [currency, setCurrency] = useState(product?.currency || null)
    const unit = currency && ` (${currency.symbol})`

    useEffect(() => {
        api('/api/categories')
            .then((list) => setCategories(list.map((category) => category.name)))
            .catch((error) => toast.error(`Could not load categories: ${error.message}`))
        if (!product) api('/api/vendor/currency').then(setCurrency).catch((error) => toast.error(error.message))
    }, [])

    const onChangeHandler = (e) => {
        setProductInfo({ ...productInfo, [e.target.name]: e.target.value })
    }

    const save = async () => {
        const uploaded = await Promise.all(images.filter(Boolean).map((item) => item instanceof File ? uploadImage(item) : item))
        const body = { ...productInfo, images: uploaded }
        // Orders may have changed the stock while this form was open, so only send it when edited.
        if (product && Number(body.quantity) === product.quantity) delete body.quantity
        if (product && Number(body.lowStockThreshold) === product.lowStockThreshold) delete body.lowStockThreshold
        return api(product ? `/api/vendor/products/${product.id}` : '/api/vendor/products', {
            method: product ? 'PATCH' : 'POST',
            body,
        })
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        setLoading(true)
        const saved = await notify(save(), product ? 'Saving product...' : 'Adding Product...', product ? 'Product saved' : 'Product added')
        setLoading(false)
        if (!saved) return
        if (!product) {
            setImages([null, null, null, null])
            setProductInfo(blank)
        }
        onSaved?.(saved)
    }

    // Until the list arrives, or if it cannot load, the product keeps its own category.
    const options = productInfo.category && !categories.includes(productInfo.category) ? [productInfo.category, ...categories] : categories

    return (
        <form onSubmit={onSubmitHandler} className="max-w-2xl rounded-xl border border-slate-100 p-5 text-slate-500">
            <h2 className="text-base font-medium text-slate-800">{product ? 'Edit Product' : 'Add New Products'}</h2>
            <p className="mt-5">Product Images</p>

            <div className="flex flex-wrap gap-3 mt-4">
                {images.map((item, index) => (
                    <div key={index}>
                        <label>
                            <Image width={300} height={300} className='h-16 w-auto rounded-lg border border-slate-200 cursor-pointer' src={item instanceof File ? URL.createObjectURL(item) : imageUrl(item) || assets.upload_area} alt="" />
                            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => e.target.files[0] && setImages(images.map((old, i) => i === index ? e.target.files[0] : old))} hidden />
                        </label>
                        {item && <button type="button" onClick={() => setImages(images.map((old, i) => i === index ? null : old))} className="mt-1 text-xs text-red-500 hover:text-red-800">Remove</button>}
                    </div>
                ))}
            </div>

            <label className="flex flex-col gap-2 my-6 ">
                Name
                <input type="text" name="name" onChange={onChangeHandler} value={productInfo.name} placeholder="Enter product name" className={field} required />
            </label>

            <label className="flex flex-col gap-2 my-6 ">
                Description
                <textarea name="description" onChange={onChangeHandler} value={productInfo.description} placeholder="Enter product description" rows={5} className={`${field} resize-none`} required />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2 ">
                    Actual Price{unit}
                    <input type="number" min={priceStep(currency)} step={priceStep(currency)} name="mrp" onChange={onChangeHandler} value={productInfo.mrp} placeholder="0" className={field} required />
                </label>
                <label className="flex flex-col gap-2 ">
                    Offer Price{unit}
                    <input type="number" min={priceStep(currency)} step={priceStep(currency)} name="price" onChange={onChangeHandler} value={productInfo.price} placeholder="0" className={field} required />
                </label>
                <label className="flex flex-col gap-2 ">
                    Quantity in stock
                    <input type="number" min="0" step="1" name="quantity" onChange={onChangeHandler} value={productInfo.quantity} placeholder="0" disabled={stockLocked} className={field} required />
                </label>
                <label className="flex flex-col gap-2 ">
                    Low stock level
                    <input type="number" min="0" step="1" name="lowStockThreshold" onChange={onChangeHandler} value={productInfo.lowStockThreshold} disabled={stockLocked} className={field} required />
                </label>
            </div>

            <label className="flex flex-col gap-2 my-6 ">
                SKU (optional)
                <input type="text" name="sku" onChange={onChangeHandler} value={productInfo.sku} placeholder="Your own product code" className={field} />
            </label>

            <select name="category" onChange={onChangeHandler} value={productInfo.category} className={`mb-6 ${field}`} required>
                <option value="">Select a category</option>
                {options.map((category) => (
                    <option key={category} value={category}>{category}</option>
                ))}
            </select>

            <div className="flex gap-3">
                <button disabled={loading} className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60">{product ? 'Save Product' : 'Add Product'}</button>
                {onCancel && <button type="button" onClick={onCancel} className="rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-700 hover:bg-slate-200">Cancel</button>}
            </div>
        </form>
    )
}

export default ProductForm
