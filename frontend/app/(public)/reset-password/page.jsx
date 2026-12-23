'use client'
import AuthShell from '@/components/auth/AuthShell'
import { api } from '@/lib/api'
import { redirectAfterAuth, saveSession } from '@/lib/auth-client'
import Link from '@/components/Link'
import { useNavigate } from '@/lib/navigation'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import toast from 'react-hot-toast'
import Required from '@/components/Required'

function ResetPasswordContent() {
    const navigate = useNavigate()
    const searchParams = useSearchParams()
    const email = searchParams.get('email') || ''
    const [form, setForm] = useState({ password: '', confirm: '' })

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const onSubmit = async (e) => {
        e.preventDefault()
        if (form.password !== form.confirm) {
            toast.error('Passwords do not match')
            return
        }
        const resetToken = sessionStorage.getItem('gocart_reset_token')
        if (!resetToken) {
            toast.error('Verify the OTP first')
            navigate('/forgot-password')
            return
        }
        try {
            const data = await api('/api/auth/reset-password', {
                method: 'POST',
                body: { resetToken, password: form.password },
            })
            sessionStorage.removeItem('gocart_reset_token')
            saveSession(data)
            toast.success('Password updated')
            redirectAfterAuth(data.user, navigate)
        } catch (error) {
            toast.error(error.message)
            throw error
        }
    }

    return (
        <AuthShell
            eyebrow="NEW PASSWORD"
            heading={<>Reset your <span className="text-slate-800 font-medium">Password</span></>}
            subtitle={email ? `Choose a new password for ${email}.` : 'Choose a new password for your Yetiwize account.'}
            panelText="Set a new password, then continue shopping or managing your store."
        >
            <form onSubmit={(e) => toast.promise(onSubmit(e), { loading: 'Updating password...' })} className="flex flex-col gap-3">
                <p>New password<Required /></p>
                <input name="password" value={form.password} onChange={onChange} type="password" placeholder="Enter a new password" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required minLength={6} />

                <p>Confirm password<Required /></p>
                <input name="confirm" value={form.confirm} onChange={onChange} type="password" placeholder="Confirm your new password" className="border border-slate-300 outline-slate-400 w-full p-2 rounded" required minLength={6} />

                <button className="bg-slate-800 text-white px-12 py-2 rounded mt-6 active:scale-95 hover:bg-slate-900 transition w-fit">
                    Update password
                </button>
            </form>

            <p className="mt-8 text-sm">
                <Link href="/login" className="text-green-500">Back to login</Link>
            </p>
        </AuthShell>
    )
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="min-h-[70vh]" />}>
            <ResetPasswordContent />
        </Suspense>
    )
}
