# ARABEiQ RESTAURANT — Immersive 3D Full-Stack Website

A bespoke, cinematic 3D full-stack restaurant website built for **ARABEiQ RESTAURANT** in **Mangalam, Tirupati, Andhra Pradesh, India**.

> **Important Pre-Launch Notice**
> Menu items, sample INR (₹) prices, opening hours, street address details, and the publicly listed phone number (`+91 97016 23377`) are editable sample content clearly marked **unverified** until confirmed directly by the restaurant owner inside the Admin Dashboard. No real payments are collected in demo mode.

## Project Isolation

This project lives in its own standalone folder (`arabeiq-restaurant-3d`) and is completely separate from any other restaurant project.

## Tech Stack

- **Frontend:** React 18, Vite 6, TypeScript, Vanilla CSS design system (`#070605` obsidian, `#100e0c` charcoal, `#c9a24b` Arabian gold, `#e28f3d` amber, `#f5efe2` ivory)
- **3D & Animation:** Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger (with automatic WebGL fallback and `prefers-reduced-motion` support)
- **Backend:** Node.js 22, Express, TypeScript, Zod validation, HTTP-only JWT cookie auth, Helmet, CORS allowlist, Rate Limiting, bcryptjs
- **Database:** MongoDB 7 + Mongoose
- **Testing:** Vitest + Supertest (Backend API, auth, RBAC, order math, reservation conflicts) & Vitest + Testing Library (Frontend)

## Key Features

1. **Cinematic 3D Hero Stage** — Opening timeline featuring drifting golden particles, illuminating pierced brass lanterns, monumental carved Arabian arch, and a rotating hammered brass Mandi platter with saffron basmati grains, toasted almonds, dip bowls, and rising steam wisps.
2. **10-Section Scroll Experience** — GSAP ScrollTrigger transitions spanning Hero, Signature Mandi, Al Faham & Grills, Dining Atmosphere, Interactive Menu, Story, Gallery Lightbox, Table Reservation, Location & Contact, and Footer.
3. **Interactive Menu Explorer** — 8 categories (*Chicken Mandi, Mutton Mandi, Al Faham, BBQ Chicken, Grilled Chicken, Starters, Rice Dishes, Desserts*), search, veg filter, availability indicators, detail modal, unverified price tags, and slide-out cart.
4. **Online Ordering (Demo Checkout)** — Backend exclusively computes subtotals, 5% tax, delivery fees, and totals from MongoDB records (ignoring tampered client totals). Clean `PaymentGatewayAdapter` abstraction keeps live payment gateways disabled until authorized credentials are supplied.
5. **Table Reservations** — Live seat capacity availability per time slot, duplicate-booking protection (application + partial unique MongoDB index), and customer/admin history.
6. **Customer Accounts** — Registration, login, logout, profile management, saved addresses, order tracking, and reservation history using HTTP-only cookies.
7. **Protected Admin Dashboard (`/admin`)** — Enforced server-side RBAC covering Overview Analytics, Orders Management, Menu & Price Verification, Categories, Reservations, Customers, Restaurant Info, and Audit Logs.

## Quick Start (Local Development)

### 1. Start MongoDB
```bash
docker compose up -d
```

### 2. Configure & Run Backend
```bash
cd backend
cp .env.example .env
# Edit JWT_SECRET in .env to a strong random string
npm install
npm run seed
npm run dev
```
The API runs on `http://localhost:5001` (Health check: `GET /api/health`).

### 3. Configure & Run Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api/*` directly to `http://127.0.0.1:5001` so HTTP-only cookies work seamlessly on the same origin.

## Local Development Accounts (No Hardcoded Passwords)

Demo user creation is **disabled in production** (`ALLOW_DEMO_SEED=false` by default). For local development only, set `ALLOW_DEMO_SEED=true` and provide your own strong credentials in `backend/.env`:

- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (min 12 chars)
- `SEED_CUSTOMER_EMAIL` / `SEED_CUSTOMER_PASSWORD` (min 12 chars)

Then run `npm run seed` inside `backend/`.

> Never commit `.env` files, secrets, or real passwords to GitHub.

## Testing & Production Builds

```bash
# Backend typecheck, production build, and integration tests
cd backend
npm run typecheck
npm run build
npm test

# Frontend typecheck, unit tests, and production bundle
cd frontend
npm run typecheck
npm test
npm run build
```

## Documentation

- [API Documentation](docs/API.md)
- [MongoDB Atlas Setup](docs/MONGODB_ATLAS.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Staging Deployment Checklist](docs/STAGING_CHECKLIST.md)
