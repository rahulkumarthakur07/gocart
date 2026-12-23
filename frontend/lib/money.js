const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$'

// 29 -> $29, 23.2 -> $23.20, 1234.5 -> $1,234.50
export function formatMoney(value) {
    const amount = Number(value) || 0
    const digits = Number.isInteger(amount) ? 0 : 2
    return currency + amount.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function offerLabel(offer) {
    return offer.type === 'PERCENT' ? `${offer.value}% off` : `${formatMoney(offer.value)} off`
}
