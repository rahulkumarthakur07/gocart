'use client'
import { useEffect, useState } from "react"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"
import Required from "@/components/Required"

const field = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"
const pages = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/cart', label: 'Cart' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/create-store', label: 'Create store' },
]

export default function AdminBannerPage() {
    const [form, setForm] = useState(null)

    useEffect(() => {
        api('/api/admin/banner').then(setForm).catch(() => setForm({ enabled: true, text: '', href: '/shop' }))
    }, [])

    const save = async (e) => {
        e.preventDefault()
        const saved = await notify(api('/api/admin/banner', { method: 'PUT', body: form }), 'Saving banner...', 'Banner saved')
        if (saved) setForm(saved)
    }

    if (!form) return <Loading />

    const known = pages.some((page) => page.href === form.href)

    return (
        <div className="text-sm text-slate-500">
            <AdminTabs group="Settings" />
            <form onSubmit={save} className="max-w-xl rounded-xl bg-white border border-slate-100 p-5">
                <h2 className="text-base font-medium text-slate-800">Offer banner</h2>
                <p className="mt-1">This strip sits above the storefront. Shoppers who click Claim Offer go to the page you choose.</p>

                <div className="mt-5 flex items-center gap-3 text-slate-800">
                    <Toggle checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} label="Show banner" />
                    <p>Show banner</p>
                </div>

                <label className="mt-5 block">
                    Offer text<Required />
                    <input name="text" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} maxLength={120} className={field} required />
                </label>

                <label className="mt-5 block">
                    Page to visit
                    <select value={known ? form.href : 'custom'} onChange={(e) => setForm({ ...form, href: e.target.value === 'custom' ? '' : e.target.value })} className={field}>
                        {pages.map((page) => <option key={page.href} value={page.href}>{page.label} ({page.href})</option>)}
                        <option value="custom">Custom path</option>
                    </select>
                </label>

                {!known && (
                    <label className="mt-5 block">
                        Custom path<Required />
                        <input name="href" value={form.href} onChange={(e) => setForm({ ...form, href: e.target.value })} placeholder="/shop" className={field} required />
                    </label>
                )}

                <button className="mt-6 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Save banner</button>
            </form>
        </div>
    )
}
