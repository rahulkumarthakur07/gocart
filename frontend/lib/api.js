const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(
    /\/$/,
    '',
)

/** e.g. https://api.yetiwize.com/health */
export function getApiHealthUrl() {
    return `${API_URL}/health`
}

export async function fetchApiHealth() {
    const res = await fetch(getApiHealthUrl(), { cache: 'no-store' })
    const data = await res.json().catch(() => ({}))
    return { ok: res.ok, status: res.status, data }
}

// Called after something is saved, so that what is on the screen can load again.
const listeners = new Set()
export function onChange(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}
// These change nothing that a page has loaded.
const QUIET = /^\/api\/(cart|checkout|visits|share-links|uploads)\b/

export async function api(path, { method = 'GET', body, token } = {}) {
    const authToken = token ?? (typeof window !== 'undefined' ? localStorage.getItem('gocart_token') : null)

    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
        const error = new Error(data.error || 'Request failed')
        error.status = res.status
        error.data = data
        throw error
    }
    if (method !== 'GET' && !QUIET.test(path)) listeners.forEach((listener) => listener())
    return data
}
