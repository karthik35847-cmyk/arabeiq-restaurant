# Staging Deployment Checklist — ARABEiQ Restaurant

Use this checklist before and during staging deployment. Stop before creating any paid resources or enabling public traffic.

## A. Repository & Secrets Gate
- [x] Separate repository folder (`arabeiq-restaurant-3d`) — Royal Spice untouched
- [x] `.gitignore` excludes `.env`, `.env.*`, `**/.env`, `*.pem`, `*.key`, `node_modules/`, `dist/`, `.vercel/`
- [x] Hardcoded demo passwords removed from `env.ts`, `seed.ts`, `.env.example`, `api.test.ts`, and `README.md`
- [x] Production `NODE_ENV=production` refuses startup without strong random `JWT_SECRET` (32+ chars)
- [x] Demo account seeding disabled automatically in production (`ALLOW_DEMO_SEED=false`)
- [x] Local `backend/.env` rotated with fresh random `JWT_SECRET` and demo credentials (values never logged)
- [x] Local test suite uses ephemeral random credentials per run
- [ ] GitHub repository `karthik35847-cmyk/arabeiq-restaurant-3d` created (private recommended for staging) and pushed after approval
- [ ] Confirm Git history scan passes with zero leaked secrets

## B. Quality & Build Gate
- [ ] Backend `npm run typecheck` passes
- [ ] Backend `npm run build` compiles cleanly to `dist/`
- [ ] Backend `npm test` passes (10/10 integration, auth, RBAC, order math, reservation conflict tests)
- [ ] Frontend `npm run typecheck` passes
- [ ] Frontend `npm test` passes (3/3 component/helper tests)
- [ ] Frontend `npm run build` bundles cleanly to `dist/`
- [ ] `npm audit` reviewed (plan dependency upgrades before public launch if needed)

## C. MongoDB Atlas Staging Setup
- [ ] Atlas M0 Free cluster created in AWS `ap-south-1` (Mumbai)
- [ ] Least-privilege DB user created with strong random password stored only in Render secrets
- [ ] Network access configured (restricted IPs preferred)
- [ ] Catalog seeded with `NODE_ENV=production ALLOW_DEMO_SEED=false npm run seed`
- [ ] One owner admin account bootstrapped securely, then `SEED_ADMIN_PASSWORD` removed

## D. Render Backend Staging Setup
- [ ] Web Service linked to `karthik35847-cmyk/arabeiq-restaurant-3d` using `render.yaml` (`rootDir: backend`)
- [ ] All secret env vars (`MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS`) set in Render Dashboard
- [ ] `PAYMENT_MODE=demo`, `ALLOW_DEMO_SEED=false`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none` confirmed
- [ ] `GET https://<render-url>/api/health` returns `{ "success": true, "data": { "status": "ok", "paymentMode": "demo" } }`

## E. Vercel Frontend Staging Setup
- [ ] Vercel project linked to `karthik35847-cmyk/arabeiq-restaurant-3d` (`rootDir: frontend`)
- [ ] `VITE_API_BASE_URL` set to exact Render HTTPS URL (no trailing slash)
- [ ] Security headers & SPA rewrite verified via `frontend/vercel.json`
- [ ] Render `CORS_ORIGINS` updated to exact Vercel staging URL

## F. Post-Deploy Staging Smoke Test
- [ ] Home page 3D hero renders (and Static View fallback loads `/images/hero-fallback.jpg` cleanly)
- [ ] All 11 images load with `200 OK`
- [ ] `/menu` filters, search, vegetarian filter, and dish modal work
- [ ] Customer registration, login, logout, and `/api/auth/me` HTTP-only cookie persist across refresh
- [ ] Demo checkout calculates totals strictly on the backend with `payment.mode === "demo"`
- [ ] Reservation booking succeeds; duplicate booking & capacity overflow return `409`
- [ ] Customer role gets `403` on `/api/admin/*`; owner admin can manage menu, orders, reservations, info, and audit logs
- [ ] Mobile viewport (`390×844`) verified cleanly
- [ ] Owner signs off on phone number, street address, opening hours, and menu prices before public launch
