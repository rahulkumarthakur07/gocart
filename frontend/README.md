# Yetiwize Frontend

Next.js storefront for the Yetiwize multi-vendor marketplace. Talks to the Yetiwize REST API via `NEXT_PUBLIC_API_URL`.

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

`NEXT_PUBLIC_CURRENCY_SYMBOL` is only a fallback until the currencies load from the API. Admins manage them at `/admin/settings/currencies`.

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

Standalone output is enabled in `next.config.mjs`. **cPanel startup file is `server.js`** (Passenger-safe CommonJS). Production deploys from GitHub Actions — see **[CPANEL_DEPLOYMENT.md](CPANEL_DEPLOYMENT.md)**.

## License

MIT — see repository license file if present.