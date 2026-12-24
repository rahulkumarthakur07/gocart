'use client'
import { useEffect, useMemo, useRef, useState } from "react"
import { Banknote, MapPin, Minus, Plus, Search, Trash2 } from "lucide-react"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { useLoaded } from "@/lib/loaded"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"

const field = "h-[42px] w-full rounded-[10px] border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-green-400"
const compact = "h-9 w-full min-w-0 rounded-[10px] border border-slate-200 bg-white px-2.5 text-sm text-slate-700 outline-none focus:border-green-400"

const lineKey = (productId, variantId) => variantId ? `${productId}:${variantId}` : productId

const optionName = (product, variant) => {
    const color = product.colors.find((item) => item.id === variant.colorId)?.name
    return [color, variant.size].filter(Boolean).join(' / ')
}

const emptyPlace = { street: '', city: '', state: '', zip: '', country: '' }
const placeLabel = (place) => [place.street, place.city, place.state, place.zip, place.country].filter(Boolean).join(', ')

export default function StorePos() {
    const { data, failed } = useLoaded('/api/vendor/pos')
    const [query, setQuery] = useState('')
    const [category, setCategory] = useState('')
    const [showOut, setShowOut] = useState(false)
    const [cart, setCart] = useState([])
    const [choosing, setChoosing] = useState(null)
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [email, setEmail] = useState('')
    const [received, setReceived] = useState('')
    const [saving, setSaving] = useState(false)
    const [sold, setSold] = useState(null)
    const [paying, setPaying] = useState(false)
    const [method, setMethod] = useState('COD')
    const [delivering, setDelivering] = useState(false)
    const [locations, setLocations] = useState([])
    const [place, setPlace] = useState(null)
    const [draft, setDraft] = useState(emptyPlace)
    const [adding, setAdding] = useState(false)
    const orderForm = useRef(null)

    const products = data?.products || []
    const currency = data?.currency
    const categories = useMemo(() => {
        const groups = new Map()
        for (const product of products) {
            const group = groups.get(product.category) || { name: product.category, count: 0, image: product.images[0] }
            group.count += 1
            if (!group.image) group.image = product.images[0]
            groups.set(product.category, group)
        }
        return [...groups.values()]
    }, [products])

    const shown = useMemo(() => {
        const q = query.trim().toLowerCase()
        return products.filter((product) => {
            if (!showOut && product.quantity < 1) return false
            if (category && product.category !== category) return false
            if (!q) return true
            return [product.name, product.sku, product.category].some((value) => value?.toLowerCase().includes(q))
        })
    }, [products, query, category, showOut])

    const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0)
    const deliveryFee = data?.freeDeliveryFrom != null && total >= data.freeDeliveryFrom ? 0 : (data?.deliveryFee || 0)
    const deliveryTotal = total + deliveryFee
    const cash = received === '' ? total : Number(received)
    const change = Number.isFinite(cash) ? cash - total : 0

    useEffect(() => {
        setReceived('')
    }, [total])

    const add = (product, variant) => {
        const key = lineKey(product.id, variant?.id)
        const available = variant ? variant.quantity : product.quantity
        if (available < 1) return
        setCart((lines) => {
            const current = lines.find((line) => line.key === key)
            if (current) {
                if (current.quantity >= available) return lines
                return lines.map((line) => line.key === key ? { ...line, quantity: line.quantity + 1 } : line)
            }
            return [...lines, {
                key,
                productId: product.id,
                variantId: variant?.id || null,
                name: variant ? `${product.name} (${optionName(product, variant)})` : product.name,
                image: variant ? product.colors.find((item) => item.id === variant.colorId)?.images[0] || product.images[0] : product.images[0],
                price: product.price,
                quantity: 1,
                available,
            }]
        })
        setChoosing(null)
        setSold(null)
    }

    const changeQty = (key, quantity) => {
        setCart((lines) => lines.flatMap((line) => {
            if (line.key !== key) return [line]
            if (quantity < 1) return []
            return [{ ...line, quantity: Math.min(quantity, line.available) }]
        }))
    }

    const pick = (product) => {
        if (product.quantity < 1) return
        if (product.variants.length) setChoosing(product)
        else add(product)
    }

    const openPay = (event) => {
        event.preventDefault()
        if (!cart.length || saving) return
        setMethod('COD')
        setReceived('')
        setPaying(true)
    }

    const finish = (order) => {
        setCart([])
        setName('')
        setPhone('')
        setEmail('')
        setReceived('')
        setPaying(false)
        setDelivering(false)
        setPlace(null)
        setDraft(emptyPlace)
        setSold(order)
    }

    const charge = async () => {
        if (!cart.length || saving || method !== 'COD' || cash < total) return
        setSaving(true)
        const order = await notify(api('/api/vendor/pos', {
            method: 'POST',
            body: {
                name,
                phone,
                email,
                expectedTotal: total,
                items: cart.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
            },
        }), 'Saving the sale...', 'Sale saved')
        setSaving(false)
        if (!order) return
        finish(order)
    }

    const openDelivery = async () => {
        if (!cart.length || saving) return
        if (!orderForm.current?.reportValidity()) return
        setPlace(null)
        setDraft(emptyPlace)
        setAdding(false)
        setLocations([])
        setDelivering(true)
        try {
            const found = await api(`/api/vendor/pos/locations?phone=${encodeURIComponent(phone)}`)
            setLocations(found)
            setAdding(!found.length)
        } catch {
            setAdding(true)
        }
    }

    const sendDelivery = async () => {
        const chosen = adding ? draft : place
        if (!cart.length || saving || !chosen?.street || !chosen.city || !chosen.state || !chosen.zip || !chosen.country) return
        setSaving(true)
        const order = await notify(api('/api/vendor/pos', {
            method: 'POST',
            body: {
                name,
                phone,
                email,
                delivery: true,
                ...chosen,
                expectedTotal: deliveryTotal,
                items: cart.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
            },
        }), 'Saving the delivery...', 'Delivery order saved')
        setSaving(false)
        if (!order) return
        finish(order)
    }

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    return (
        <div data-fill className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
            <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-100 bg-white">
                <div className="shrink-0 space-y-3 border-b border-slate-100 p-3">
                    <div className="flex items-center gap-3">
                        <label className="relative min-w-0 flex-1">
                            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." className={`${field} pl-9`} />
                        </label>
                        <div className="flex shrink-0 items-center gap-2 text-sm text-slate-600">
                            <Toggle checked={showOut} onChange={(event) => setShowOut(event.target.checked)} label="Show out of stock" />
                            <span className="cursor-pointer whitespace-nowrap" onClick={() => setShowOut((value) => !value)}>Show out of stock</span>
                        </div>
                    </div>
                    {categories.length > 0 && (
                        <div>
                            <p className="mb-2 text-sm font-medium text-slate-800">Categories ({categories.length})</p>
                            <div className="no-scrollbar flex gap-2 overflow-x-auto">
                                <button type="button" onClick={() => setCategory('')} className={`flex min-w-[148px] items-center gap-2 rounded-xl border px-2 py-2 text-left ${category === '' ? 'border-green-600 bg-green-50' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                    <span className="grid size-10 place-items-center rounded-lg bg-slate-50 text-xs font-medium text-slate-500">All</span>
                                    <span>
                                        <span className="block text-sm font-medium text-slate-800">All products</span>
                                        <span className="text-xs text-slate-400">{products.length} items</span>
                                    </span>
                                </button>
                                {categories.map((item) => (
                                    <button key={item.name} type="button" onClick={() => setCategory(item.name)} className={`flex min-w-[168px] items-center gap-2 rounded-xl border px-2 py-2 text-left ${category === item.name ? 'border-green-600 bg-green-50' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                        <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-50">
                                            <ProductImage src={item.image} alt="" width={40} height={40} className="max-h-10 object-contain" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block truncate text-sm font-medium text-slate-800">{item.name}</span>
                                            <span className="text-xs text-slate-400">{item.count} {item.count === 1 ? 'item' : 'items'}</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <div className="min-h-0 flex-1 overflow-auto p-3">
                    {shown.length ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                            {shown.map((product) => (
                                <button key={product.id} type="button" onClick={() => pick(product)} disabled={product.quantity < 1} className="rounded-xl border border-slate-100 bg-white p-2 text-left hover:border-green-300 disabled:cursor-not-allowed disabled:opacity-60">
                                    <span className="mb-2 flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                                        <ProductImage src={product.images[0]} alt="" width={180} height={180} className="max-h-full max-w-full object-contain" />
                                    </span>
                                    <span className="block truncate text-sm font-medium text-slate-800">{product.name}</span>
                                    <span className="mt-1 block text-sm font-medium text-slate-800">{formatMoney(product.price, product.currency)}</span>
                                    <span className="text-xs text-slate-400">{product.quantity > 0 ? `Stock ${product.quantity}` : 'Out of stock'}</span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="py-16 text-center text-slate-400">{products.length ? 'No products match that search' : 'No products yet'}</p>
                    )}
                </div>
            </section>

            <form ref={orderForm} onSubmit={openPay} className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-slate-100 bg-white lg:w-[360px]">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                    <h2 className="text-sm font-medium text-slate-800">Current order</h2>
                    <div className="flex items-center gap-3">
                        {sold && <p className="text-sm text-green-700">{sold.status === 'DELIVERED' ? `Saved. ${formatMoney(sold.total, sold.currency)} paid.` : `Delivery ${formatMoney(sold.total, sold.currency)}.`}</p>}
                        {cart.length > 0 && (
                            <button type="button" onClick={() => setCart([])} className="text-sm font-medium text-green-700 hover:underline">
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                <div className="space-y-1.5 border-b border-slate-100 px-3 py-2">
                    <div className="flex gap-1.5">
                        <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Customer name" className={compact} />
                        <input required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone number" className={compact} />
                    </div>
                    <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email, optional" className={compact} />
                </div>

                <div className="min-h-0 flex-1 space-y-3 overflow-auto p-4">
                    {cart.length ? cart.map((line) => (
                        <div key={line.key} className="flex items-start gap-3">
                            <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                                <ProductImage src={line.image} alt="" width={48} height={48} className="max-h-12 object-contain" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-slate-800">{line.name}</p>
                                <p className="text-sm text-slate-500">{formatMoney(line.price, currency)}</p>
                                <div className="mt-2 flex items-center gap-2">
                                    <button type="button" onClick={() => changeQty(line.key, line.quantity - 1)} className="grid size-7 place-items-center rounded-md border border-slate-200 text-slate-600" aria-label={`Fewer ${line.name}`}>
                                        <Minus size={13} />
                                    </button>
                                    <span className="w-5 text-center text-sm text-slate-800">{line.quantity}</span>
                                    <button type="button" onClick={() => changeQty(line.key, line.quantity + 1)} className="grid size-7 place-items-center rounded-md border border-slate-200 text-slate-600" aria-label={`More ${line.name}`}>
                                        <Plus size={13} />
                                    </button>
                                    <button type="button" onClick={() => changeQty(line.key, 0)} className="ml-auto text-slate-400 hover:text-red-500" aria-label={`Remove ${line.name}`}>
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                            <p className="shrink-0 text-sm font-medium text-slate-800">{formatMoney(line.price * line.quantity, currency)}</p>
                        </div>
                    )) : <p className="py-8 text-center text-sm text-slate-400">Tap a product to add it</p>}
                </div>

                <div className="space-y-3 border-t border-slate-100 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-500">
                        <span>Sub-total</span>
                        <span>{formatMoney(total, currency)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-800">Total</span>
                        <span className="text-lg font-semibold text-slate-800">{formatMoney(total, currency)}</span>
                    </div>
                    <div className="flex gap-2">
                        <button type="submit" disabled={!cart.length || saving} className="h-[42px] min-w-0 flex-1 rounded-lg bg-green-700 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50">
                            Charge {formatMoney(total, currency)}
                        </button>
                        <button type="button" onClick={openDelivery} disabled={!cart.length || saving} className="h-[42px] shrink-0 rounded-lg border border-green-700 px-3 text-sm font-medium text-green-800 hover:bg-green-50 disabled:opacity-50">
                            Delivery
                        </button>
                    </div>
                </div>
            </form>

            {paying && (
                <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/30 p-4">
                    <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-lg">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h2 className="text-sm font-medium text-slate-800">Payment method</h2>
                            <button type="button" onClick={() => setPaying(false)} className="text-sm text-slate-500">Close</button>
                        </div>
                        <p className="mb-3 text-sm text-slate-500">Total {formatMoney(total, currency)}</p>
                        <div className="space-y-2">
                            <button type="button" onClick={() => setMethod('COD')} className={`flex w-full items-center gap-2 rounded-lg border px-3 py-3 text-left text-sm ${method === 'COD' ? 'border-green-600 bg-green-50 font-medium text-green-800' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                                <Banknote size={16} /> Cash
                            </button>
                            <button type="button" disabled className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-3 text-left text-sm text-slate-400">
                                <span>Stripe</span>
                                <span>Coming soon</span>
                            </button>
                        </div>
                        {method === 'COD' && (
                            <div className="mt-3 space-y-3">
                                <label className="block text-sm text-slate-500">
                                    Cash received
                                    <input type="number" min="0" step="any" value={received} onChange={(event) => setReceived(event.target.value)} placeholder={String(total || 0)} className={`${field} mt-1`} />
                                </label>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-500">Change to give back</span>
                                    <span className="font-medium text-slate-800">{formatMoney(Math.max(0, change), currency)}</span>
                                </div>
                            </div>
                        )}
                        <button type="button" onClick={charge} disabled={saving || method !== 'COD' || cash < total} className="mt-4 h-[42px] w-full rounded-lg bg-green-700 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50">
                            Charge {formatMoney(total, currency)}
                        </button>
                    </div>
                </div>
            )}

            {delivering && (
                <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/30 p-4">
                    <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-lg">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h2 className="text-sm font-medium text-slate-800">Delivery location</h2>
                            <button type="button" onClick={() => setDelivering(false)} className="text-sm text-slate-500">Close</button>
                        </div>
                        <p className="mb-3 text-sm text-slate-500">Total {formatMoney(deliveryTotal, currency)}{deliveryFee > 0 ? ` with ${formatMoney(deliveryFee, currency)} delivery` : ''}</p>
                        {locations.length > 0 && !adding && (
                            <div className="space-y-2">
                                {locations.map((item) => (
                                    <button key={placeLabel(item)} type="button" onClick={() => setPlace(item)} className={`flex w-full items-start gap-2 rounded-lg border px-3 py-3 text-left text-sm ${place && placeLabel(place) === placeLabel(item) ? 'border-green-600 bg-green-50 font-medium text-green-800' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                                        <MapPin size={16} className="mt-0.5 shrink-0" />
                                        <span>{placeLabel(item)}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                        {adding ? (
                            <div className="space-y-2">
                                <input required value={draft.street} onChange={(event) => setDraft({ ...draft, street: event.target.value })} placeholder="Street" className={field} />
                                <div className="flex gap-2">
                                    <input required value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} placeholder="City" className={field} />
                                    <input required value={draft.state} onChange={(event) => setDraft({ ...draft, state: event.target.value })} placeholder="State" className={field} />
                                </div>
                                <div className="flex gap-2">
                                    <input required value={draft.zip} onChange={(event) => setDraft({ ...draft, zip: event.target.value })} placeholder="Zip code" className={field} />
                                    <input required value={draft.country} onChange={(event) => setDraft({ ...draft, country: event.target.value })} placeholder="Country" className={field} />
                                </div>
                            </div>
                        ) : (
                            <button type="button" onClick={() => { setAdding(true); setPlace(null) }} className="mt-3 text-sm font-medium text-green-700 hover:underline">
                                Add location
                            </button>
                        )}
                        {adding && locations.length > 0 && (
                            <button type="button" onClick={() => setAdding(false)} className="mt-3 text-sm font-medium text-green-700 hover:underline">
                                Choose location
                            </button>
                        )}
                        <button type="button" onClick={sendDelivery} disabled={saving || (adding ? !draft.street || !draft.city || !draft.state || !draft.zip || !draft.country : !place)} className="mt-4 h-[42px] w-full rounded-lg bg-green-700 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50">
                            Place delivery {formatMoney(deliveryTotal, currency)}
                        </button>
                    </div>
                </div>
            )}

            {choosing && (
                <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/30 p-4">
                    <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-lg">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h2 className="text-sm font-medium text-slate-800">{choosing.name}</h2>
                            <button type="button" onClick={() => setChoosing(null)} className="text-sm text-slate-500">Close</button>
                        </div>
                        <div className="space-y-2">
                            {choosing.variants.map((variant) => (
                                <button key={variant.id} type="button" disabled={!variant.quantity} onClick={() => add(choosing, variant)} className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:text-slate-400">
                                    <span>{optionName(choosing, variant)}</span>
                                    <span>{variant.quantity ? `${variant.quantity} left` : 'Sold out'}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
