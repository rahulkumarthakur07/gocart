// Where a vendor opens Claude or ChatGPT to add Yetiwize. Claude fills in the name and
// address. ChatGPT has no such link, so the page copies the address and opens Plugins.
export const claudeInstallUrl = (mcpUrl) =>
    `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent('Yetiwize')}&connectorUrl=${encodeURIComponent(mcpUrl)}`

export const chatgptPluginsUrl = 'https://chatgpt.com/plugins'

export const isPublicHttps = (mcpUrl) => {
    try {
        return new URL(mcpUrl).protocol === 'https:'
    } catch {
        return false
    }
}
