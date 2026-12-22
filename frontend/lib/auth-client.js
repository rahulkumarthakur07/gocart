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

export function redirectAfterAuth(user, router) {
    if (user?.role === 'ADMIN') {
        router.push('/admin')
        return
    }
    if (user?.role === 'VENDOR' && user?.store?.status === 'approved' && user?.store?.isActive) {
        router.push('/store')
        return
    }
    router.push('/')
}
