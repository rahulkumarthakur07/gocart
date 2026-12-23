'use client'
import { useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { countries, DEFAULT_COUNTRY, dialOf, parsePhone } from "@/lib/phone"

// A phone number with its country code. The value is one text, such as "+977 9800000000", and
// '' while there is no number. className styles the box around both parts.
const PhoneInput = ({ id, name, value, onChange, className = '', placeholder = 'Phone number', required }) => {
    // Kept apart from the value: some countries share a code, and an empty number has none.
    const [chosen, setChosen] = useState('')
    const saved = parsePhone(value)
    const country = !value ? chosen || DEFAULT_COUNTRY : saved.country && dialOf(chosen) === dialOf(saved.country) ? chosen : saved.country
    const dial = dialOf(country)

    const send = (code, number) => {
        setChosen(code)
        onChange(!number.trim() ? '' : code ? `+${dialOf(code)} ${number.replace(/\+/g, '')}` : number)
    }
    const onNumber = (e) => {
        const text = e.target.value.replace(/[^\d+()\s-]/g, '').trimStart()
        // Pasted with its code: that one counts.
        const pasted = text.startsWith('+') && parsePhone(text)
        if (pasted?.country) return send(pasted.country, pasted.number)
        send(country, text)
    }

    return (
        <div className={`flex items-stretch overflow-hidden ${className}`}>
            <div className="relative flex shrink-0 items-center gap-1 border-r border-black/10 bg-black/3 pl-4 pr-2 text-slate-600 focus-within:bg-green-50">
                <span aria-hidden>{dial ? `+${dial}` : 'Code'}</span>
                <ChevronDownIcon size={14} className="text-slate-400" aria-hidden />
                {/* Over the text above: a closed select would show the whole country name. */}
                <select aria-label="Country code" value={country} onChange={(e) => send(e.target.value, saved.number)} className="absolute inset-0 w-full cursor-pointer text-slate-800 opacity-0">
                    {!country && <option value="">Choose a country</option>}
                    {countries.map(({ code, dial, name }) => <option key={code} value={code}>{name} (+{dial})</option>)}
                </select>
            </div>
            <input
                type="tel"
                id={id}
                name={name}
                aria-label={id ? undefined : 'Phone number'}
                autoComplete={dial ? 'tel-national' : 'tel'}
                value={saved.number}
                onChange={onNumber}
                placeholder={placeholder}
                maxLength={30}
                pattern={dial ? '[\\d\\s\\(\\)\\-]{4,}' : undefined}
                title={dial ? 'At least 4 digits' : undefined}
                required={required}
                className="min-w-0 flex-1 bg-transparent px-3 text-slate-800 outline-none placeholder:text-slate-400"
            />
        </div>
    )
}

export default PhoneInput
