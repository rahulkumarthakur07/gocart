# GoCart Frontend

Next.js storefront for the GoCart multi-vendor marketplace. Talks to the GoCart REST API via `NEXT_PUBLIC_API_URL`.

## Environment variables

Copy `.env.example` to `.env.local`:

Production (YetiWize):

```env
NEXT_PUBLIC_API_URL=https://api.yetiwize.com
NEXT_PUBLIC_CURRENCY_SYMBOL=$
```

Local dev (`.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_CURRENCY_SYMBOL=$
```

Set these **before** `npm run build`. `NEXT_PUBLIC_*` values are baked into the client bundle.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm install
npm run build
npm start
```

Standalone output is enabled in `next.config.mjs` for cPanel deployment (startup file: `.next/standalone/server.js` after copying static assets).

## License

MIT — see repository license file if present.