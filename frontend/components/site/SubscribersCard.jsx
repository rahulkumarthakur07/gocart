'use client'
import { useEffect, useState } from "react"
import { DownloadIcon } from "lucide-react"
import { api } from "@/lib/api"

// The newsletter sign-ups from the store page, or from another place. Nothing is shown before the first one.
const SubscribersCard = ({ path = '/api/vendor/site/subscribers', place = 'on your store page' }) => {
    const [people, setPeople] = useState([])

    useEffect(() => {
        api(path).then(setPeople).catch(() => {})
    }, [])

    if (!people.length) return null

    const download = () => {
        // A leading =, +, - or @ would be a formula in a spreadsheet.
        const cell = (value) => `"${value.replace(/^([=+\-@])/, "'$1").replaceAll('"', '""')}"`
        const rows = people.map(({ email, createdAt }) => `${cell(email)},${createdAt.slice(0, 10)}`)
        const url = URL.createObjectURL(new Blob([['Email,Signed up', ...rows].join('\n')], { type: 'text/csv' }))
        const link = Object.assign(document.createElement('a'), { href: url, download: 'newsletter.csv' })
        link.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white border border-slate-100 p-5">
            <div>
                <h2 className="text-base font-medium text-slate-800">Newsletter</h2>
                <p className="mt-1">{people.length} {people.length === 1 ? 'person' : 'people'} signed up {place}. The latest is {people[0].email}.</p>
            </div>
            <button type="button" onClick={download} className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"><DownloadIcon size={16} /> Download list</button>
        </div>
    )
}

export default SubscribersCard
