'use client'
import { useState } from "react"
import Drawer, { drawerField } from "@/components/dashboard/Drawer"

// Asks once more before the page goes live.
const PublishDrawer = ({ text, onPublish, onClose }) => {
    const [note, setNote] = useState('')
    const [saving, setSaving] = useState(false)

    const publish = async () => {
        setSaving(true)
        await onPublish(note)
        setSaving(false)
    }

    return (
        <Drawer title="Publish your store page" onClose={onClose} onSubmit={publish} submitLabel="Publish" saving={saving}>
            <p>{text}</p>
            <label className="mt-5 block">Note (optional)
                <input type="text" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What changed, for your publish log" className={drawerField} />
            </label>
        </Drawer>
    )
}

export default PublishDrawer
