'use client'
import AuthShell from '@/components/auth/AuthShell'
import { api } from '@/lib/api'
import { nextQuery } from '@/lib/auth-client'
import Link from '@/components/Link'
import { useNavigate } from '@/lib/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'
import Required from '@/components/Required'

export default function RegisterPage() {
    const navigate = useNavigate()
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const onSubmit = async (e) => {
        e.preventDefault()
        if (form.password !== form.confirm) {
            toast.error('Passwords do not match')
            return
        }
        try {
            const data = await api('/api/auth/register', {
                method: 'POST',
                body: { name: form.name, email: form.email, password: form.password },
            })
            if (data.devOtp) toast.success(`Dev OTP: ${data.devOtp}`)
            toast.success('Check your email for the OTP')
            navigate(`/verify-otp?email=${encodeURIComponent(data.email)}&purpose=VERIFY_EMAIL${nextQuery()}`)
        } catch (error) {
            toast.error(error.message)
            throw error
        }
    }

    return (
        <AuthShell
            eyebrow="JOIN YETIWIZE"
            heading={<>Create your <span className="text-slate-800 font-medium">Account</span></>}
            subtitle="Register to shop from multiple vendors, track orders, and apply to open your own store."
            panelText="Create an account to shop from multiple vendors and keep your orders in one place."
        >
            <form onSubmit={(e) => toast.promise(onSubmit(e), { loading: 'Creating account...' })} className="flex flex-col gap-3">
                <p>Name<Required /></p>
                <input name="name" value={form.name} onChange={onChange} type="text" placeholder="Enter your name" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required />

                <p>Email<Required /></p>
                <input name="email" value={form.email} onChange={onChange} type="email" placeholder="Enter your email" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required />

                <p>Password<Required /></p>
                <input name="password" value={form.password} onChange={onChange} type="password" placeholder="Create a password" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required minLength={6} />

                <p>Confirm password<Required /></p>
                <input name="confirm" value={form.confirm} onChange={onChange} type="password" placeholder="Confirm your password" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required minLength={6} />

                <button className="bg-slate-800 text-white px-12 py-2 rounded mt-6 active:scale-95 hover:bg-slate-900 transition w-fit">
                    Register
                </button>
                <p className="text-xs text-slate-400">By registering you agree to the <Link href="/terms" className="underline">terms</Link> and the <Link href="/privacy" className="underline">privacy policy</Link>.</p>
            </form>

            <p className="mt-8 text-sm">
                Already have an account?{' '}
                <Link href="/login" className="text-green-500">Login</Link>
            </p>
        </AuthShell>
    )
}
