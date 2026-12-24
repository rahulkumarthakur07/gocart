'use client'
import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { notify } from "@/lib/notify"
import Required from "@/components/Required"

const emptyForm = {
    enabled: false,
    host: '',
    port: 587,
    secure: false,
    username: '',
    password: '',
    fromEmail: '',
    fromName: 'Yetiwize',
}
const field = "w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400"

const Toggle = ({ name, checked, onChange, label }) => (
    <div className="flex gap-2">
        <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
            <input type="checkbox" className="sr-only peer" name={name} checked={checked} onChange={onChange} />
            <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
            <span className="dot absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
        </label>
        <p>{label}</p>
    </div>
)

// SMTP host, login, from address, enable switch, and a test send.
const SmtpSetup = ({ loadPath, savePath, testPath, defaultFromName = 'Yetiwize', onSaved }) => {
    const [loading, setLoading] = useState(true)
    const [hasPassword, setHasPassword] = useState(false)
    const [form, setForm] = useState({ ...emptyForm, fromName: defaultFromName })
    const [testTo, setTestTo] = useState('')
    const [failed, setFailed] = useState('')

    const onChange = (e) => {
        const { name, value, type, checked } = e.target
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    }

    useEffect(() => {
        api(loadPath).then((data) => {
            setForm({
                enabled: Boolean(data.enabled),
                host: data.host || '',
                port: data.port || 587,
                secure: Boolean(data.secure),
                username: data.username || '',
                password: '',
                fromEmail: data.fromEmail || '',
                fromName: data.fromName || defaultFromName,
            })
            setHasPassword(Boolean(data.hasPassword))
            setTestTo(getStoredUser()?.email || '')
        }).catch((error) => setFailed(error.message)).finally(() => setLoading(false))
    }, [loadPath, defaultFromName])

    const saveSettings = async (e) => {
        e.preventDefault()
        const data = await notify(api(savePath, { method: 'PUT', body: { ...form, port: Number(form.port) } }), 'Saving SMTP...', 'SMTP settings saved')
        if (!data) return
        setHasPassword(Boolean(data.hasPassword))
        setForm((current) => ({ ...current, password: '', enabled: Boolean(data.enabled) }))
        onSaved?.(data)
    }

    const sendTest = async () => {
        await notify(api(testPath, { method: 'POST', body: { to: testTo } }), 'Sending test email...', (data) => `Test email sent to ${data.to}`)
    }

    if (failed) return <p className="py-10 text-center text-slate-400">{failed}</p>
    if (loading) return <p className="py-10 text-center text-slate-400">Loading SMTP...</p>

    const needsPassword = Boolean(form.enabled && form.username.trim() && !hasPassword)

    return (
        <div className="space-y-6 text-sm text-slate-500">
            <form onSubmit={saveSettings}>
                <Toggle name="enabled" checked={form.enabled} onChange={onChange} label="Turn SMTP on" />

                <label className="mt-5 flex flex-col gap-2">
                    <span>Host{form.enabled && <Required />}</span>
                    <input aria-required={form.enabled} name="host" value={form.host} onChange={onChange} type="text" placeholder="smtp.example.com" className={field} />
                </label>
                <label className="mt-5 flex flex-col gap-2">
                    <span>Port<Required /></span>
                    <input aria-required={true} name="port" value={form.port} onChange={onChange} type="number" min={1} max={65535} placeholder="587" className={field} />
                </label>
                <div className="mt-5">
                    <Toggle name="secure" checked={form.secure} onChange={onChange} label="Use SSL/TLS" />
                </div>
                <label className="mt-5 flex flex-col gap-2">
                    Username
                    <input name="username" value={form.username} onChange={onChange} type="text" placeholder="SMTP username" className={field} />
                </label>
                <label className="mt-5 flex flex-col gap-2">
                    <span>Password{needsPassword && <Required />}</span>
                    <input aria-required={needsPassword} name="password" value={form.password} onChange={onChange} type="password" placeholder={hasPassword ? 'Leave blank to keep current password' : 'SMTP password'} className={field} />
                </label>
                <label className="mt-5 flex flex-col gap-2">
                    <span>From email{form.enabled && <Required />}</span>
                    <input aria-required={form.enabled} name="fromEmail" value={form.fromEmail} onChange={onChange} type="email" placeholder="noreply@example.com" className={field} />
                </label>
                <label className="mt-5 flex flex-col gap-2">
                    From name
                    <input name="fromName" value={form.fromName} onChange={onChange} type="text" placeholder={defaultFromName} className={field} />
                </label>
                <button className="mt-6 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Save SMTP</button>
            </form>

            <div className="rounded-xl bg-white border border-slate-100 p-4">
                <h3 className="text-base font-medium text-slate-800">Send test email</h3>
                <label className="mt-4 flex flex-col gap-2">
                    <span>Recipient<Required /></span>
                    <input aria-required={true} value={testTo} onChange={(e) => setTestTo(e.target.value)} type="email" placeholder="Enter your email" className={field} />
                </label>
                <button type="button" onClick={sendTest} className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">
                    Send test
                </button>
            </div>
        </div>
    )
}

export default SmtpSetup
