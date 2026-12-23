'use client'
import { useEffect, useMemo, useState } from "react"
import Loading from "@/components/Loading"
import toast from "react-hot-toast"
import Avatar from "@/components/Avatar"
import ProductImage from "@/components/ProductImage"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { optionText } from "@/lib/options"
import { can } from "@/lib/permissions"
import DashboardPagination, { paginate } from "@/components/dashboard/DashboardPagination"
import StatusPill from "@/components/dashboard/StatusPill"
import { Search, ShoppingBag } from "lucide-react"

const FLOW = ['ORDER_PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED']

// Orders move forward only, and can be cancelled until they ship.
const nextStatuses = (status) => {
    if (!FLOW.includes(status)) return []
    const later = FLOW.slice(FLOW.indexOf(status) + 1)
    return FLOW.indexOf(status) < FLOW.indexOf('SHIPPED') && can('orders.write') ? [...later, 'CANCELLED'] : later
}

export default function StoreOrders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)


    const fetchOrders = async () => {
       try {
           setOrders(await api('/api/vendor/orders'))
       } catch (error) {
           toast.error(error.message)
       }
       setLoading(false)
    }

    const updateOrderStatus = async (orderId, status) => {
        if (status === 'CANCELLED' && !confirm('Cancel this order? The items go back into stock.')) return
        const updated = await notify(
            api(`/api/vendor/orders/${orderId}/status`, { method: 'PATCH', body: { status } }),
            'Updating order...', 'Order updated',
        )
        if (updated) setOrders((current) => current.map((order) => order.id === orderId ? updated : order))
    }

    const openModal = (order) => {
        setSelectedOrder(order)
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setSelectedOrder(null)
        setIsModalOpen(false)
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase()
        if (!term) return orders
        return orders.filter((order) =>
            [order.user?.name, order.paymentMethod, order.status, order.coupon?.code].some((value) => String(value || '').toLowerCase().includes(term))
        )
    }, [orders, query])

    const paged = paginate(filtered, page, 8)

    if (loading) return <Loading />

    return (
        <>
            {orders.length === 0 ? (
                <p>No orders found</p>
            ) : (
                <div className="overflow-hidden rounded-xl border border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                        <p className="text-sm text-slate-500">{filtered.length} orders</p>
                        <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-400">
                            <Search size={16} />
                            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Search" className="bg-transparent text-slate-700 outline-none" />
                        </label>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-slate-50/80 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 text-left font-medium"><span className="inline-flex items-center gap-2"><ShoppingBag size={14} /> Customer</span></th>
                                    <th className="px-4 py-3 text-left font-medium">Total</th>
                                    <th className="hidden px-4 py-3 text-left font-medium md:table-cell">Payment</th>
                                    <th className="hidden px-4 py-3 text-left font-medium lg:table-cell">Coupon</th>
                                    <th className="px-4 py-3 text-left font-medium">Status</th>
                                    <th className="hidden px-4 py-3 text-left font-medium xl:table-cell">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paged.items.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70"
                                        onClick={() => openModal(order)}
                                    >
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar src={order.user?.image} name={order.user?.name} size={28} />
                                                <span className="font-medium text-slate-800">{order.user?.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(order.total, order.currency)}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{order.paymentMethod}</td>
                                        <td className="hidden px-4 py-3 lg:table-cell">
                                            {order.isCouponUsed ? (
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600">
                                                    {order.coupon?.code}
                                                </span>
                                            ) : (
                                                "—"
                                            )}
                                        </td>
                                        <td className="px-4 py-3" onClick={(e) => { e.stopPropagation() }}>
                                            <div className="flex items-center gap-2">
                                                <StatusPill value={order.status} />
                                                {can('orders.write', 'shipping.write') && <select
                                                    value={order.status}
                                                    onChange={e => updateOrderStatus(order.id, e.target.value)}
                                                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600"
                                                >
                                                    {[order.status, ...nextStatuses(order.status)].map((status) => <option key={status} value={status}>{status}</option>)}
                                                </select>}
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-500 xl:table-cell">
                                            {new Date(order.createdAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
                </div>
            )}

            {/* Modal */}
            {isModalOpen && selectedOrder && (
                <div onClick={closeModal} className="fixed inset-0 flex items-center justify-center bg-black/50 text-slate-700 text-sm backdrop-blur-xs z-50" >
                    <div onClick={e => e.stopPropagation()} className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-screen overflow-y-auto p-6 relative">
                        <h2 className="text-xl font-semibold text-slate-900 mb-4 text-center">
                            Order Details
                        </h2>

                        {/* Customer Details */}
                        <div className="mb-4">
                            <h3 className="font-semibold mb-2">Customer Details</h3>
                            <p><span className="text-green-700">Name:</span> {selectedOrder.user?.name}</p>
                            <p><span className="text-green-700">Email:</span> {selectedOrder.user?.email}</p>
                            <p><span className="text-green-700">Phone:</span> {selectedOrder.address?.phone}</p>
                            <p><span className="text-green-700">Address:</span> {`${selectedOrder.address?.street}, ${selectedOrder.address?.city}, ${selectedOrder.address?.state}, ${selectedOrder.address?.zip}, ${selectedOrder.address?.country}`}</p>
                        </div>

                        {/* Products */}
                        <div className="mb-4">
                            <h3 className="font-semibold mb-2">Products</h3>
                            <div className="space-y-2">
                                {selectedOrder.orderItems.map((item, i) => (
                                    <div key={i} className="flex items-center gap-4 border border-slate-100 shadow rounded p-2">
                                        <ProductImage
                                            src={item.image || item.product.images?.[0]}
                                            alt={item.product?.name}
                                            width={64}
                                            height={64}
                                            className="w-16 h-16 object-cover rounded"
                                        />
                                        <div className="flex-1">
                                            <p className="text-slate-800">{item.product?.name}</p>
                                            {optionText(item) && <p>{optionText(item)}</p>}
                                            <p>Qty: {item.quantity}</p>
                                            <p>Price: {formatMoney(item.price, selectedOrder.currency)}{item.offer && ` (${item.offer.name}, was ${formatMoney(item.originalPrice, selectedOrder.currency)})`}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payment & Status */}
                        <div className="mb-4">
                            <p><span className="text-green-700">Subtotal:</span> {formatMoney(selectedOrder.subtotal, selectedOrder.currency)}</p>
                            {selectedOrder.offerDiscount > 0 && <p><span className="text-green-700">Offers:</span> -{formatMoney(selectedOrder.offerDiscount, selectedOrder.currency)}</p>}
                            {selectedOrder.couponDiscount > 0 && <p><span className="text-green-700">Coupon discount:</span> -{formatMoney(selectedOrder.couponDiscount, selectedOrder.currency)}</p>}
                            <p><span className="text-green-700">Total:</span> {formatMoney(selectedOrder.total, selectedOrder.currency)}</p>
                            <p><span className="text-green-700">Payment Method:</span> {selectedOrder.paymentMethod}</p>
                            <p><span className="text-green-700">Paid:</span> {selectedOrder.isPaid ? "Yes" : "No"}</p>
                            {selectedOrder.isCouponUsed && (
                                <p><span className="text-green-700">Coupon:</span> {selectedOrder.coupon.code} ({selectedOrder.coupon.discount}% off)</p>
                            )}
                            <p><span className="text-green-700">Status:</span> {selectedOrder.status}</p>
                            <p><span className="text-green-700">Order Date:</span> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end">
                            <button onClick={closeModal} className="px-4 py-2 bg-slate-200 rounded hover:bg-slate-300" >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
