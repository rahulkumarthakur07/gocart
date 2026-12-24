import toast from "react-hot-toast"
import { knownVisitor } from "./visits"

// Which tracked link brought this browser to a store, until it orders there or a week passes:
// { [storeId]: { linkId, clickedAt } }. A later link of the same store takes its place. The API
// checks all of it again when an order is placed.
const KEY = 'gocart_share_links'
const KEEP = 7 * 24 * 60 * 60 * 1000

// Without storage nothing is remembered, and the shopper must not notice.
function read() {
    try {
        const all = Object.entries(JSON.parse(localStorage.getItem(KEY)) || {})
        return Object.fromEntries(all.filter(([, { clickedAt }]) => Date.now() - clickedAt < KEEP))
    } catch {
        return {}
    }
}
function write(links) {
    try {
        localStorage.setItem(KEY, JSON.stringify(links))
    } catch {}
}

export const rememberLink = ({ storeId, linkId }) => write({ ...read(), [storeId]: { linkId, clickedAt: Date.now() } })

export const forgetLinks = (storeIds) => write(Object.fromEntries(Object.entries(read()).filter(([id]) => !storeIds.includes(id))))

// What an order at these stores says about where the shopper came from.
export function linksFor(storeIds) {
    const links = read()
    const shareLinkIds = storeIds.map((id) => links[id]?.linkId).filter(Boolean)
    return shareLinkIds.length ? { visitorId: knownVisitor(), shareLinkIds } : {}
}

export async function copyLink(url) {
    try {
        await navigator.clipboard.writeText(url)
        toast.success('Link copied')
    } catch {
        toast.error('Could not copy the link')
    }
}
