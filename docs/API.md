# ARABEiQ API Reference

Base URL (local dev): `http://localhost:5001/api`

All responses follow the envelope:
```json
{ "success": true, "data": { ... } }
```
or on error:
```json
{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human readable message" } }
```

Authentication uses an **HTTP-only cookie** (`arabeiq_session` by default). Include `credentials: 'include'` (browser) or a cookie jar (`curl -c/-b`).

## Health
- `GET /api/health` — Returns service status and active `paymentMode` (`demo` or `live`).

## Public Catalog & Business Info
- `GET /api/restaurant-info` — Returns restaurant identity, verification flags, location, hours, delivery settings, and reservation slot configuration.
- `GET /api/categories` — Lists active categories sorted by `sortOrder`.
- `GET /api/menu` — Filters menu items via query params: `category` (slug or ID), `search`, `veg` (`true|false`), `available` (`true|false`), `featured`, `signature`, `spice`.
- `GET /api/menu/:idOrSlug` — Full dish details.

## Auth & Customer Profile (`/api/auth`)
- `POST /api/auth/register` — Creates a `customer` account (public signup always forces `role: 'customer'`). Sets HTTP-only cookie.
- `POST /api/auth/login` — Verifies bcrypt hash and sets HTTP-only cookie.
- `POST /api/auth/logout` — Clears session cookie.
- `GET /api/auth/me` *(auth)* — Returns current signed-in user.
- `PATCH /api/auth/profile` *(auth)* — Updates `name` and/or `phone`.
- `POST /api/auth/addresses` *(auth)* — Adds a delivery address (max 10).
- `PATCH /api/auth/addresses/:addressId` *(auth)* — Updates a saved address.
- `DELETE /api/auth/addresses/:addressId` *(auth)* — Removes a saved address.

## Orders (`/api/orders`, requires auth)
- `POST /api/orders` — Places an order using `items: [{ menuItemId, quantity }]`, `fulfillmentType`, `contactPhone`, optional `deliveryAddress`, and `notes`. **Prices, tax, delivery fee, and total are always computed server-side from MongoDB records.**
- `GET /api/orders/my` — Lists authenticated customer's orders.
- `GET /api/orders/:id` — Returns order by ID or `orderNumber` (owner or admin).
- `POST /api/orders/:id/cancel` — Cancels `pending` or `confirmed` order (owner or admin).

## Table Reservations (`/api/reservations`)
- `GET /api/reservations/availability?date=YYYY-MM-DD` — Returns per-slot remaining seat capacity.
- `POST /api/reservations` *(optional auth)* — Creates a reservation; validates past date, valid slot, max party size, duplicate email/phone+date+timeSlot (`409 DUPLICATE_RESERVATION`), and seat capacity (`409 SLOT_CAPACITY_EXCEEDED`).
- `GET /api/reservations/my` *(auth)* — Customer reservation history.
- `POST /api/reservations/:id/cancel` *(auth)* — Cancels booking (owner or admin).

## Admin Console (`/api/admin`, requires `admin` role)
All endpoints return `401` if unauthenticated and `403` for non-admin roles.
- `GET /api/admin/overview` — KPI metrics, daily demo revenue (7d), top dishes, status breakdown.
- `GET /api/admin/orders` / `PATCH /api/admin/orders/:id/status`
- `GET /api/admin/categories` / `POST` / `PATCH /:id` / `DELETE /:id`
- `GET /api/admin/menu` / `POST` / `PATCH /:id` / `DELETE /:id`
- `GET /api/admin/reservations` / `PATCH /api/admin/reservations/:id/status`
- `GET /api/admin/customers`
- `PATCH /api/admin/restaurant-info`
- `GET /api/admin/audit-logs?limit=80`
