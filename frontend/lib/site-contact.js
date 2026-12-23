import { useEffect, useState } from "react"
import { api } from "./api"

let loading

// How to reach the marketplace, as admins filled it in. Null until loaded; empty fields are ''.
export function useSiteContact() {
    const [contact, setContact] = useState(null)
    useEffect(() => {
        loading ??= api('/api/contact').catch(() => { loading = null; return null })
        loading.then(setContact)
    }, [])
    return contact
}
