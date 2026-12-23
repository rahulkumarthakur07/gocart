import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { useLoaded } from "./loaded"

// In the address of the same pages, but not about the list: the dates of RangePicker, and ?add.
const OTHERS = ['range', 'from', 'to', 'add']

// The start of a day in local time, as the API takes it. `days` later for the end of a range.
const startOf = (day, days = 0) => {
    const date = new Date(`${day}T00:00:00`)
    if (Number.isNaN(date.getTime())) return ''
    date.setDate(date.getDate() + days)
    return date.toISOString()
}

const SIZE_KEY = 'gocart_rows'
export const SIZES = [10, 20, 50, 100]

// How many rows a table shows. The choice is remembered in this browser for every table, except
// one with a number of its own (`own`).
function useSize(own) {
    const [size, setSize] = useState(() => {
        const saved = own || (typeof window === 'undefined' ? 0 : Number(localStorage.getItem(SIZE_KEY)))
        return own || SIZES.includes(saved) ? Number(saved) : SIZES[0]
    })
    const change = (next) => {
        if (!own) localStorage.setItem(SIZE_KEY, next)
        setSize(next)
    }
    return [size, change]
}

// One page of a list, for TableCard. The server searches, filters and sorts, so only the rows
// on the screen are loaded. `defaults` is what the list asks for until someone chooses, e.g.
// { sort: 'created', dir: 'desc' }.
// What is chosen is in the address, so "back" and a reload return to it. A page with more than
// one list keeps it out with inAddress: false. A null path loads nothing yet.
export function useList(path, defaults = {}, { inAddress = true } = {}) {
    const params = useSearchParams()
    const [local, setLocal] = useState({})
    const [size, setSize] = useSize(defaults.pageSize)
    const query = { ...defaults, ...(inAddress ? Object.fromEntries([...params].filter(([name]) => !OTHERS.includes(name))) : local) }

    // Changes what is asked for, and goes to page 1 unless a page is chosen. '' clears a value.
    const choose = (change) => {
        const next = { ...query, page: '', ...change }
        for (const [name, value] of Object.entries(next)) if (!value || value === defaults[name]) delete next[name]
        if (!inAddress) return setLocal(next)
        const others = [...new URLSearchParams(window.location.search)].filter(([name]) => OTHERS.includes(name))
        const search = new URLSearchParams([...others, ...Object.entries(next)]).toString()
        window.history.replaceState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}`)
    }

    const { after, before, ...rest } = query
    const asked = new URLSearchParams(Object.entries({
        ...rest,
        page: rest.page || 1,
        pageSize: size,
        after: after && startOf(after),
        before: before && startOf(before, 1),
    }).filter(([, value]) => value))
    asked.sort()
    const { data, fresh, failed } = useLoaded(path && `${path}${path.includes('?') ? '&' : '?'}${asked}`)

    // Starts at page 1 again: the old page number means other rows now.
    const resize = (next) => {
        setSize(next)
        choose({})
    }

    return { data, fresh, failed, query, choose, size, resize }
}

const compare = (a, b) => {
    if (a == null || b == null) return (a == null) - (b == null)
    return typeof a === 'string' ? a.localeCompare(b) : a - b
}

// The same for a short list that is already loaded: `sort` of a column and `test` or `date` of
// a filter are functions of a row.
export function useLocalList(items, { searchText, filters, columns }) {
    const [pageSize, setSize] = useSize()
    const [query, setQuery] = useState({})
    const choose = (change) => setQuery((current) => ({ ...current, page: 1, ...change }))

    const term = (query.q || '').trim().toLowerCase()
    const [from, until] = [query.after, query.before].map((day, index) => day && new Date(startOf(day, index)).getTime())
    const passes = (filter, item) => {
        if (filter.date) {
            const time = new Date(filter.date(item)).getTime()
            return (!from || time >= from) && (!until || time < until)
        }
        const option = filter.options.find(({ label }) => label === query[filter.label])
        return !option || option.test(item)
    }
    const found = items.filter((item) =>
        (!term || searchText(item).toLowerCase().includes(term)) && filters.every((filter) => passes(filter, item)))
    const column = columns.find(({ label }) => label === query.sort)
    if (column) found.sort((a, b) => compare(column.sort(a), column.sort(b)) * (query.dir === 'desc' ? -1 : 1))

    const pageCount = Math.max(1, Math.ceil(found.length / pageSize))
    const page = Math.min(query.page || 1, pageCount)
    const data = { items: found.slice((page - 1) * pageSize, page * pageSize), total: found.length, page, pageCount }
    const resize = (next) => {
        setSize(next)
        choose({})
    }
    return { data, fresh: true, failed: null, query, choose, size: pageSize, resize }
}
