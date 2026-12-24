// The confirmed email address of a checkout. Only its id is kept, in this tab, so a reload or a
// failed order does not ask for another code. The API decides whether it still counts.
const KEY = 'gocart_checkout'

// { id, email, verified, until, resendAt }, or null.
export function savedCheckout() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(KEY))
        return saved?.until > Date.now() ? saved : null
    } catch {
        return null
    }
}

export function saveCheckout(checkout) {
    try {
        if (checkout) sessionStorage.setItem(KEY, JSON.stringify(checkout))
        else sessionStorage.removeItem(KEY)
    } catch {
        // Without storage a reload asks again.
    }
}

export const sameEmail = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()

// A request that got no answer has no status.
export const checkoutError = (error) => error.status ? error.message : 'No connection. Your cart is saved. Check your internet and try again.'
