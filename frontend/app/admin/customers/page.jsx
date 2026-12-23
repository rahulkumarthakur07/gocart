'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Customer' },
    { label: 'Orders' },
    { label: 'Spent' },
    { label: 'Last order', className: 'hidden md:table-cell' },
    { label: 'Email', className: 'hidden md:table-cell' },
]

export default function AdminCustomers() {

    const currency = useDefaultCurrency()
    const [customers, setCustomers] = useState(null)

    useEffect(() => {
        api('/api/admin/customers').then(setCustomers).catch((error) => { toast.error(error.message); setCustomers([]) })
    }, [])

    if (!customers) return <Loading />

    return (
        <TableCard
            items={customers}
            noun="customers"
            columns={columns.map((column) => column.label === 'Spent' && currency ? { ...column, label: `Spent (${currency.code})` } : column)}
            empty="No customers yet"
            searchText={(customer) => [customer.name, customer.email].join(' ')}
            renderRow={(customer) => (
                <tr key={customer.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                            <Avatar src={customer.image} name={customer.name} size={28} />
                            <div>
                                <p className="font-medium text-slate-800">{customer.name}</p>
                                <p className="text-xs text-slate-400">{customer.email}</p>
                            </div>
                        </div>
                    </td>
                    <td className="px-4 py-3 text-slate-800">{customer.orders}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                        {formatMoney(customer.spent, currency)}
                        {customer.otherCurrencyOrders > 0 && <p className="text-xs font-normal text-slate-400">{customer.otherCurrencyOrders} more in other currencies</p>}
                    </td>
                    <td className="hidden md:table-cell px-4 py-3">{customer.lastOrderAt ? new Date(customer.lastOrderAt).toLocaleDateString() : '—'}</td>
                    <td className="hidden md:table-cell px-4 py-3"><StatusPill value={customer.emailVerified ? 'Verified' : 'Not verified'} tone={customer.emailVerified ? 'active' : 'pending'} /></td>
                </tr>
            )}
        />
    )
}
