import { CircleDollarSignIcon, TagsIcon } from "lucide-react"
import { formatMoney } from "./money"
import { presets } from "./range"

// The revenue and sales cards for the chosen dates. period comes from a dashboard endpoint;
// its revenue is null for staff. Without `fresh` the old numbers stay hidden.
export function salesCards(period, range, currency, fresh) {
    const name = (what) => range.range === 'week' ? `Weekly ${what}` : `${what} (${(presets[range.range] || 'custom dates').toLowerCase()})`
    const change = (key) => fresh ? { now: period[key], before: period.previous[key], from: period.previous.from, to: period.previous.to } : null
    return [
        ...(period.revenue === null ? [] : [{
            title: name('Revenue'), value: fresh ? formatMoney(period.revenue, currency) : '…', icon: CircleDollarSignIcon, change: change('revenue'),
        }]),
        { title: name('Sales'), value: fresh ? period.sales : '…', icon: TagsIcon, change: change('sales') },
    ]
}
