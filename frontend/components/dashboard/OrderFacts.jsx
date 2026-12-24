import Avatar from "@/components/Avatar"
import ProductImage from "@/components/ProductImage"
import { formatMoney } from "@/lib/money"
import { optionText } from "@/lib/options"

// Who ordered what, where it goes and what it costs, for the drawers of the store and the admin.
const OrderFacts = ({ order, ship = true }) => {
    const { address, currency, user } = order
    // The address the shopper confirmed at checkout. Older orders have none.
    const email = order.contactEmail || user?.email

    const sums = [
        ['Subtotal', formatMoney(order.subtotal, currency)],
        order.offerDiscount > 0 && ['Offers', `-${formatMoney(order.offerDiscount, currency)}`],
        order.couponDiscount > 0 && ['Coupon', `-${formatMoney(order.couponDiscount, currency)}`],
        order.deliveryFee > 0 && ['Delivery', formatMoney(order.deliveryFee, currency)],
    ].filter(Boolean)

    return (
        <>
            <section className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="font-medium text-slate-800">Customer</h3>
                <div className="mt-3 flex items-center gap-3">
                    <Avatar src={user?.image} name={user?.name} size={36} />
                    <div className="min-w-0">
                        <p className="truncate text-slate-800">{user?.name}</p>
                        {email && <a href={`mailto:${email}`} className="block truncate text-green-700 hover:underline">{email}</a>}
                    </div>
                </div>
            </section>

            {ship && (
                <section className="mt-6 border-t border-slate-100 pt-5">
                    <h3 className="font-medium text-slate-800">Ship to</h3>
                    <address className="mt-2 not-italic text-slate-600">
                        <p>{address.name}</p>
                        <p>{address.street}</p>
                        <p>{address.city}, {address.state} {address.zip}</p>
                        <p>{address.country}</p>
                        <p className="mt-1"><a href={`tel:${address.phone}`} className="text-green-700 hover:underline">{address.phone}</a></p>
                    </address>
                </section>
            )}

            <section className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="font-medium text-slate-800">Items</h3>
                <ul className="mt-3 space-y-3">
                    {order.orderItems.map((item) => (
                        <li key={item.id} className="flex items-center gap-3">
                            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                                <ProductImage src={item.image || item.product.images?.[0]} alt={item.product.name} width={48} height={48} className="size-12 object-cover" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-slate-800">{item.quantity} × {item.product.name}</p>
                                {optionText(item) && <p className="text-xs text-slate-400">{optionText(item)}</p>}
                                {item.offer && <p className="text-xs text-slate-400">{item.offer.name}, was {formatMoney(item.originalPrice, currency)}</p>}
                            </div>
                            <span className="shrink-0 text-slate-800">{formatMoney(item.price * item.quantity, currency)}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-6 space-y-1 border-t border-slate-100 pt-5">
                {sums.map(([label, value]) => <p key={label} className="flex justify-between"><span>{label}</span><span>{value}</span></p>)}
                <p className="flex justify-between font-medium text-slate-800"><span>Total</span><span>{formatMoney(order.total, currency)}</span></p>
                {order.refunded > 0 && <p className="flex justify-between"><span>Refunded</span><span>-{formatMoney(order.refunded, currency)}</span></p>}
                <p className="pt-2">{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Stripe'}{order.isCouponUsed && `, coupon ${order.coupon.code} (${order.coupon.discount}% off)`}</p>
            </section>
        </>
    )
}

export default OrderFacts
