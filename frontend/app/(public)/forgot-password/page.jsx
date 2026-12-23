'use client'
import AuthShell from '@/components/auth/AuthShell'
import { api } from '@/lib/api'
import Link from '@/components/Link'
import { useNavigate } from '@/lib/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'
import Required from '@/components/Required'

export default function ForgotPasswordPage() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')

    const onSubmit = async (e) => {
        e.preventDefault()
        try {
            const data = await api('/api/auth/forgot-password', {
                method: 'POST',
                body: { email },
            })
            if (data.devOtp) toast.success(`Dev OTP: ${data.devOtp}`)
            toast.success('If that email exists, an OTP has been sent')
            navigate(`/verify-otp?email=${encodeURIComponent(email)}&purpose=RESET_PASSWORD`)
        } catch (error) {
            toast.error(error.message)
            throw error
        }
    }

    return (
        <AuthShell
            eyebrow="ACCOUNT RECOVERY"
            heading={<>Forgot your <span className="text-slate-800 font-medium">Password</span></>}
            subtitle="Enter the email on your Yetiwize account and we will send a one-time code to verify it is you."
            panelText="Recover access with a one-time code sent to the email on your account."
        >
            <form onSubmit={(e) => toast.promise(onSubmit(e), { loading: 'Sending OTP...' })} className="flex flex-col gap-3">
                <p>Email<Required /></p>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Enter your email" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required />

                <button className="bg-slate-800 text-white px-12 py-2 rounded mt-6 active:scale-95 hover:bg-slate-900 transition w-fit">
                    Send OTP
                </button>
            </form>

            <p className="mt-8 text-sm">
                Remembered it?{' '}
                <Link href="/login" className="text-green-500">Back to login</Link>
            </p>
        </AuthShell>
    )
}
