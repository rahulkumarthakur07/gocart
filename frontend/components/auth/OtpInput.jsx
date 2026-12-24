'use client'
import { useRef } from 'react'

const OtpInput = ({ value, onChange, length = 6, disabled }) => {
    const inputs = useRef([])
    const digits = value.padEnd(length, ' ').slice(0, length).split('')

    const updateDigit = (index, digit) => {
        const next = digits.map((item, i) => (i === index ? digit : item.trim())).join('').replace(/\s/g, '')
        onChange(next.slice(0, length))
    }

    const handleChange = (index, event) => {
        const digit = event.target.value.replace(/\D/g, '').slice(-1)
        updateDigit(index, digit)
        if (digit && index < length - 1) inputs.current[index + 1]?.focus()
    }

    const handleKeyDown = (index, event) => {
        if (event.key === 'Backspace' && !digits[index].trim() && index > 0) {
            inputs.current[index - 1]?.focus()
        }
    }

    const handlePaste = (event) => {
        event.preventDefault()
        const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
        onChange(pasted)
        inputs.current[Math.min(pasted.length, length - 1)]?.focus()
    }

    return (
        <div className="flex gap-2 sm:gap-3" onPaste={handlePaste}>
            {digits.map((digit, index) => (
                <input
                    key={index}
                    ref={(el) => { inputs.current[index] = el }}
                    value={digit.trim()}
                    onChange={(event) => handleChange(index, event)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    inputMode="numeric"
                    autoComplete={index ? 'off' : 'one-time-code'}
                    maxLength={1}
                    disabled={disabled}
                    className="size-12 sm:size-14 text-center text-xl text-slate-800 border border-slate-200 outline-none rounded-lg focus:outline-slate-400 disabled:bg-slate-50 disabled:text-slate-400"
                    aria-label={`Digit ${index + 1}`}
                />
            ))}
        </div>
    )
}

export default OtpInput
