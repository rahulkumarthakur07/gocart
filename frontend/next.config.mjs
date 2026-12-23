/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    images: {
        unoptimized: true,
    },
    async redirects() {
        // Store pages used to live under /shop.
        return [{ source: '/shop/:username', destination: '/b/:username', permanent: true }]
    },
};

export default nextConfig;
