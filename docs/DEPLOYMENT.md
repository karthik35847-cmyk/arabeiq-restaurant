# Deployment Guide — Render, Vercel & MongoDB Atlas

> Do **not** deploy publicly, spend money, or enable live payments without explicit authorization and owner verification.

## Architecture Overview

| Layer | Provider (Free Tier Ready) | Config File | Notes |
| --- | --- | --- | --- |
| Frontend (React/Vite/3D) | Vercel | `frontend/vercel.json` | Root directory: `frontend`, `VITE_API_BASE_URL` set to Render API origin |
| Backend (Express/TS) | Render Web Service | `render.yaml` | Root directory: `backend`, `healthCheckPath: /api/health`, `autoDeploy: false` |
| Database (MongoDB 7+) | MongoDB Atlas (M0 Free) | `docs/MONGODB_ATLAS.md` | AWS `ap-south-1` (Mumbai) nearest to Tirupati |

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

### Vercel Frontend (`frontend`)
- `VITE_API_BASE_URL=https://<your-render-service-url>` *(no trailing slash)*

> **Note on third-party cookie restrictions (Safari/iOS):** If mobile Safari blocks cross-site `SameSite=None` cookies between `*.vercel.app` and `*.onrender.com`, attach custom subdomains under the same apex domain (e.g., `staging.example.com` + `api-staging.example.com`) or configure a same-origin Vercel rewrite rule for `/api/*`.

## Pre-Launch Owner Verification Checklist

1. **Phone Number:** Confirm `+91 97016 23377` and toggle `phoneVerified` in Admin → Restaurant Info.
2. **Street Address & Maps Pin:** Confirm exact street address in Mangalam, Tirupati and verify `https://maps.app.goo.gl/fpxs7w3a9JyhtWWq5`.
3. **Opening Hours:** Enter confirmed daily hours and toggle `hoursVerified`.
4. **Menu & INR Pricing:** Review all 23 sample items in Admin → Menu & Pricing, update authentic prices, and toggle **Verified**.
5. **Photography & Story:** Replace sample imagery/draft copy with approved venue assets.
6. **Social Links:** Add official Instagram, Facebook, WhatsApp, and YouTube links.
7. **Live Payments:** Keep `PAYMENT_MODE=demo` until authorized Razorpay credentials and webhook signing are approved.
