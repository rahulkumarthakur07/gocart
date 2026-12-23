const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '')

// Uploaded images are stored as /uploads/... and served by the API.
export function imageUrl(src) {
    if (!src) return null
    return typeof src === 'string' && src.startsWith('/uploads/') ? `${API_URL}${src}` : src
}
