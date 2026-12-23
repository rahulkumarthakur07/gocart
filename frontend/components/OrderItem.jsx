'use client'
import { DotIcon } from "lucide-react";
import { useSelector } from "react-redux";
import Rating from "./Rating";
import { useState } from "react";
import OrderReturns from "./OrderReturns";
import RatingModal from "./RatingModal";
import ProductImage from "./ProductImage";
import { formatMoney } from "@/lib/money";
import { optionText } from "@/lib/options";

const Tracking = ({ order: { courier, trackingNumber, trackingUrl }, className }) => (courier || trackingNumber || trackingUrl) && (
    <div className={`text-xs ${className}`}>
        {(courier || trackingNumber) && <p className="break-words">{[courier, trackingNumber].filter(Boolean).join(': ')}</p>}
        {trackingUrl && <a href={trackingUrl} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">Track parcel</a>}
    </div>
)

const OrderItem = ({ order, onCancel, onChange }) => {

    const [ratingModal, setRatingModal] = useState(null);

    const { ratings } = useSelector(state => state.rating);

    return (
        <>
            <tr className="text-sm">
                <td className="text-left">
                    <div className="flex flex-col gap-6">
                        {order.orderItems.map((item, index) => (
                            <div key={index} className="flex items-center gap-4">
                                <div className="w-20 aspect-square bg-slate-100 flex items-center justify-center rounded-md">
                                    <ProductImage
                                        className="h-14 w-auto"
                                        src={item.image || item.product.images[0]}
                                        width={50}
                                        height={50}
                                    />
                                </div>
                                <div className="flex flex-col justify-center text-sm">
                                    <p className="font-medium text-slate-600 text-base">{item.product.name}</p>
                                    {optionText(item) && <p>{optionText(item)}</p>}
                                    <p>{formatMoney(item.price, order.currency)} Qty : {item.quantity} </p>
                                    <p className="mb-1">{new Date(order.createdAt).toDateString()}</p>
                                    <div>
                                        {ratings.find(rating => order.id === rating.orderId && item.product.id === rating.productId)
                                            ? <Rating value={ratings.find(rating => order.id === rating.orderId && item.product.id === rating.productId).rating} />
                                            : <button onClick={() => setRatingModal({ orderId: order.id, productId: item.product.id, itemId: item.id })} className={`text-green-500 hover:bg-green-50 transition ${order.status !== "DELIVERED" && 'hidden'}`}>Rate Product</button>
                                        }</div>
                                    {ratingModal?.itemId === item.id && <RatingModal ratingModal={ratingModal} setRatingModal={setRatingModal} />}
                                </div>
                            </div>
                        ))}
                    </div>
                </td>

                <td className="text-center max-md:hidden">
                    <p>{formatMoney(order.total, order.currency)}</p>
                    {order.deliveryFee > 0 && <p className="text-xs">incl. {formatMoney(order.deliveryFee, order.currency)} delivery</p>}
                    {order.offerDiscount + order.couponDiscount > 0 && <p className="text-xs text-green-600">You saved {formatMoney(order.offerDiscount + order.couponDiscount, order.currency)}</p>}
                </td>

                <td className="text-left max-md:hidden">
                    <p>{order.address.name}, {order.address.street},</p>
                    <p>{order.address.city}, {order.address.state}, {order.address.zip}, {order.address.country},</p>
                    <p>{order.address.phone}</p>
                </td>

                <td className="text-left space-y-2 text-sm max-md:hidden">
                    <div
                        className={`flex items-center justify-center gap-1 rounded-full p-1 ${order.status === 'PROCESSING'
                            ? 'text-yellow-500 bg-yellow-100'
                            : order.status === 'DELIVERED'
                                ? 'text-green-500 bg-green-100'
                                : 'text-slate-500 bg-slate-100'
                            }`}
                    >
                        <DotIcon size={10} className="scale-250" />
                        {order.status.split('_').join(' ').toLowerCase()}
                    </div>
                    <Tracking order={order} className="text-center" />
                    <OrderReturns order={order} onChange={onChange} />
                    {order.status === 'ORDER_PLACED' && <button onClick={() => onCancel(order)} className="w-full text-center text-red-500 hover:text-red-800 transition">Cancel order</button>}
                </td>
            </tr>
            {/* Mobile */}
            <tr className="md:hidden">
                <td colSpan={5}>
                    <p>{order.address.name}, {order.address.street}</p>
                    <p>{order.address.city}, {order.address.state}, {order.address.zip}, {order.address.country}</p>
                    <p>{order.address.phone}</p>
                    <br />
                    <p className="font-medium text-slate-600">Total: {formatMoney(order.total, order.currency)}{order.deliveryFee > 0 && `, incl. ${formatMoney(order.deliveryFee, order.currency)} delivery`}</p>
                    <br />
                    <div className="flex items-center">
                        <span className='text-center mx-auto px-6 py-1.5 rounded bg-green-100 text-green-700' >
                            {order.status.replace(/_/g, ' ').toLowerCase()}
                        </span>
                        {order.status === 'ORDER_PLACED' && <button onClick={() => onCancel(order)} className="mx-auto text-red-500">Cancel order</button>}
                    </div>
                    <Tracking order={order} className="mt-3 text-center" />
                    <OrderReturns order={order} onChange={onChange} className="mt-3" />
                </td>
            </tr>
            <tr>
                <td colSpan={4}>
                    <div className="border-b border-slate-300 w-6/7 mx-auto" />
                </td>
            </tr>
        </>
    )
}

export default OrderItem