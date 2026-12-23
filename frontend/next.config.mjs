/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    images: {
        unoptimized: true,
    },
    async headers() {
        return [{
            source: '/:path*',
            headers: [
                // The template editor shows store pages in a frame, so the own site may.
                { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            ],
        }]
    },
    async redirects() {
        // Store pages used to live under /shop.
        return [
            {
                source: '/:path*',
                has: [{ type: 'host', value: 'www.yetiwize.com' }],
                destination: 'https://yetiwize.com/:path*',
                permanent: true,
            },
            {
                source: '/',
                has: [{ type: 'host', value: 'www.yetiwize.com' }],
                destination: 'https://yetiwize.com/',
                permanent: true,
            },
            // Email SMTP moved under admin Settings.
            { source: '/admin/smtp', destination: '/admin/settings', permanent: false },
            { source: '/shop/:username', destination: '/b/:username', permanent: true },
        ]
    },
};

export default nextConfig;
