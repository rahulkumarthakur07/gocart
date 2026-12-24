import { api } from "./api"

const KEY = 'gocart_visitor'

// randomUUID only exists on https and localhost.
const newId = () => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'
    .replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16))

// Throws when storage is blocked.
function visitor() {
    let visitorId = localStorage.getItem(KEY)
    if (!visitorId) {
        visitorId = newId()
        localStorage.setItem(KEY, visitorId)
    }
    return visitorId
}

// The random id of this browser, or a new one each time when storage is blocked.
export function knownVisitor() {
    try {
        return visitor()
    } catch {
        return newId()
    }
}

// Tells the API that this browser saw a store ({ storeId }) or a product ({ productId }). The
// id is random and says nothing about the person. A failure must never bother the shopper.
export function recordVisit(page) {
    try {
        api('/api/visits', { method: 'POST', body: { visitorId: visitor(), ...page } }).catch(() => {})
    } catch {
        // Storage is blocked: this visit is not counted.
    }
}
