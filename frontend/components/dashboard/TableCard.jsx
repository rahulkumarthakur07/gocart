'use client'
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, Search, SlidersHorizontalIcon } from "lucide-react"
import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react"
import Loading from "@/components/Loading"
import { useLocalList } from "@/lib/list"
import DashboardPagination from "./DashboardPagination"
import DateFilter from "./DateFilter"
import PageAction from "./PageAction"
import Pills from "./Pills"

const control = "h-[42px] rounded-[10px] border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none"
const nothing = []

// Names the cells of a row after their columns, for the cards on a phone (see .dash-table in
// globals.css). The first cell is the title of its card and needs no name.
const labelled = (row, columns) => !isValidElement(row) || row.type !== 'tr' ? row : cloneElement(row, {}, Children.toArray(row.props.children)
    .map((cell, index) => index && isValidElement(cell) ? cloneElement(cell, { 'data-label': columns[index]?.label, 'data-wide': columns[index]?.wide }) : cell))

// Asks for the search once someone stops typing.
const SearchBox = ({ value, onSearch }) => {
    const [text, setText] = useState(value)
    const sent = useRef(value)
    const search = useRef(onSearch)
    search.current = onSearch

    useEffect(() => {
        // Cleared, or changed by "back".
        if (value !== sent.current) {
            sent.current = value
            setText(value)
        }
    }, [value])

    useEffect(() => {
        if (text.trim() === sent.current) return
        const timer = setTimeout(() => {
            sent.current = text.trim()
            search.current(sent.current)
        }, 300)
        return () => clearTimeout(timer)
    }, [text])

    return (
        <label className="relative flex min-w-0 flex-1 items-center sm:ml-auto sm:max-w-[300px] sm:flex-[1_1_200px]">
            <Search size={16} className="pointer-events-none absolute left-3 text-slate-500" />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search" aria-label="Search this list" className="h-[42px] w-full min-w-0 rounded-[10px] border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm text-slate-800 outline-none" />
        </label>
    )
}

