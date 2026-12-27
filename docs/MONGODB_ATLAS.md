# MongoDB Atlas Configuration Guide (ARABEiQ Restaurant)

Use MongoDB Atlas (M0 free tier for staging, upgrade only with owner approval for production SLA).

## 1. Cluster Setup
1. Sign in to MongoDB Atlas and create a project named `arabeiq-restaurant`.
2. Choose **M0 Free** tier, cloud provider **AWS**, region closest to Tirupati: **Mumbai (`ap-south-1`)**.
3. Name the cluster (e.g., `arabeiq-staging`).

## 2. Database User (Least Privilege)
1. Under **Security → Database Access**, create a dedicated user (e.g., `arabeiq_app`).
2. Generate a strong random password and store it exclusively in your secret manager / Render environment variables (**never** in Git or chat).
3. Grant **Read and write to any database** (or restrict strictly to `arabeiq_restaurant`).

## 3. Network Access
1. Under **Security → Network Access**, add outbound IPs from your Render service (or temporarily `0.0.0.0/0` **only** while verifying staging connectivity with strong random credentials; narrow immediately afterward).

## 4. Connection String Format
Copy the SRV URI from **Connect → Drivers → Node.js** and set `MONGODB_URI` in your backend host's environment settings (Render or Vercel):
```
mongodb+srv://<DB_USER>:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/arabeiq_restaurant?retryWrites=true&w=majority&appName=arabeiq
```

## 5. Local Backend Connection
For local development, put the Atlas URI in `backend/.env`:
```env
MONGODB_URI=mongodb+srv://<DB_USER>:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/arabeiq_restaurant?retryWrites=true&w=majority&appName=arabeiq
```
Replace the placeholders with the URI copied from Atlas. Keep the real URI private; `.env` files are excluded from Git. From the `backend` directory, run `npm run dev`. The server logs `Connected to MongoDB` before it starts listening; if the connection fails, startup reports the failure and exits. Check `http://localhost:5001/api/health` after startup to confirm the API is serving requests.

## 6. Initial Staging Seed (Catalog Only — No Demo Accounts)
Run once from a trusted local shell pointing to the staging database:
```bash
cd backend
NODE_ENV=production ALLOW_DEMO_SEED=false \
  MONGODB_URI="<STAGING_SRV_URI>" \
  JWT_SECRET="<RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS>" \
  CORS_ORIGINS="https://<DEPLOYED_FRONTEND_DOMAIN>" \
  npm run seed
```
This seeds only the 8 food categories, 23 clearly marked unverified sample dishes, and default `RestaurantInfo` record. **No demo customer or default admin passwords are created.**

To bootstrap the verified owner admin account once:
```bash
cd backend
NODE_ENV=production ALLOW_DEMO_SEED=true \
  SEED_ADMIN_EMAIL="<OWNER_VERIFIED_EMAIL>" \
  SEED_ADMIN_PASSWORD="<STRONG_UNIQUE_PASSWORD>" \
  MONGODB_URI="<STAGING_SRV_URI>" \
  JWT_SECRET="<RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS>" \
  CORS_ORIGINS="https://<DEPLOYED_FRONTEND_DOMAIN>" \
  npm run seed
```
Immediately unset `SEED_ADMIN_PASSWORD` and set `ALLOW_DEMO_SEED=false` afterward.
