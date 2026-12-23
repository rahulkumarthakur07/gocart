/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    images: {
        unoptimized: true,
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
