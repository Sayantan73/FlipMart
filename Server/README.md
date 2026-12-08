# Flipmart authentication API

## Setup

1. Install MongoDB and ensure it is running locally, or set `MONGODB_URI` in `Server/.env` to your MongoDB connection string.
2. Copy `.env.example` to `.env`, then update `MONGODB_URI` if needed.
3. From `Server`, run `npm install`, then use `npm run dev` during development (`npm start` for a non-watching server).
4. Start the frontend with `npm run dev` from `frontend`. Its Vite proxy forwards `/api` requests to `http://localhost:5000`.
5. To load the existing storefront products into a fresh database, run `npm run seed-products` from `Server`.

Sign up from the storefront, then promote that account to administrator by setting `ADMIN_EMAIL` to its email and running `npm run promote-admin` from `Server`. Promotion is a private database script; public signup cannot assign an admin role. For manual account provisioning, `npm run create-user` creates a customer account using `NEW_USER_NAME`, `NEW_USER_EMAIL`, and `NEW_USER_PASSWORD`.

The server reads `PORT`, `MONGODB_URI`, `FRONTEND_ORIGIN`, `NODE_ENV`, `COOKIE_SAME_SITE`, and `COOKIE_SECURE` from `.env`. In development, localhost origins on any port are allowed so Vite can use its next available port. In production, set `FRONTEND_ORIGIN` to the exact frontend origin. For a cross-site production frontend, also set `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true`.

## API

- `POST /api/auth/login` - accepts `{ "email": "...", "password": "..." }`; returns `{ "user": { "id": "...", "name": "...", "email": "..." } }` and sets an HttpOnly session cookie.
- `POST /api/auth/signup` - accepts `{ "name": "...", "email": "...", "password": "..." }`, creates an account, and signs the new user in.
- `GET /api/auth/me` - returns the signed-in user or `401`.
- `POST /api/auth/logout` - revokes the active session and clears its cookie.
- `GET /api/products` - returns active storefront products.
- `GET /api/admin/summary` and `GET /api/admin/products` - require an administrator session.
- `POST`, `PUT`, and `DELETE /api/admin/products` - create, update, and remove products; all require an administrator session.
- `GET /api/health` - verifies the API process is responding.

Passwords are stored as bcrypt hashes. Signup requires a unique email and a password with at least 8 characters (maximum 72 UTF-8 bytes).
The admin dashboard at `/#admin` manages product details, storefront placement, visibility, pricing, and stock. Order management is not included because the storefront does not yet have checkout or order APIs.
