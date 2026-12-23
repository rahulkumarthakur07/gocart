# GoCart / YetiWize storefront — cPanel (LiteSpeed + Passenger)

| Item | Value |
|------|--------|
| GitHub repo (production deploy) | `rahulkumarthakur07/gocart-frontend` |
| Application root | `yeti-frontend` (`/home/yetiwize/yeti-frontend`) — sibling of `yeti-backend` |
| Application URL | `https://yetiwize.com` |
| **Application startup file** | **`server.js`** (CommonJS, always `listen`) |
| Node.js | **24** (same major as backend) |
| Application mode | Production |
| API | `https://api.yetiwize.com` (baked in at **build** time) |

Do **not** set the startup file to `next start`, `npm start`, or `.next/standalone/server.js`.

## cPanel Node.js app

1. **Setup Node.js App** → Create Application.
2. Root: `yeti-frontend` (home root, same level as `yeti-backend`). URL: `yetiwize.com`. Startup: `server.js`. Node 24. Production.
3. Environment variables (optional at runtime; `NEXT_PUBLIC_*` must already be in the GitHub-built `.next`):
   - `NODE_ENV=production`
4. Save. Do not run `npm run build` on cPanel (shared hosts often OOM). GitHub Actions builds, then rsyncs `.next`.

## GitHub secrets (same names as backend)

On **gocart-frontend** (and **gocart** if you deploy from the monorepo): `CPANEL_HOST`, `CPANEL_USER`, `CPANEL_PORT`, `CPANEL_SSH_KEY`, `CPANEL_KNOWN_HOSTS`.

Push to `main` (or **Actions → Deploy frontend to cPanel → Run workflow**). After a green run, click **RESTART** in cPanel. LiteSpeed does not reliably honor `tmp/restart.txt`.

## Local

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

`npm start` is still `next start`. cPanel uses `server.js`.
