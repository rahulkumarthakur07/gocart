// Only used until the real currencies have loaded, or if they cannot load.
const fallback = { symbol: process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$', decimalPlaces: 2, locale: 'en-US' }

// currency is the one the amount is in: the product's, the order's, or the platform default.
// 29 -> $29, 23.2 -> $23.20, 1234.5 -> $1,234.50, and with letters 1200 -> Rs 1,200
export function formatMoney(value, currency) {
    const { symbol, decimalPlaces, locale } = currency || fallback
    const amount = Number((Number(value) || 0).toFixed(decimalPlaces))
    const digits = Number.isInteger(amount) ? 0 : decimalPlaces
    const space = /[\p{L}.]$/u.test(symbol) ? '\u00a0' : ''
    return symbol + space + amount.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function offerLabel(offer, currency) {
    return offer.type === 'PERCENT' ? `${offer.value}% off` : `${formatMoney(offer.value, currency)} off`
}

// The smallest amount a price field accepts: 0.01, or 1 in a currency without decimals.
export const priceStep = (currency) => 1 / 10 ** (currency || fallback).decimalPlaces
