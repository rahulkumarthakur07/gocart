'use client'
import { useState } from "react"
import { toast } from "react-hot-toast"
import Drawer, { drawerField as field } from "@/components/dashboard/Drawer"
import Required from "@/components/Required"
import AccessPicker from "@/components/integrations/AccessPicker"
import { readOnly, sameAccess } from "@/lib/ai-access"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

// Changes what a connected app may do, or makes an access key if no connection is passed in.
const AiAccessDrawer = ({ connection, salesReports, onClose, onKey }) => {
    const [initial] = useState(connection?.scopes || readOnly(salesReports))
    const [scopes, setScopes] = useState(initial)
    const [name, setName] = useState('')
    const [saving, setSaving] = useState(false)

    const save = async () => {
        if (!scopes.length) return toast.error('Choose at least one thing the AI may do')
        setSaving(true)
        const saved = connection
            ? await notify(api(`/api/vendor/mcp/connections/${connection.id}`, { method: 'PATCH', body: { scopes } }), 'Saving access...', 'Access saved')
            : await notify(api('/api/vendor/mcp/keys', { method: 'POST', body: { name, scopes } }), 'Creating key...', 'Key created')
        setSaving(false)
        if (!saved) return
        if (saved.key) onKey(saved)
        onClose()
    }

    return (
        <Drawer title={connection ? `Access for ${connection.name}` : 'Create access key'} onClose={onClose} onSubmit={save} submitLabel={connection ? 'Save Access' : 'Create Key'} saving={saving} dirty={Boolean(name) || !sameAccess(scopes, initial)}>
            {connection
                ? <p className="mb-5">This counts from the next thing the AI does. Your AI app may need a refresh before it offers something new.</p>
                : <label className="mb-5 block">Name<Required /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="For example Cursor on my laptop" maxLength={60} className={field} required /></label>}
            <AccessPicker scopes={scopes} onChange={setScopes} salesReports={salesReports} />
        </Drawer>
    )
}

export default AiAccessDrawer
