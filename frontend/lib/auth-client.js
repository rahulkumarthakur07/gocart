import { api } from './api'
import { isOpen } from './store-status'

const TOKEN_KEY = 'gocart_token'
const USER_KEY = 'gocart_user'

export function saveSession({ token, user }) {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    window.dispatchEvent(new Event('gocart-auth'))
}

export function clearSession() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    window.dispatchEvent(new Event('gocart-auth'))
}

export function getToken() {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
    if (typeof window === 'undefined') return null
    try {
        return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
    } catch {
        return null
    }
}

// The stored user can be out of date (a store gets approved, a role changes), so
// protected pages ask the API who is signed in. Returns null when nobody is.
export async function fetchCurrentUser() {
    if (!getToken()) return null
    try {
        const { user } = await api('/api/auth/me')
        localStorage.setItem(USER_KEY, JSON.stringify(user))
        return user
    } catch (error) {
        if (error.status !== 401) throw error
        clearSession()
        return null
    }
}

export function homePathFor(user) {
    if (user?.role === 'ADMIN') return '/admin'
    if (user?.role === 'VENDOR' || user?.staff) return '/store'
    return '/orders'
}

// The sign-in page that returns to the current one, with its filters.
export const loginPath = () => `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`

// Carries ?next= along to the next sign-in step, e.g. from register to the code page.
export function nextQuery() {
    const next = new URLSearchParams(window.location.search).get('next')
    return next ? `&next=${encodeURIComponent(next)}` : ''
}

// Where to go once signed in. `navigate` is from useNavigate().
export function redirectAfterAuth(user, navigate) {
    // ?next=/cart returns the shopper to where they were. Only paths on this site are followed.
    const next = new URLSearchParams(window.location.search).get('next')
    if (next && /^\/(?![\/\\])/.test(next)) {
        navigate(next)
        return
    }
    if (user?.role === 'ADMIN') {
        navigate('/admin')
        return
    }
    const store = user?.role === 'VENDOR' ? user.store : user?.staff?.store
    if (isOpen(store)) {
        navigate('/store')
        return
    }
    navigate('/')
}
