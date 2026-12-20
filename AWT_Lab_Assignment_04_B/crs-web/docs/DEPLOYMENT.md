# Deployment (Lab 13 Task 3) — Vercel

> The deployment itself has to be done from your own Vercel and GitHub accounts. Everything in the
> repository is ready for it; follow these steps and paste the URLs/screenshot into the report.

## 1. Make the API reachable from the internet
A Vercel app cannot call `localhost`. Either
* deploy `crs-api` to Render/Railway/Fly with a MongoDB Atlas `MONGO_URI`, or
* for a demo: `cloudflared tunnel --url http://localhost:3000` and use the printed https URL.

## 2. Import the project
1. Push `crs-web` to GitHub.
2. Vercel → **Add New… → Project** → import the repository (framework is detected as Next.js).

## 3. Environment variables

| Variable | Server-only or public | Scope | Value source |
|---|---|---|---|
| `API_URL` | server-only | Production + Preview | public URL of the deployed CRS API (Render/tunnel) |
| `API_KEY` | server-only | Production + Preview | same value as the API's `API_KEY` (password manager) |
| `AUTH_SECRET` | server-only | Production + Preview (different values) | `npx auth secret` — a **new** value, never the local one |
| `AUTH_TRUST_HOST` | server-only | Production + Preview | `true` |
| `REVALIDATE_SECRET` | server-only | Production | random string (`openssl rand -hex 32`) |

None of them starts with `NEXT_PUBLIC_`, so none is inlined into the browser bundle. Check: open the
deployed site → DevTools → Sources → search for each value: there must be no match.

## 4. Preview vs production
* Every branch / pull request gets a **preview** URL (`crs-web-git-<branch>-<user>.vercel.app`) built with the Preview-scoped variables.
* Merging to `main` creates the **production** deployment (the stable domain).

## 5. Rollback
1. On a branch, break something visible (e.g. change the catalogue heading), merge, and let production deploy.
2. Vercel → **Deployments** → the previous production build → **⋯ → Instant Rollback**.
3. Screenshot the rollback confirmation and the restored page.

## 6. Smoke check
`https://<your-app>.vercel.app/api/health` → `{"status":"ok","api":200}` (503 `down` if the API is unreachable).
