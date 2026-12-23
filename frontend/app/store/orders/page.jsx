'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import ProductImage from "@/components/ProductImage"
import { api } from "@/lib/api"
import { dateFilter, paymentFilter, statusFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"
import { notify } from "@/lib/notify"
import { optionText } from "@/lib/options"
import { can } from "@/lib/permissions"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"

const columns = [
    { label: 'Customer', sort: 'customer' },
    { label: 'Total', sort: 'total', desc: true },
    { label: 'Payment', className: 'hidden md:table-cell', sort: 'payment' },
    { label: 'Coupon', className: 'hidden lg:table-cell' },
    { label: 'Status', sort: 'status' },
    { label: 'Date', className: 'hidden xl:table-cell', sort: 'created', desc: true },
]
const filters = [statusFilter, paymentFilter, dateFilter]

const FLOW = ['ORDER_PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED']

// Orders move forward only, and can be cancelled until they ship.
const nextStatuses = (status) => {
    if (!FLOW.includes(status)) return []
    const later = FLOW.slice(FLOW.indexOf(status) + 1)
    return FLOW.indexOf(status) < FLOW.indexOf('SHIPPED') && can('orders.write') ? [...later, 'CANCELLED'] : later
}

export default function StoreOrders() {
    const list = useList('/api/vendor/orders', { sort: 'created', dir: 'desc' })
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const updateOrderStatus = async (orderId, status) => {
        if (status === 'CANCELLED' && !confirm('Cancel this order? The items go back into stock.')) return
        await notify(
            api(`/api/vendor/orders/${orderId}/status`, { method: 'PATCH', body: { status } }),
            'Updating order...', 'Order updated',
        )
    }

    const openModal = (order) => {
        setSelectedOrder(order)
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setSelectedOrder(null)
        setIsModalOpen(false)
    }

    return (
        <>
            <TableCard
                list={list}
                noun="orders"
                columns={columns}
                filters={filters}
                empty="No orders found"
                renderRow={(order) => (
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
                )}
            />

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
