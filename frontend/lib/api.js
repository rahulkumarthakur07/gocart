const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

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
    return data
}
