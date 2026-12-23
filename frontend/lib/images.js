const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '')

// Uploaded images are stored as /uploads/... and served by the API.
export function imageUrl(src) {
    if (!src) return null
    return typeof src === 'string' && src.startsWith('/uploads/') ? `${API_URL}${src}` : src
}

// The small version, for lists and other small previews. Only uploads named -full.webp have
// one; older uploads, links and demo images are shown as they are.
export function thumbUrl(src) {
    return imageUrl(typeof src === 'string' && src.startsWith('/uploads/') ? src.replace(/-full\.webp$/, '-thumb.webp') : src)
}
