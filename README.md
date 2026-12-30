# AI-Powered Clothing E-Commerce

A full-stack clothing store: a React + Vite storefront, an Express + MongoDB REST API, and secure customer, cart, wishlist, order and admin flows.

**Live application:** https://apparel-ecommerce-ten.vercel.app

| Part | Platform | Address |
| --- | --- | --- |
| Frontend (storefront + admin) | Vercel | https://apparel-ecommerce-ten.vercel.app |
| Backend API | Render | https://apparel-ecommerce.onrender.com |
| API health check | Render | https://apparel-ecommerce.onrender.com/api/health |
| Database | MongoDB Atlas | Database `ecommerce` (managed in your Atlas account at https://cloud.mongodb.com) |
| Source code | GitHub | https://github.com/srikanthathina/apparel-ecommerce |

> The Render backend runs on the free plan. It sleeps after a period without traffic, so the first request can take about 50 seconds. Later requests are fast.

---

## Table of contents

1. [Features](#features)
2. [Architecture](#architecture)
3. [Tech stack](#tech-stack)
4. [Repository structure](#repository-structure)
5. [Local setup](#local-setup)
6. [Environment variables](#environment-variables)
7. [Product catalog and images](#product-catalog-and-images)
8. [Checkout and payments](#checkout-and-payments)
9. [API overview](#api-overview)
10. [Testing](#testing)
11. [Deployment](#deployment)
12. [Troubleshooting](#troubleshooting)
13. [Security notes](#security-notes)

---

## Features

**Storefront**
- Home page with hero, category tiles and featured products
- Shop page with search, category, price, size and colour filters, sorting and paging
- Product detail page with image, sizes, colours, stock status and customer reviews
- Register, sign in, forgot/reset password (when SMTP is configured) and profile management
- Persistent cart and wishlist per customer
- Checkout with address form, Cash on Delivery and optional online payment (Razorpay)
- Order confirmation and customer order history

**Admin**
- Separate admin sign-in at `/admin/login`
- Dashboard with sales, inventory and customer analytics
- Customer list, order list with status updates, product management, contact message inbox

**Platform**
- JWT authentication with bcrypt password hashing and token invalidation on logout/password change
- Input validation on every write route
- Helmet security headers, CORS allow-list, request rate limits
- Health endpoint with database status
- 200 seeded products across 12 clothing subcategories

---

## Architecture

```
Browser
   │  https://apparel-ecommerce-ten.vercel.app
   ▼
React + Vite frontend  (static build on Vercel)
   │  HTTPS + JSON  →  https://apparel-ecommerce.onrender.com/api
   ▼
Express REST API  (Node.js on Render)
   │  Mongoose (MongoDB driver)
   ▼
MongoDB Atlas  (database: ecommerce)
```

- Product images are static files in `frontend/public/img/` and are served by the frontend host at `/img/...`.
- The frontend reads the API address from `VITE_API_URL`. If it is not set, local development uses `http://localhost:5000/api` and production uses `https://apparel-ecommerce.onrender.com/api` (see `frontend/src/api.js`).
- The backend allows browser requests only from the addresses in `CORS_ORIGINS`.

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7, plain CSS, Font Awesome, Razorpay Checkout script |
| Backend | Node.js 18+, Express 5, Mongoose 9, jsonwebtoken, bcryptjs, express-validator, helmet, cors, morgan, express-rate-limit |
| Database | MongoDB (local for development, MongoDB Atlas in production) |
| Integrations | Razorpay (payments), Cloudinary (image hosting), Nodemailer (password reset email), Pexels (catalog image source) |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## Repository structure

```
.
├── backend/                 Express + MongoDB API
│   ├── config/              env validation, database, Cloudinary
│   ├── controllers/         health controller
│   ├── middleware/          auth (JWT), error handler
│   ├── models/              User, Product, Category, Cart, Wishlist, Order, Review, SupportMessage
│   ├── routes/              auth, products, categories, reviews, cart, wishlist, orders, payments, contact, admin, media, health
│   ├── scripts/             seedProducts, seedAdmin, image helpers
│   ├── services/            order, inventory, payment, email
│   ├── tests/               node:test unit tests
│   ├── render.yaml          Render blueprint (reference)
│   └── server.js            app entry point
├── frontend/                React + Vite storefront
│   ├── public/img/          product and storefront images
│   ├── src/                 App.jsx, api.js, main.jsx, style.css
│   ├── vercel.json          SPA route rewrites
│   └── vite.config.js
├── img/                     original static storefront assets
├── *.html, script.js        original static storefront (kept for reference)
└── README.md
```

---

## Local setup

Requirements: Node.js 18 or newer, npm, and MongoDB running locally (or an Atlas connection string).

### 1. Backend

```powershell
cd backend
copy .env.example .env
npm install
npm run seed:products
npm run seed:admin
npm start
```

- API: `http://localhost:5000`
- Health: `http://localhost:5000/api/health`
- Development mode with auto-restart: `npm run dev`

### 2. Frontend

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Admin sign-in: `http://localhost:5173/admin/login`

`frontend/.env` must contain:

```
VITE_API_URL=http://localhost:5000/api
```

### 3. Admin account

Set these in `backend/.env`, then run `npm run seed:admin` from `backend/`:

| Variable | Meaning |
| --- | --- |
| `ADMIN_NAME` | Display name |
| `ADMIN_EMAIL` | Login email |
| `ADMIN_PASSWORD` | Password, at least 12 characters |
| `ADMIN_CURRENT_EMAIL` | Optional: current email, to rename an existing admin |

The script creates the admin or updates the same admin. It never promotes a customer account.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development`, `test` or `production` |
| `PORT` | No | API port. Default `5000` (Render sets its own) |
| `MONGODB_URI` | Yes | MongoDB connection string. Local: `mongodb://127.0.0.1:27017/ecommerce`. Production: Atlas URI |
| `JWT_SECRET` | Yes | Random string. At least 32 characters in production |
| `JWT_EXPIRES_IN` | No | Token lifetime. Default `7d` |
| `CORS_ORIGINS` | Yes in production | Comma-separated exact HTTPS origins allowed to call the API |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | For seeding | Used only by `npm run seed:admin` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Optional | Online payments and webhook verification |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional | Admin image uploads |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | Optional | Password reset emails |
| `PEXELS_API_KEY` | Optional | Catalog image collection script |

Live values set on Render: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS=https://apparel-ecommerce-ten.vercel.app`.

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API, ending in `/api`. Example: `https://apparel-ecommerce.onrender.com/api` |

If `VITE_API_URL` is not set, production builds use `https://apparel-ecommerce.onrender.com/api`.

Never commit `.env` files. `.gitignore` excludes them.

---

## Product catalog and images

- `npm run seed:products` creates 200 products across 12 subcategories (Men/Women clothing: T-Shirts, Shirts, Jeans, Trousers, Hoodies, Jackets, Dresses, Kurtas, Ethnic Wear, Activewear, Casual Wear) with unique name, SKU and slug values. Reruns skip existing items.
- Product images are stored as `{ url }` entries. Seeded products use local paths such as `/img/products/pexels/pexels-9558897.jpg`.
- Image files live in `frontend/public/img/products/` (including `pexels/` and `submitted/`). The Vercel build copies them into the site, so the frontend serves every product image.
- The frontend falls back to `/img/products/products f1-img.jpg` if an image fails to load.
- The production database (`ecommerce` on Atlas) contains the 200 seeded products and the same account set as the local development database.

---

## Checkout and payments

| Method | Behaviour |
| --- | --- |
| Cash on Delivery (default) | Creates a pending order, reserves stock and clears the cart. Works in production. |
| Razorpay | Creates a Razorpay order, opens Razorpay Checkout, verifies the signature and confirms the order. Needs `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. If they are missing, the API returns `503` "Razorpay credentials are not configured". |
| Test checkout | `POST /api/orders` with `paymentProvider: "test"`. Development only; the API blocks it in production. |

- Placing an order lowers stock; cancelled, failed or expired online payments return it.
- Orders created by Cash on Delivery can be tracked in **Orders** (`/orders`), and admins can update their status in `/admin`.

---

## API overview

Base URL (production): `https://apparel-ecommerce.onrender.com/api`

| Area | Path | Notes |
| --- | --- | --- |
| Health | `GET /api/health` | Public. Returns API and database status |
| Auth | `/api/auth/register`, `/login`, `/logout`, `/me`, `/profile`, `/change-password`, `/forgot-password`, `/reset-password` | JWT Bearer tokens. Auth routes share a limit of 10 tries per 15 minutes per IP |
| Products | `GET /api/products`, `GET /api/products/:id`, `POST/PUT/DELETE /api/products/:id` | Public reads; writes need an admin token |
| Categories | `/api/categories` | Public list; admin writes |
| Reviews | `/api/reviews/...` | Verified-delivery customers add, edit and delete reviews |
| Cart | `/api/cart` | Customer token required |
| Wishlist | `/api/wishlist` | Customer token required |
| Orders | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id` | Customer token required |
| Payments | `POST /api/payments/orders`, `/verify`, webhook | Razorpay flow |
| Contact | `POST /api/contact` | Limit of 5 messages per hour per IP |
| Admin | `/api/admin/...` | Dashboard, customers, orders, messages, analytics. Admin token required |

General API rate limit: 300 requests per 15 minutes per IP.

Protected routes need the header `Authorization: Bearer <token>`.

---

## Testing

```powershell
cd backend
npm test

cd ../frontend
npm run build
```

The backend test suite uses Node's built-in test runner (`node:test`).

---

## Deployment

The live deployment uses three services. All code changes go to GitHub; Vercel and Render deploy from the repository.

### Frontend on Vercel

1. Import `srikanthathina/apparel-ecommerce` in Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite. Build command `npm run build`, output `dist`.
4. Optional: add `VITE_API_URL=https://apparel-ecommerce.onrender.com/api` in Settings → Environment Variables. The build also works without it because the production fallback in `frontend/src/api.js` points to the same API.
5. Deploy. `frontend/vercel.json` rewrites all paths to `/` so client-side routes work on refresh.

Live frontend: https://apparel-ecommerce-ten.vercel.app

### Backend on Render

1. Create a **Web Service** from `srikanthathina/apparel-ecommerce`.
2. Set **Root Directory** to `backend`.
3. Build command `npm install`, start command `npm start`.
4. Health check path: `/api/health`.
5. Add these environment variables:

| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Your Atlas connection string, ending with `/ecommerce` and query options |
| `JWT_SECRET` | A long random string (32+ characters) |
| `CORS_ORIGINS` | `https://apparel-ecommerce-ten.vercel.app` |

6. Deploy.

Live backend: https://apparel-ecommerce.onrender.com

### Database on MongoDB Atlas

1. Create a free cluster in https://cloud.mongodb.com.
2. Create a database user with read/write access.
3. Under **Network Access**, allow the backend host (Render uses changing outbound IPs, so allow `0.0.0.0/0` unless you use static outbound IPs).
4. Copy the connection string and add the database name `ecommerce`.
5. Put that string in Render's `MONGODB_URI`.
6. Fill the database once, from your machine, with the production URI in `backend/.env`:

```powershell
cd backend
npm run seed:products
npm run seed:admin
```

Or add products and the admin through the admin panel on the live site.

Database: MongoDB Atlas, database `ecommerce`.

### Releasing changes

```powershell
git add .
git commit -m "Describe the change"
git push origin main
```

Vercel and Render rebuild from `main`. Check the release with:

- https://apparel-ecommerce-ten.vercel.app
- https://apparel-ecommerce.onrender.com/api/health

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| "API is not configured..." on the site | Build ran without `VITE_API_URL` and without the production fallback | Set `VITE_API_URL` in Vercel and redeploy, or use this repository's `frontend/src/api.js` |
| Home page has no products or images | API unreachable or database empty | Open `/api/health`. If database is connected and products are 0, run `npm run seed:products` against the production `MONGODB_URI` |
| Login fails with a network/CORS error | Frontend origin is not in `CORS_ORIGINS` | Add the exact origin (for example `https://apparel-ecommerce-ten.vercel.app`) in Render and redeploy |
| "Too many authentication attempts" | More than 10 login/register tries from one IP in 15 minutes | Wait 15 minutes |
| First request is slow | Render free instance was asleep | Wait up to 50 seconds, then retry |
| Online payment returns 503 | Razorpay keys are not set | Use Cash on Delivery, or add Razorpay keys in Render |
| Admin image upload fails | Cloudinary keys are not set | Add the Cloudinary variables in Render |
| Forgot password returns 503 | SMTP is not configured | Add the SMTP variables in Render |

---

## Security notes

- Passwords are hashed with bcrypt and are never returned by the API.
- JWT tokens expire (`JWT_EXPIRES_IN`). Logout and password changes increase `tokenVersion`, which invalidates older tokens.
- Keep `.env` files, database passwords, `JWT_SECRET` and payment keys out of Git and out of chat.
- `CORS_ORIGINS` must list exact HTTPS origins in production; `validateEnv()` refuses to start production with missing secrets, a short `JWT_SECRET` or invalid origins.
- Rate limits protect the API, authentication, contact form and payment webhook.

---

© 2026 Srikanth Athina · Northstar Store
