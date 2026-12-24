'use client'
import { useState } from "react"
import Avatar from "@/components/Avatar"
import CustomerDrawer from "@/components/store/CustomerDrawer"
import TableCard from "@/components/dashboard/TableCard"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Customer', sort: 'name' },
    { label: 'Orders', sort: 'orders', desc: true },
    { label: 'Spent', sort: 'spent', desc: true },
    { label: 'Last order', sort: 'lastOrder', desc: true, className: 'hidden md:table-cell' },
]
const filters = [{
    name: 'show',
    label: 'All customers',
    pills: 'All',
    options: [
        { value: 'recent', label: 'Last 30 days' },
        { value: 'repeat', label: 'Repeat' },
        { value: 'high', label: 'Above average spend' },
    ],
}]

export default function StoreCustomers() {

    const list = useList('/api/vendor/customers', { sort: 'lastOrder', dir: 'desc' })
    const [open, setOpen] = useState(null)

    return (
        <>
            <TableCard
                fill
                list={list}
                noun="customers"
                columns={columns}
                empty="No customers yet"
                filters={filters}
                renderRow={(customer) => (
                    <tr key={customer.id} onClick={() => setOpen(customer)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={customer.image} name={customer.name} size={32} />
                                <div>
                                    <button className="font-medium text-slate-800 hover:text-green-700">{customer.name}</button>
                                    {customer.email && <p className="text-xs text-slate-400">{customer.email}</p>}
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
            {open && <CustomerDrawer customer={open} onClose={() => setOpen(null)} />}
        </>
    )
}
