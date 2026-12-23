# Claude instructions — YetiWize / GoCart

Always follow these production deploy rules. `.cursor/rules/` is gitignored and Cursor-only; Claude must use this file.

## Split-repo production deploy

`yetiwize.com` and `api.yetiwize.com` do **not** update when you push `rahulkumarthakur07/gocart`. That monorepo has **no** `CPANEL_*` secrets. Its workflows fail (`CPANEL_HOST` empty, rsync `Bad port '-o'`). Local `origin/main` looking correct does not mean production changed.

| Surface | Production GitHub repo | cPanel app / path | URL |
|---|---|---|---|
| Storefront | `rahulkumarthakur07/gocart-frontend` | `yeti-frontend` → `/home/yetiwize/yeti-frontend` | https://yetiwize.com |
| API | `rahulkumarthakur07/gocart-backend` | `yeti-backend` → `/home/yetiwize/yeti-backend` | https://api.yetiwize.com |

After any storefront or API change that should go live:

1. Copy the `frontend/` or `backend/` tree into the matching split repo (not a git subtree of `gocart`).
2. Push **that** repo's `main`. Confirm a **green** run on **that** repo's Actions, not on `gocart`.
3. In cPanel **Setup Node.js App**, click **RESTART** on the app. Do **not** DESTROY. LiteSpeed SAVE only writes `tmp/restart.txt`; activation is deferred.
4. Hard-refresh the live URL and check the new copy/title/build.

```text
# ❌ BAD — push monorepo and assume yetiwize.com updated
git push origin main   # rahulkumarthakur07/gocart

# ✅ GOOD — production storefront
# sync commerce2/frontend → gocart-frontend, then:
git push origin main   # rahulkumarthakur07/gocart-frontend
# then cPanel RESTART on yeti-frontend
```

`yeti-frontend` `node_modules` is a **directory**, not a symlink. Do not fail the deploy for that. Never log `DATABASE_URL` / `JWT_SECRET`.
