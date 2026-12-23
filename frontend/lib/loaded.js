import { useEffect, useState } from "react"
import { api, onChange } from "./api"
import { getToken } from "./auth-client"

// Answers of the API, kept while the site is open. A page someone comes back to shows at once.
// An answer older than FRESH_FOR is shown too, and replaced as soon as the new one is in. Any
// change someone saves empties it, and what is on the screen then loads again by itself.
const FRESH_FOR = 20_000
const MOST = 80
const kept = new Map()
const loading = new Map()

// Each account has its own answers.
const keyOf = (path) => `${getToken()} ${path}`

onChange(() => {
    kept.clear()
    loading.clear()
})

function load(path) {
    const key = keyOf(path)
    if (loading.has(key)) return loading.get(key)
    const request = api(path).then((data) => {
        // Asked before a change was saved: the answer may be from before it, so it is not kept.
        if (loading.get(key) === request) {
            kept.delete(key)
            kept.set(key, { data, at: Date.now() })
            if (kept.size > MOST) kept.delete(kept.keys().next().value)
        }
        return data
    }).finally(() => { if (loading.get(key) === request) loading.delete(key) })
    loading.set(key, request)
    return request
}

// Loads `path`, and again when it changes or something is saved. `fresh` is false while `data`
// still belongs to the path before it, so a page can keep its layout without old numbers.
export function useLoaded(path) {
    const [state, setState] = useState({})
    const [round, setRound] = useState(0)

    useEffect(() => onChange(() => setRound((number) => number + 1)), [])

    useEffect(() => {
        if (!path) return
        let current = true
        const known = kept.get(keyOf(path))
        if (known) setState({ path, data: known.data })
        if (known && Date.now() - known.at < FRESH_FOR) return
        load(path)
            .then((data) => current && setState({ path, data }))
            // Without a connection the numbers already on the screen stay.
            .catch((error) => current && setState((old) => (old.path === path && old.data && !error.status ? old : { ...old, path, failed: error.message })))
        return () => { current = false }
    }, [path, round])

    const settled = Boolean(path) && state.path === path
    const known = !settled && path && kept.get(keyOf(path))
    if (known) return { data: known.data, fresh: true, failed: null }
    return { data: state.data, fresh: settled && !state.failed, failed: settled ? state.failed : null }
}
