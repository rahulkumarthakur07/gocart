'use client'
import { useEffect, useState } from "react"
import PhoneInput from "@/components/PhoneInput"
import Required from "@/components/Required"
import Toggle from "@/components/dashboard/Toggle"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

const field = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-green-400"

// Turns WhatsApp or tawk.to on for the store. item is one of the integrations from the API.
const ChatSetup = ({ item, onSaved }) => {
    const path = `/api/vendor/integrations/${item.key}/settings`
    const [form, setForm] = useState(null)
    const [failed, setFailed] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        api(path).then(setForm).catch((error) => setFailed(error.message))
    }, [path])

    if (failed) return <p className="py-10 text-center text-slate-400">{failed}</p>
    if (!form) return <p className="py-10 text-center text-slate-400">Loading...</p>

    const save = async (e) => {
        e.preventDefault()
        setSaving(true)
        const saved = await notify(api(path, { method: 'PUT', body: form }), 'Saving...', form.enabled ? `${item.name} is on your store page` : `${item.name} is off`)
        setSaving(false)
        if (!saved) return
        setForm(saved)
        onSaved()
    }

    return (
        <form onSubmit={save} className="space-y-5 text-sm text-slate-500">
            <p>{item.description}</p>
            <div className="flex items-center gap-3 text-slate-800">
                <Toggle checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} label={`Show ${item.name}`} />
                <p>Show on my store page</p>
            </div>
            {item.key === 'whatsapp' ? (
                <>
                    <div>
                        <label htmlFor="whatsapp-number">WhatsApp number{form.enabled && <Required />}</label>
                        <PhoneInput id="whatsapp-number" value={form.number} onChange={(number) => setForm({ ...form, number })} className="mt-1 h-9.5 rounded-lg border border-slate-200 focus-within:border-green-400" required={form.enabled} />
                    </div>
                    <label className="block">First message
                        <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} maxLength={500} className={`${field} resize-none`} />
                        <span className="mt-1 block text-xs text-slate-400">Already typed in when the shopper opens WhatsApp. On a product page its name and link are added.</span>
                    </label>
                </>
            ) : (
                <label className="block">Direct chat link or widget code{form.enabled && <Required />}
                    <textarea value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} rows={4} className={`${field} resize-none`} placeholder="https://tawk.to/chat/..." required={form.enabled} />
                    <span className="mt-1 block text-xs text-slate-400">In tawk.to, open Administration, then Chat Widget, and copy one of the two. You answer chats in the tawk.to app. <a href="https://www.tawk.to" target="_blank" rel="noopener noreferrer" className="text-green-700 hover:underline">Create a free account</a></span>
                </label>
            )}
            <button disabled={saving} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">Save</button>
        </form>
    )
}

export default ChatSetup
