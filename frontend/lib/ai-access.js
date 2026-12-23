// What an owner can allow an AI app to do. The names are those of the API
// (backend/src/lib/mcp/scopes.js). `see` and `change` are the two boxes of a row.
export const accessRows = [
    { label: 'Products', see: 'products.read', change: 'products.write', does: 'add and edit' },
    { label: 'Stock', see: 'inventory.read', change: 'inventory.write', does: 'set counts' },
    { label: 'Orders', see: 'orders.read', change: 'orders.write', does: 'move forward' },
    { label: 'Reviews', see: 'reviews.read', change: 'reviews.reply', does: 'reply' },
    { label: 'Offers', see: 'offers.read', change: 'offers.write', does: 'add, edit and pause' },
    { label: 'Sales reports', see: 'reports.read' },
    { label: 'Customer details', see: 'customers.read', needs: 'orders.read', warning: 'Names, emails, phone numbers and addresses are sent to the company behind the AI.' },
    { label: 'Template', see: 'template.read', change: 'template.write', does: 'redesign the draft; publishing waits for your Yes' },
]

const possible = (rows) => rows.filter((row) => row.see !== 'customers.read')
const allowedRows = (salesReports) => accessRows.filter((row) => salesReports || row.see !== 'reports.read')

// Customer details are never part of a preset.
export const readOnly = (salesReports) => possible(allowedRows(salesReports)).map((row) => row.see)
export const readAndEdit = (salesReports) => possible(allowedRows(salesReports)).flatMap((row) => [row.see, row.change].filter(Boolean))

export const sameAccess = (a, b) => a.length === b.length && a.every((name) => b.includes(name))

// Changing needs seeing, and customer details are part of the orders.
export function toggleAccess(scopes, name) {
    if (!scopes.includes(name)) {
        const row = accessRows.find((item) => item.change === name || item.see === name)
        const needs = row.change === name ? row.see : row.needs
        return [...new Set([...scopes, name, ...(needs ? [needs] : [])])]
    }
    const gone = accessRows.flatMap((row) => [row.see === name && row.change, row.needs === name && row.see].filter(Boolean))
    return scopes.filter((item) => item !== name && !gone.includes(item))
}

// "See products, stock and orders. Change products."
export function describeAccess(scopes) {
    const list = (rows) => rows.map((row) => row.label.toLowerCase()).join(', ')
    const see = accessRows.filter((row) => scopes.includes(row.see))
    const change = accessRows.filter((row) => scopes.includes(row.change))
    return [see.length && `Sees ${list(see)}`, change.length && `Changes ${list(change)}`].filter(Boolean).join('. ')
}

export const limitText = (value) => (value === null ? 'Unlimited' : value.toLocaleString())
