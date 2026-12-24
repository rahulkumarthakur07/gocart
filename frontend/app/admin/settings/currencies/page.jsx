'use client'
import { useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { fetchCurrencies } from "@/lib/features/currency/currencySlice"
import { notify } from "@/lib/notify"
import Required from "@/components/Required"

const field = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400 disabled:bg-slate-50 disabled:text-slate-400"
const rowButton = "whitespace-nowrap rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
const columns = [
    { label: 'Code', sort: (currency) => currency.code },
    { label: 'Name', className: 'hidden md:table-cell', sort: (currency) => currency.name },
    { label: 'Symbol' },
    { label: 'Decimals', className: 'hidden md:table-cell' },
    { label: 'Stores', className: 'hidden md:table-cell', sort: (currency) => currency.stores, desc: true },
    { label: 'Default', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]
const filters = [{ label: 'Any status', options: [{ label: 'Active', test: (currency) => currency.isActive }, { label: 'Inactive', test: (currency) => !currency.isActive }] }]
const newCurrency = { code: '', name: '', symbol: '', decimalPlaces: 2, locale: 'en-US', isActive: true, isDefault: false }
const isUsed = (currency) => currency.stores > 0 || currency.orders > 0

export default function AdminCurrencies() {

    const dispatch = useDispatch()
    const [currencies, setCurrencies] = useState(null)
    const [form, setForm] = useState(newCurrency)
    // The currency being edited, or null when adding one.
    const [editing, setEditing] = useState(null)
    const [saving, setSaving] = useState(false)

    const load = () => api('/api/admin/currencies').then(setCurrencies)

    useEffect(() => {
        load().catch((error) => { toast.error(error.message); setCurrencies([]) })
    }, [])

    const onChange = (e) => {
        const { name, value, type, checked } = e.target
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    }

    const reset = () => {
        setEditing(null)
        setForm(newCurrency)
    }

    // A new default also changes the old one, so the whole list is loaded again.
    const send = async (id, body, success) => {
        setSaving(true)
        const saved = await notify(
            api(id ? `/api/admin/currencies/${id}` : '/api/admin/currencies', { method: id ? 'PATCH' : 'POST', body }),
            'Saving currency...', success,
        )
        setSaving(false)
        if (!saved) return false
        dispatch(fetchCurrencies())
        await load().catch((error) => toast.error(error.message))
        return true
    }

    const onSubmit = async (e) => {
        e.preventDefault()
        if (await send(editing?.id, form, editing ? 'Currency saved' : 'Currency added')) reset()
    }

    const startEditing = (currency) => {
        setEditing(currency)
        setForm(Object.fromEntries(Object.keys(newCurrency).map((key) => [key, currency[key]])))
        document.querySelector('main')?.scrollTo(0, 0)
        window.scrollTo(0, 0)
    }

    const makeDefault = async (currency) => {
        if (!confirm(`Make ${currency.code} the default? Plan prices and admin totals will use it. Amounts are not converted.`)) return
        if (await send(currency.id, { isDefault: true }, `${currency.code} is now the default`)) reset()
    }

    const toggleActive = async (currency) => {
        if (await send(currency.id, { isActive: !currency.isActive }, currency.isActive ? 'Currency deactivated' : 'Currency activated')) reset()
    }

    if (!currencies) return <Loading />

    return (
        <div className="text-sm text-slate-500">
            <AdminTabs group="Settings" />
            <form onSubmit={onSubmit} className="mb-6 rounded-xl bg-white border border-slate-100 p-5">
                <h2 className="text-base font-medium text-slate-800">{editing ? `Edit ${editing.code}` : 'Add Currency'}</h2>
                <p className="mt-1">Store owners choose one of the active currencies. Amounts are never converted.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <label>Code{!(editing && isUsed(editing)) && <Required />}<input name="code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="NPR" pattern="[A-Z]{3}" title="Three letters, like USD" maxLength={3} disabled={Boolean(editing) && isUsed(editing)} className={field} required /></label>
                    <label>Name<Required /><input name="name" value={form.name} onChange={onChange} placeholder="Nepalese Rupee" maxLength={60} className={field} required /></label>
                    <label>Symbol<Required /><input name="symbol" value={form.symbol} onChange={onChange} placeholder="Rs" maxLength={8} className={field} required /></label>
                    <label>Decimal places<Required /><input type="number" name="decimalPlaces" min="0" max="4" step="1" value={form.decimalPlaces} onChange={onChange} className={field} required /></label>
                    <label>Number format<input name="locale" value={form.locale} onChange={onChange} placeholder="en-US" maxLength={35} className={field} /></label>
                </div>
                {editing && isUsed(editing) && <p className="mt-2 text-xs text-slate-400">The code cannot change because a store or an order uses it. Past orders keep the symbol they were placed with.</p>}
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                    <label className="flex items-center gap-2"><input type="checkbox" name="isActive" checked={form.isActive} onChange={onChange} disabled={Boolean(editing) && editing.isActive && (editing.isDefault || isUsed(editing))} className="accent-green-600" />Active</label>
                    <label className="flex items-center gap-2"><input type="checkbox" name="isDefault" checked={form.isDefault} onChange={onChange} disabled={Boolean(editing?.isDefault)} className="accent-green-600" />Platform default</label>
                </div>
                <div className="mt-4 flex gap-3">
                    <button disabled={saving} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">{editing ? 'Save Currency' : 'Add Currency'}</button>
                    {editing && <button type="button" onClick={reset} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">Cancel</button>}
                </div>
            </form>

            <TableCard
                items={currencies}
                noun="currencies"
                columns={columns}
                filters={filters}
                empty="No currencies yet"
                searchText={(currency) => [currency.code, currency.name, currency.symbol].join(' ')}
                renderRow={(currency) => (
                    <tr key={currency.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-800">{currency.code}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{currency.name}</td>
                        <td className="px-4 py-3 text-slate-600">{currency.symbol}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{currency.decimalPlaces}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{currency.stores}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{currency.isDefault ? 'Yes' : '—'}</td>
                        <td className="px-4 py-3"><StatusPill value={currency.isActive ? 'Active' : 'Inactive'} /></td>
                        <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                                <button onClick={() => startEditing(currency)} className={rowButton}>Edit</button>
                                {currency.isActive && !currency.isDefault && <button disabled={saving} onClick={() => makeDefault(currency)} className={rowButton}>Make default</button>}
                                {(!currency.isActive || (!currency.isDefault && !isUsed(currency))) && <button disabled={saving} onClick={() => toggleActive(currency)} className={rowButton}>{currency.isActive ? 'Deactivate' : 'Activate'}</button>}
                            </div>
                        </td>
                    </tr>
                )}
            />
        </div>
    )
}
