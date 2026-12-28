# EcoCollect: Smart Waste Collection & Recycling Platform

A full-stack platform where households and businesses request waste pickups, and a waste management company manages collection, payment, sorting and recycling.

**Live site:** https://smart-waste-platform-ochre.vercel.app
**Live API:** https://smart-waste-platform-rc5u.onrender.com

> The API runs on a free plan and goes to sleep when idle. The first request after a quiet period can take about a minute. Open the API link once to wake it up.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | [admin email] | [admin password] |
| Operator | [operator email] | [operator password] |
| Customer | [customer email] | [customer password] |

Payments use the SSLCommerz sandbox, so no real money is involved. Use the sandbox test card details from the SSLCommerz developer documentation.

## User roles

- **Customer:** requests pickups, tracks requests, pays the final fee, views payment history and recycling results.
- **Operator:** sees only assigned requests, confirms the pickup schedule, records real weights, then records recycling results and completes the request.
- **Admin:** manages waste categories, operators and service areas, approves, rejects, cancels and reassigns requests, and sees the full dashboard with charts.

Registration only creates Customer accounts. Operators are created by the Admin, and the first Admin is created with a setup script.

## Features

- Email and Google login (Better Auth), role-based access, JWT checked by the Express API
- Waste categories, service areas and prices managed by the Admin and used across the public pages
- Four-step pickup request form with saved prices and an estimated fee
- Final fee calculated on the server from the real collected weight and the saved price per kg
- SSLCommerz payments verified on the server, with duplicate-payment protection and retry
- Recycling records with weight validation (recyclable + non-recyclable = collected)
- Dashboards with charts built from MongoDB aggregation pipelines
- In-app notifications, profile pages with image upload (Cloudinary)
- AI waste assistant (Gemini) running on the Express backend
- Search, filters, sorting and pagination, loading states, custom error pages, responsive layout

## Tech stack

**Frontend:** Next.js (App Router), Tailwind CSS, DaisyUI, Recharts, Motion
**Backend:** Node.js, Express, Mongoose
**Database:** MongoDB Atlas
**Auth:** Better Auth (MongoDB adapter, JWT plugin)
**Payments:** SSLCommerz (sandbox)
**Images:** Cloudinary
**AI:** Google Gemini API

## Project structure

```
client/   Next.js app (pages, components, Better Auth)
server/   Express API (models, controllers, routes, middleware)
```

## Run it locally

You need Node.js 20 or newer and a MongoDB Atlas database.

```bash
git clone https://github.com/fuadcodesDev/smart-waste-platform.git
cd smart-waste-platform

# Backend
cd server
npm install
# create server/.env (see below)
node scripts/seed-centers.js
npm run dev

# Frontend (in a second terminal)
cd client
npm install
# create client/.env.local (see below)
node --env-file=.env.local scripts/create-admin.mjs
npm run dev
```

The API runs on http://localhost:5001 and the site on http://localhost:3001.

### Environment variables (names only)

`server/.env`

```
PORT
MONGODB_URI
CLIENT_URL
SERVER_URL
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
SSLCZ_STORE_ID
SSLCZ_STORE_PASSWORD
SSLCZ_BASE_URL
GEMINI_API_KEY
GEMINI_MODEL
```

`client/.env.local`

```
BETTER_AUTH_SECRET
BETTER_AUTH_URL
MONGODB_URI
NEXT_PUBLIC_API_URL
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
ADMIN_EMAIL
ADMIN_PASSWORD
```

## Request workflow

REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED

A request can also be REJECTED (by the Admin) or CANCELLED (by the Customer or Admin) before collection starts. The payment status (UNPAID, PENDING, PAID, FAILED) is stored separately.