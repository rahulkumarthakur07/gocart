'use client'
import { useEffect, useState } from "react"
import Loading from "@/components/Loading"
import PhoneInput from "@/components/PhoneInput"
import AdminTabs from "@/components/admin/AdminTabs"
import SubscribersCard from "@/components/site/SubscribersCard"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

const field = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"
const social = { facebook: 'Facebook', instagram: 'Instagram', twitter: 'X (Twitter)', linkedin: 'LinkedIn' }

export default function AdminContactPage() {
    const [form, setForm] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api('/api/contact').then(setForm).catch((error) => setFailed(error.message))
    }, [])

    const save = async (e) => {
        e.preventDefault()
        const saved = await notify(api('/api/admin/contact', { method: 'PUT', body: form }), 'Saving contact details...', 'Contact details saved')
        if (saved) setForm(saved)
    }

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!form) return <Loading />

    const change = (name) => (e) => setForm({ ...form, [name]: e.target.value })

    return (
        <div className="text-sm text-slate-500">
            <AdminTabs group="Settings" />
            <div className="flex max-w-xl flex-col gap-6">
                <form onSubmit={save} className="rounded-xl bg-white border border-slate-100 p-5">
                    <h2 className="text-base font-medium text-slate-800">Contact details</h2>
                    <p className="mt-1">Shown in the footer and on the policy pages. Whatever you leave empty is not shown.</p>
                    <div className="mt-5 space-y-4">
                        <label className="block">Email<input type="email" value={form.email} onChange={change('email')} className={field} /></label>
                        <div><label htmlFor="contact-phone">Phone</label><PhoneInput id="contact-phone" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} className="mt-1 h-9.5 rounded-lg border border-slate-200 focus-within:border-green-400" /></div>
                        <label className="block">Address<input value={form.address} onChange={change('address')} maxLength={300} className={field} /></label>
                        {Object.entries(social).map(([name, label]) => (
                            <label key={name} className="block">{label}<input type="url" value={form[name]} onChange={change(name)} maxLength={500} placeholder="https://" className={field} /></label>
                        ))}
                    </div>
                    <button className="mt-6 rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800">Save contact details</button>
                </form>
                <SubscribersCard path="/api/admin/newsletter" place="on the homepage" />
            </div>
        </div>
    )
}
