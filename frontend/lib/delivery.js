import { formatMoney } from "./money"

// store is one from the API, with its currency.
export function deliveryText({ deliveryFee, freeDeliveryFrom, currency }) {
    if (!deliveryFee) return 'Free delivery'
    const fee = `Delivery ${formatMoney(deliveryFee, currency)}`
    return freeDeliveryFrom ? `${fee}, free from ${formatMoney(freeDeliveryFrom, currency)}` : fee
}
