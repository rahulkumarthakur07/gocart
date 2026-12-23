import { formatMoney } from "./money"
import { optionText } from "./options"

const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// Prints a summary of one order from GET /api/vendor/orders/:id, in a hidden frame so the
// dashboard around it stays off the paper.
export function printOrder(order, storeName) {
    const money = (value) => escape(formatMoney(value, order.currency))
    const { address } = order
    const lines = order.orderItems.map((item) => `<tr>
        <td>${escape(item.product.name)}${optionText(item) ? `<br><small>${escape(optionText(item))}</small>` : ''}</td>
        <td>${item.quantity}</td><td>${money(item.price)}</td><td>${money(item.price * item.quantity)}</td></tr>`).join('')
    const sums = [
        ['Subtotal', order.subtotal],
        order.offerDiscount > 0 && ['Offers', -order.offerDiscount],
        order.couponDiscount > 0 && ['Coupon', -order.couponDiscount],
        order.deliveryFee > 0 && ['Delivery', order.deliveryFee],
        ['Total', order.total],
    ].filter(Boolean).map(([label, value]) => `<p><b>${label}:</b> ${value < 0 ? '-' : ''}${money(Math.abs(value))}</p>`).join('')

    const frame = document.createElement('iframe')
    frame.style.display = 'none'
    frame.srcdoc = `<!doctype html><title>Order ${escape(order.id)}</title>
        <style>body{font:14px Outfit,sans-serif;color:#1e293b;margin:32px}table{width:100%;border-collapse:collapse;margin:20px 0}
        th,td{text-align:left;padding:8px 0;border-bottom:1px solid #e2e8f0}p{margin:4px 0}small{color:#64748b}</style>
        <h2>${escape(storeName)}</h2>
        <p>Order ${escape(order.id)}</p><p>${escape(new Date(order.createdAt).toLocaleString())}</p>
        <p>Status: ${escape(order.status.replaceAll('_', ' ').toLowerCase())}. Payment: ${escape(order.paymentMethod)}, ${order.isPaid ? 'paid' : 'not paid'}</p>
        <h3>Ship to</h3>
        <p>${escape(address.name)}, ${escape(address.phone)}</p>
        <p>${[address.street, address.city, address.state, address.zip, address.country].map(escape).join(', ')}</p>
        <table><thead><tr><th>Product</th><th>Quantity</th><th>Price</th><th>Total</th></tr></thead><tbody>${lines}</tbody></table>${sums}`
    frame.onload = () => {
        frame.contentWindow.onafterprint = () => frame.remove()
        frame.contentWindow.print()
    }
    document.body.append(frame)
}
