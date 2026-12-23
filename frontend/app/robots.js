import { SITE_URL } from "@/lib/site-url"

export default function robots() {
    return {
        rules: {
            userAgent: '*',
            // '/store$' and '/store/' are the dashboard. '/stores' is public.
            disallow: ['/admin', '/store$', '/store/', '/template-preview', '/cart', '/orders', '/addresses', '/reviews', '/profile', '/login', '/register', '/verify-otp', '/forgot-password', '/reset-password', '/staff-invite'],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    }
}
