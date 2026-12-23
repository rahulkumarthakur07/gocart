import toast from "react-hot-toast"

// Shows progress for an API call. Resolves to its result, or to null if it failed.
export async function notify(promise, loading, success) {
    try {
        return await toast.promise(promise, { loading, success, error: (error) => error.message })
    } catch {
        return null
    }
}
