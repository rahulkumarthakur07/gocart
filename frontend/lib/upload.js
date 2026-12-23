import { getToken } from './auth-client'

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '')
export const MAX_BYTES = 4 * 1024 * 1024
export const TOO_LARGE = 'Images must be 4 MB or smaller'

// Sends one image to the API, which stores a large and a small version. Returns the path of
// the large one; lib/images.js finds the small one from it.
export async function uploadImage(file) {
    if (file.size > MAX_BYTES) throw new Error(TOO_LARGE)
    const res = await fetch(`${API_URL}/api/uploads`, {
        method: 'POST',
        headers: {
            'Content-Type': file.type || 'application/octet-stream',
            Authorization: `Bearer ${getToken()}`,
        },
        body: file,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Upload failed')
    return data.url
}
