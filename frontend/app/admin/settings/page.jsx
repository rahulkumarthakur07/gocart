'use client'
import { api } from '@/lib/api'
import { getStoredUser } from '@/lib/auth-client'
import Loading from '@/components/Loading'
import AdminTabs from '@/components/admin/AdminTabs'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import Required from '@/components/Required'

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

export default function AdminSmtpPage() {
    const [loading, setLoading] = useState(true)
    const [hasPassword, setHasPassword] = useState(false)
    const [form, setForm] = useState(emptyForm)
    const [testTo, setTestTo] = useState('')

    const onChange = (e) => {
        const { name, value, type, checked } = e.target
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    }

    const fetchSettings = async () => {
        try {
            const data = await api('/api/admin/smtp')
            setForm({
                enabled: Boolean(data.enabled),
                host: data.host || '',
                port: data.port || 587,
                secure: Boolean(data.secure),
                username: data.username || '',
                password: '',
                fromEmail: data.fromEmail || '',
                fromName: data.fromName || 'Yetiwize',
            })
            setHasPassword(Boolean(data.hasPassword))
            setTestTo(getStoredUser()?.email || '')
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const saveSettings = async (e) => {
        e.preventDefault()
        try {
            const data = await api('/api/admin/smtp', {
                method: 'PUT',
                body: { ...form, port: Number(form.port) },
            })
            setHasPassword(Boolean(data.hasPassword))
            setForm((current) => ({ ...current, password: '' }))
            toast.success('SMTP settings saved')
        } catch (error) {
            toast.error(error.message)
            throw error
        }
    }

    const sendTest = async () => {
        try {
            const data = await api('/api/admin/smtp/test', {
                method: 'POST',
                body: { to: testTo },
            })
            toast.success(`Test email sent to ${data.to}`)
        } catch (error) {
            toast.error(error.message)
            throw error
        }
    }

    useEffect(() => {
        fetchSettings()
    }, [])

    if (loading) return <Loading />

    const needsPassword = Boolean(form.enabled && form.username.trim() && !hasPassword)

    return (
        <>
        <AdminTabs group="Settings" />
        <div className="grid gap-6 text-slate-500 xl:grid-cols-2">
            <form onSubmit={(e) => toast.promise(saveSettings(e), { loading: 'Saving SMTP...' })} className="rounded-xl bg-white border border-slate-100 p-5 text-sm">
                <h2 className="text-base font-medium text-slate-800">Email SMTP</h2>
                <p className="mt-2">Save the mail server used to send OTP and account emails.</p>

                <div className="flex gap-2 mt-5">
                    <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                        <input type="checkbox" className="sr-only peer" name="enabled" checked={form.enabled} onChange={onChange} />
                        <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                        <span className="dot absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                    </label>
                    <p>Enable SMTP</p>
                </div>

                <label className="flex flex-col gap-2 mt-5">
                    <span>Host{form.enabled && <Required />}</span>
                    <input aria-required={form.enabled} name="host" value={form.host} onChange={onChange} type="text" placeholder="smtp.example.com" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" />
                </label>

                <label className="flex flex-col gap-2 mt-5">
                    <span>Port<Required /></span>
                    <input aria-required={true} name="port" value={form.port} onChange={onChange} type="number" min={1} max={65535} placeholder="587" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" />
                </label>

                <div className="flex gap-2 mt-5">
                    <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                        <input type="checkbox" className="sr-only peer" name="secure" checked={form.secure} onChange={onChange} />
                        <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                        <span className="dot absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                    </label>
                    <p>Use SSL/TLS</p>
                </div>

                <label className="flex flex-col gap-2 mt-5">
                    Username
                    <input name="username" value={form.username} onChange={onChange} type="text" placeholder="SMTP username" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" />
                </label>

                <label className="flex flex-col gap-2 mt-5">
                    <span>Password{needsPassword && <Required />}</span>
                    <input aria-required={needsPassword} name="password" value={form.password} onChange={onChange} type="password" placeholder={hasPassword ? 'Leave blank to keep current password' : 'SMTP password'} className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" />
                </label>

                <label className="flex flex-col gap-2 mt-5">
                    <span>From email{form.enabled && <Required />}</span>
                    <input aria-required={form.enabled} name="fromEmail" value={form.fromEmail} onChange={onChange} type="email" placeholder="noreply@gocart.local" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" />
                </label>

                <label className="flex flex-col gap-2 mt-5">
                    From name
                    <input name="fromName" value={form.fromName} onChange={onChange} type="text" placeholder="Yetiwize" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" />
                </label>

                <button className="mt-6 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Save SMTP</button>
            </form>

            <div className="rounded-xl bg-white border border-slate-100 p-5 text-sm">
                <h2 className="text-base font-medium text-slate-800">Send Test Email</h2>
                <label className="flex flex-col gap-2 mt-5">
                    <span>Recipient<Required /></span>
                    <input aria-required={true} value={testTo} onChange={(e) => setTestTo(e.target.value)} type="email" placeholder="Enter your email" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" />
                </label>
                <button type="button" onClick={() => toast.promise(sendTest(), { loading: 'Sending test email...' })} className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">
                    Send test
                </button>
            </div>
        </div>
        </>
    )
}
