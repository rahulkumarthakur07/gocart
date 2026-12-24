import { useCallback } from "react"
import { useRouter } from "next/navigation"

// How the whole site moves between pages. components/Link.jsx and useNavigate() both end up in
// here; do not use next/link or router.push directly. What "back" does follows from four rules:
//
// 1. Another page is a step: "back" returns to the page before it.
// 2. A change on the same page (search, filter, page number) is not a step.
// 3. A page someone is only passing through (sign-in, or `replace: true`) is not kept.
// 4. Opening a list or menu page (cart, shop, orders...) that is already in the history goes
//    back to it, instead of adding it again. A single item always is a step, so "back" from a
//    product returns to the cart or list it was opened from, also if it was opened before.
//
// Rule 4 needs the browser's Navigation API. Without it the page is added, as usual.

const passing = ['/login', '/register', '/verify-otp', '/forgot-password', '/reset-password', '/loading']

// The pages of a single item.
const item = /^\/(product|b\/[^/]+\/products|store\/inventory|store\/categories|store\/links|admin\/templates)\/./

function entriesBefore() {
    const { navigation } = window
    return navigation?.currentEntry ? navigation.entries().slice(0, navigation.currentEntry.index) : []
}

export function useNavigate() {
    const router = useRouter()

    return useCallback((href, { replace = false, scroll = true } = {}) => {
        const { location } = window
        const url = new URL(href, location.href)
        const leaving = passing.includes(location.pathname)
        // Where to go after signing in, kept from one sign-in page to the next.
        const next = new URLSearchParams(location.search).get('next')
        if (leaving && next && passing.includes(url.pathname) && !url.searchParams.has('next')) url.searchParams.set('next', next)
        const path = url.pathname + url.search + url.hash

        if (url.pathname === location.pathname) return router.replace(path, { scroll })

        const drop = replace || leaving
        // A redirect only looks at the page right before it, so it never skips one.
        const known = drop ? entriesBefore().slice(-1) : item.test(url.pathname) ? [] : entriesBefore()
        const entry = !url.hash && known.findLast((before) => before.url === url.href)
        if (entry) {
            window.navigation.traverseTo(entry.key).finished.then(() => {
                // This was a click, not "back": start at the top, with current data.
                window.scrollTo(0, 0)
                router.refresh()
            }).catch(() => {})
            return
        }
        if (drop) router.replace(path, { scroll })
        else router.push(path, { scroll })
    }, [router])
}
