// The address of a storefront page, for emails. CORS_ORIGIN already names the storefront.
export function siteUrl(path = '') {
  const site = process.env.FRONTEND_URL || String(process.env.CORS_ORIGIN || '').split(',')[0].trim()
  return `${(/^https?:/.test(site) ? site : 'http://localhost:3000').replace(/\/$/, '')}${path}`
}
