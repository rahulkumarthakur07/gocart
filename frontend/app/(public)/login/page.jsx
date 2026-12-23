'use client'
import AuthShell from '@/components/auth/AuthShell'
import { api } from '@/lib/api'
import { nextQuery, redirectAfterAuth, saveSession } from '@/lib/auth-client'
import Link from '@/components/Link'
import { useNavigate } from '@/lib/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'
import Required from '@/components/Required'

export default function LoginPage() {
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [showPassword, setShowPassword] = useState(false)

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const onSubmit = async (e) => {
        e.preventDefault()
        try {
            const data = await api('/api/auth/login', { method: 'POST', body: form })
            saveSession(data)
            toast.success('Welcome back')
            redirectAfterAuth(data.user, navigate)
        } catch (error) {
            if (error.data?.needsVerification) {
                if (error.data.devOtp) toast.success(`Dev OTP: ${error.data.devOtp}`)
                navigate(`/verify-otp?email=${encodeURIComponent(form.email)}&purpose=VERIFY_EMAIL${nextQuery()}`)
                return
            }
            toast.error(error.message)
            throw error
        }
    }

    return (
        <AuthShell
            eyebrow="WELCOME BACK"
            heading={<>Login to <span className="text-slate-800 font-medium">Yetiwize</span></>}
            subtitle="Enter your email and password to continue shopping, selling, or managing the marketplace."
        >
            <form onSubmit={(e) => toast.promise(onSubmit(e), { loading: 'Signing in...' })} className="flex flex-col gap-3">
                <p>Email<Required /></p>
                <input name="email" value={form.email} onChange={onChange} type="email" placeholder="Enter your email" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required />

                <div className="flex items-center justify-between mt-2">
                    <p>Password<Required /></p>
                    <Link href="/forgot-password" className="text-sm text-green-500">Forgot password?</Link>
                </div>
                <input name="password" value={form.password} onChange={onChange} type={showPassword ? 'text' : 'password'} placeholder="Enter your password" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required />

                <label className="flex items-center gap-2 text-sm mt-1 cursor-pointer">
                    <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} className="accent-gray-500" />
                    Show password
                </label>

                <button className="bg-indigo-500 hover:bg-indigo-600 text-white px-12 py-2 rounded-full mt-6 active:scale-95 transition w-fit">
                    Login
                </button>
            </form>

            <p className="mt-8 text-sm">
                New to Yetiwize?{' '}
                <Link href="/register" className="text-green-500">Create an account</Link>
            </p>
        </AuthShell>
    )
}
