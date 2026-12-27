# Deployment Guide — Render, Vercel & MongoDB Atlas

> Do **not** deploy publicly, spend money, or enable live payments without explicit authorization and owner verification.

## Architecture Overview

| Layer | Provider (Free Tier Ready) | Config File | Notes |
| --- | --- | --- | --- |
| Frontend (React/Vite/3D) | Vercel | `frontend/vercel.json` | Root directory: `frontend`, `VITE_API_BASE_URL` set to the backend origin |
| Backend (Express/TS) | Render Web Service | `render.yaml` | Root directory: `backend`, `healthCheckPath: /api/health`, `autoDeploy: false` |
| Backend (Express/TS, alternative) | Vercel | Vercel project settings | Root directory: `backend`; Express app is exported from `src/app.ts` |
| Database (MongoDB 7+) | MongoDB Atlas (M0 Free) | `docs/MONGODB_ATLAS.md` | AWS `ap-south-1` (Mumbai) nearest to Tirupati |

## Deploying the Backend on Vercel

Create a separate Vercel project for the backend using this repository:

1. Set **Root Directory** to `backend`.
2. Use the **Express** framework preset (Vercel detects the default Express export in `src/app.ts`).
3. Leave the build command and output directory at their detected defaults. Vercel runs the Express app as a Node.js Function; do not configure a static output directory or route rewrites.
4. Use Node.js 22.x and set the backend environment variables below for Production and Preview. `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGINS` are required in production.
5. Set `CORS_ORIGINS` to the exact HTTPS origin of the deployed frontend, with no trailing slash or wildcard. Include each authorized preview origin explicitly if previews need API access.
6. Set the frontend's `VITE_API_BASE_URL` to this backend deployment origin, with no trailing slash, then redeploy the frontend.

The backend verifies required production secrets at startup and establishes/reuses a MongoDB connection before handling `/api` requests. No `vercel.json` is needed for Vercel's native Express deployment.

## Required Environment Variables

### Render Backend (`backend`)
- `NODE_ENV=production`
- `PORT=10000` (Render default)
- `MONGODB_URI` — MongoDB Atlas SRV URI *(secret, set in Render Dashboard)*
- `JWT_SECRET` — Generated random secret (min 32 chars; Render `generateValue: true`) *(secret)*
- `JWT_EXPIRES_IN=7d`
- `COOKIE_NAME=arabeiq_session`
- `COOKIE_SECURE=true`
- `COOKIE_SAME_SITE=none` *(required for HTTP-only cookies between Vercel and Render origins)*
- `BCRYPT_ROUNDS=12`
- `CORS_ORIGINS=https://<your-vercel-staging-domain>` *(exact HTTPS origin, no wildcard)*
- `PAYMENT_MODE=demo` *(keep `demo` until merchant credentials are approved)*
- `ALLOW_DEMO_SEED=false`

### Vercel Backend (`backend`)
- `NODE_ENV=production`
- `MONGODB_URI` — MongoDB Atlas connection string *(secret; required)*
- `JWT_SECRET` — Cryptographically random secret, at least 32 characters *(secret; required)*
- `JWT_EXPIRES_IN=7d`
- `COOKIE_NAME=arabeiq_session`
- `COOKIE_SECURE=true`
- `COOKIE_SAME_SITE=none` *(required for cross-origin cookie authentication)*
- `BCRYPT_ROUNDS=12`
- `CORS_ORIGINS=https://<your-deployed-frontend-domain>` *(exact HTTPS origin(s), comma-separated; no wildcard)*
- `PAYMENT_MODE=demo`
- `ALLOW_DEMO_SEED=false`

### Vercel Frontend (`frontend`)
- `VITE_API_BASE_URL=https://<your-backend-deployment-url>` *(Render or Vercel origin; no trailing slash)*

> **Note on third-party cookie restrictions (Safari/iOS):** If mobile Safari blocks cross-site `SameSite=None` cookies between `*.vercel.app` and `*.onrender.com`, attach custom subdomains under the same apex domain (e.g., `staging.example.com` + `api-staging.example.com`) or configure a same-origin Vercel rewrite rule for `/api/*`.

## Pre-Launch Owner Verification Checklist

1. **Phone Number:** Confirm `+91 97016 23377` and toggle `phoneVerified` in Admin → Restaurant Info.
2. **Street Address & Maps Pin:** Confirm exact street address in Mangalam, Tirupati and verify `https://maps.app.goo.gl/fpxs7w3a9JyhtWWq5`.
3. **Opening Hours:** Enter confirmed daily hours and toggle `hoursVerified`.
4. **Menu & INR Pricing:** Review all 23 sample items in Admin → Menu & Pricing, update authentic prices, and toggle **Verified**.
5. **Photography & Story:** Replace sample imagery/draft copy with approved venue assets.
6. **Social Links:** Add official Instagram, Facebook, WhatsApp, and YouTube links.
7. **Live Payments:** Keep `PAYMENT_MODE=demo` until authorized Razorpay credentials and webhook signing are approved.
