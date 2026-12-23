'use client'
import { useState } from "react"
import toast from "react-hot-toast"
import Drawer, { drawerField } from "@/components/dashboard/Drawer"
import ProductPicker from "./ProductPicker"
import Required from "@/components/Required"

// Asks once more before the page goes live. `favorites` (lib/site.js) is set when the page shows
// products the vendor has to pick. onPublish gets the note, and the picks if they changed.
const PublishDrawer = ({ text, store, favorites, onPublish, onClose }) => {
    const [note, setNote] = useState('')
    const [saving, setSaving] = useState(false)
    const [ids, setIds] = useState(favorites?.ids || [])

    const publish = async () => {
        if (favorites && store.products.length && !ids.length) return toast.error('Choose at least one favorite product')
        setSaving(true)
        await onPublish(note, favorites && ids.join() !== favorites.ids.join() ? ids : null)
        setSaving(false)
    }

    return (
        <Drawer title="Publish your store page" onClose={onClose} onSubmit={publish} submitLabel="Publish" saving={saving}>
            <p>{text}</p>
            {favorites && (
                <div className="mt-5">
                    <p className="mb-2 font-medium text-slate-800">Which products are your favorites? They get the best place on your home page.</p>
                    <ProductPicker label={<span>Favorite products{store.products.length > 0 && <Required />}</span>} store={store} value={ids} max={favorites.max} onChange={setIds} />
                </div>
            )}
            <label className="mt-5 block">Note (optional)
                <input type="text" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What changed, for your publish log" className={drawerField} />
            </label>
        </Drawer>
    )
}

export default PublishDrawer
