'use client'
import { useEffect, useState } from "react"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Customer' },
    { label: 'Orders' },
    { label: 'Spent' },
    { label: 'Last order', className: 'hidden md:table-cell' },
]

export default function StoreCustomers() {

    const [customers, setCustomers] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api('/api/vendor/customers').then(setCustomers).catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!customers) return <Loading />

    return (
        <TableCard
            items={customers}
            noun="customers"
            columns={columns}
            empty="No customers found"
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
                        {formatMoney(customer.spent, customer.currency)}
                        {customer.otherCurrencyOrders > 0 && <p className="text-xs font-normal text-slate-400">{customer.otherCurrencyOrders} more in other currencies</p>}
                    </td>
                    <td className="hidden md:table-cell px-4 py-3">{new Date(customer.lastOrderAt).toLocaleDateString()}</td>
                </tr>
            )}
        />
    )
}
