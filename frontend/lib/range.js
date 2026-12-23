import { useEffect, useState } from "react"
import { api } from "./api"

export const MAX_DAYS = 366
export const presets = { week: 'This week', '7d': 'Last 7 days', '30d': 'Last 30 days', month: 'This month' }

const DAY = 24 * 60 * 60 * 1000
const dayFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

// Two YYYY-MM-DD days, as people read them. The API counts in UTC days.
export const formatDays = (from, to) => dayFormat.formatRange(new Date(from), new Date(to))

// What is wrong with a custom range, if anything. The API checks the same.
export function rangeProblem(from, to) {
    if (!from || !to) return 'Choose a start date and an end date'
    if (to < from) return 'The end date cannot be before the start date'
    if ((new Date(to) - new Date(from)) / DAY + 1 > MAX_DAYS) return `Choose ${MAX_DAYS} days or fewer`
    return null
}

const read = (search) => {
    const params = new URLSearchParams(search)
    const [from, to, range] = ['from', 'to', 'range'].map((name) => params.get(name))
    if (from && to && !rangeProblem(from, to)) return { from, to }
    return range ? { range } : null
}

export const rangeQuery = (range) => new URLSearchParams(range).toString()

// The dates chosen on a page: { range: 'week' } or { from, to }. They are in the address, and
// kept for the session so the page still has them after visiting another. Null until read.
export function useRange(fallback, options = presets) {
    const [range, setRange] = useState(null)

    const save = (next) => {
        const query = rangeQuery(next)
        window.history.replaceState(null, '', `${window.location.pathname}?${query}`)
        sessionStorage.setItem(`range:${window.location.pathname}`, query)
        setRange(next)
    }

    useEffect(() => {
        const known = (found) => found && (found.from || options[found.range]) ? found : null
        const kept = known(read(window.location.search)) || known(read(sessionStorage.getItem(`range:${window.location.pathname}`)))
        if (kept) save(kept)
        else setRange({ range: fallback })
    }, [])

    return [range, save]
}

// Loads `path`, and again when it changes. `fresh` is false while `data` still belongs to the
// path before it, so a page can keep its layout without showing old numbers.
export function useLoaded(path) {
    const [state, setState] = useState({})

    useEffect(() => {
        if (!path) return
        let current = true
        api(path)
            .then((data) => current && setState({ path, data }))
            .catch((error) => current && setState((old) => ({ ...old, path, failed: error.message })))
        return () => { current = false }
    }, [path])

    const settled = Boolean(path) && state.path === path
    return { data: state.data, fresh: settled && !state.failed, failed: settled ? state.failed : null }
}