// Records table used by the dashboard pages: count, filters, search, header, rows and pagination.
// list: one page from useList(), or items with searchText(item) for a short list that is all
// loaded already.
// columns: [{ label, className, sort, desc, wide }]. wide: takes the whole card on a phone. sort makes the header a button: the name the API
// knows, or for items a function that returns what to compare. desc: high to low comes first.
// filters: [{ name, label, options: [{ label, value }] }] for a select, where the label is the
// choice that shows everything, or [{ label: 'Date', dates: true }] for one control that opens a from and to date. For
// items: { label, options: [{ label, test(item) }] } or { label, date(item) }.
// One select can be shown as pills above the table: { pills: 'All', counts: { value: number } },
// with the name of its first choice. counts are optional.
// action: the button of the page. It goes beside the title.
// fill: the list takes the rest of the screen. Filters and search stay, and only the rows scroll.
const TableCard = ({ list, items = nothing, noun, title, columns, searchText, renderRow, empty, action, filters = nothing, lead, fill }) => {
    const local = useLocalList(items, { searchText, filters, columns })
    const { data, fresh, failed, query, choose, size, resize } = list || local
    // A phone shows them after a press.
    const [filtersOpen, setFiltersOpen] = useState(false)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const isDate = (filter) => filter.dates || filter.date
    const names = filters.flatMap((filter) => isDate(filter) ? ['after', 'before'] : [filter.name || filter.label])
    const filtered = names.filter((name) => query[name]).length
    const pills = filters.find((filter) => filter.pills)
    const others = filters.filter((filter) => filter !== pills)

    const sortable = columns.filter((column) => column.sort).map((column) => ({ ...column, key: list ? column.sort : column.label }))
    const sorted = query.sort
    const sortBy = ({ key, desc }) => {
        const first = desc ? 'desc' : 'asc'
        choose({ sort: key, dir: sorted !== key ? first : query.dir === 'desc' ? 'asc' : 'desc' })
    }

    return (
        <div data-fill={fill ? '' : undefined} className={`text-slate-500 ${fill ? 'flex min-h-0 flex-1 flex-col' : ''}`}>
            <PageAction>{action}</PageAction>
            {title && <h2 className="mb-3 font-medium text-slate-800">{title}</h2>}
            {/* Stays in view while the records scroll. */}
            <div className={`bg-slate-50 pb-3.5 ${fill ? 'shrink-0' : 'sticky top-0 z-20'}`}>
            <div className="flex flex-wrap items-center gap-2.5">
                {lead}
                {pills && (
                    <Pills
                        label={pills.label}
                        value={query[pills.name] || ''}
                        onChange={(value) => choose({ [pills.name]: value })}
                        options={[{ label: pills.pills, value: '' }, ...pills.options].map((option) => ({ ...option, count: pills.counts && (option.value ? pills.counts[option.value] || 0 : Object.values(pills.counts).reduce((sum, count) => sum + count, 0)) }))}
                    />
                )}
                {(others.length > 0 || sortable.length > 0) && (
                    <button type="button" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen} className={`inline-flex items-center gap-2 sm:hidden ${control}`}>
                        <SlidersHorizontalIcon size={16} /> Filters
                    </button>
                )}
                <div className={`flex flex-wrap items-center gap-2.5 max-sm:w-full ${filtersOpen ? '' : 'max-sm:hidden'}`}>
                    {others.map((filter) => isDate(filter) ? (
                        <DateFilter key={filter.label} after={query.after || ''} before={query.before || ''} onChange={choose} />
                    ) : (
                        <select key={filter.label} aria-label={filter.label} value={query[filter.name || filter.label] || ''} onChange={(e) => choose({ [filter.name || filter.label]: e.target.value })} className={`max-w-48 ${control}`}>
                            <option value="">{filter.label}</option>
                            {filter.options.map(({ label, value = label }) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    ))}
                    {/* A phone hides some columns, and with them their sort buttons. */}
                    {sortable.length > 0 && (
                        <select aria-label="Sort by" value={sorted ? `${sorted}:${query.dir || 'asc'}` : ''} onChange={(e) => { const [sort, dir] = e.target.value.split(':'); choose({ sort, dir }) }} className={`max-w-48 lg:hidden ${control}`}>
                            {!sortable.some(({ key }) => key === sorted) && <option value={sorted ? `${sorted}:${query.dir || 'asc'}` : ''}>Sort by</option>}
                            {sortable.flatMap(({ key, label, desc }) => (desc ? ['desc', 'asc'] : ['asc', 'desc']).map((dir) => <option key={`${key}:${dir}`} value={`${key}:${dir}`}>{label} {dir === 'asc' ? '↑' : '↓'}</option>))}
                        </select>
                    )}
                </div>
                {filtered > 0 && <button type="button" onClick={() => choose(Object.fromEntries(names.map((name) => [name, ''])))} className="text-sm font-medium text-green-700 hover:underline">Clear</button>}
                <SearchBox value={query.q || ''} onSearch={(q) => choose({ q })} />
            </div>
            </div>
            <div className={`overflow-hidden rounded-[14px] border border-slate-200 bg-white ${fill ? 'flex min-h-0 flex-1 flex-col' : ''}`}>
            <div className={`transition-opacity ${fill ? 'min-h-0 flex-1 overflow-auto' : 'overflow-x-auto'} ${fresh || failed ? '' : 'opacity-50'}`} aria-busy={!fresh && !failed}>
                <table className="dash-table min-w-full text-sm">
                    <thead className={`text-[13px] text-slate-500 ${fill ? 'sticky top-0 z-10 bg-white' : ''}`}>
                        <tr>
                            {columns.map((column) => {
                                const by = sortable.find(({ label }) => label === column.label)
                                const active = by && by.key === sorted
                                const Icon = !active ? ArrowUpDownIcon : query.dir === 'desc' ? ArrowDownIcon : ArrowUpIcon
                                return (
                                    <th key={column.label} aria-sort={active ? (query.dir === 'desc' ? 'descending' : 'ascending') : undefined} className={`h-[42px] px-3 text-left font-medium first:pl-5 last:pr-5 ${column.className || ''}`}>
                                        {by ? (
                                            <button type="button" onClick={() => sortBy(by)} className={`inline-flex items-center gap-1.5 whitespace-nowrap hover:text-slate-800 ${active ? 'text-slate-800' : ''}`}>
                                                {column.label} <Icon size={13} className={active ? 'text-green-700' : 'text-slate-300'} />
                                            </button>
                                        ) : column.label}
                                    </th>
                                )
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {failed
                            ? <tr><td colSpan={columns.length} className="px-5 py-12 text-center text-slate-400">{failed}</td></tr>
                            : data.items.map((item) => labelled(renderRow(item), columns))}
                        {!failed && !data.items.length && (
                            <tr><td colSpan={columns.length} className="px-5 py-12 text-center text-slate-400">{query.q || filtered ? `No ${noun} match your search or filters` : empty}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            <DashboardPagination page={data.page} pageCount={data.pageCount} onPage={(page) => choose({ page: String(page) })} size={size} onSize={resize} total={data.total} noun={noun} />
            </div>
        </div>
    )
}

export default TableCard
