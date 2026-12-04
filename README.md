# Vera — E-Commerce Store

Vera is a full-stack e-commerce store I built with React, Node.js, Express and MongoDB.

It started as my CodeAlpha internship project. When I audited the original code I found problems I didn't want in my portfolio: a checkout that pretended to take card payments but never charged anything, no validation on forms, no admin area, and a wishlist that only lived in the browser. So I rebuilt it from zero in the same repository.

**Live demo:** https://vera-online-store.vercel.app
**Live API:** https://code-alpha-ecommerce-store-alpha.vercel.app

## What it does

- **Shop:** search with autocomplete, filters by category and price, sorting, pagination, product pages with an image gallery, ratings and reviews, related products and recently viewed items.
- **Cart and checkout:** the cart persists between visits. Real coupon codes (SAVE10 takes 10% off), an address form with validation, free shipping over $100. Payment is cash on delivery only — there is no card payment, real or fake.
- **Accounts:** register, log in, manage profile and address, change password, see order history. The wishlist is stored on the account, in the database.
- **Admin dashboard:** real numbers from the database (revenue, orders, products, customers), product CRUD, order status updates, customer list, coupon management, review moderation, newsletter subscribers.
- **Newsletter:** signing up actually stores the email in MongoDB.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, plain CSS, Context for auth and cart |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB (Atlas in production, in-memory for local tests) |
| Auth | JWT + bcryptjs (12 rounds) |
| Security | Helmet with CSP, CORS restricted to the frontend origin, rate limiting, express-validator |

## Project structure

```
vera/
├── backend/
│   ├── api/index.js      # Vercel serverless entry point
│   ├── vercel.json       # routes all requests to the API
│   ├── src/
│   │   ├── config/       # db.js
│   │   ├── controllers/  # auth, products, orders, admin
│   │   ├── middleware/   # auth, validate, error
│   │   ├── models/       # User, Product, Order, Coupon, Subscriber
│   │   ├── routes/       # auth, products, orders, admin, coupons, newsletter
│   │   ├── seed/seed.js  # 12 products, admin + user accounts, SAVE10 coupon
│   │   ├── test/api.test.js
│   │   └── server.js     # API only — it never serves the frontend
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── context/ShopContext.jsx  # auth, cart, wishlist
│   │   ├── components/   # Navbar, ProductCard, Footer
│   │   └── pages/        # Home, Products, ProductDetail, Cart, Checkout,
│   │                     # Orders, Wishlist, Profile, Auth, Admin
│   ├── vite.config.js    # /api proxy to localhost:5000 in dev
│   └── package.json
└── README.md
```

## Run it locally

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set JWT_SECRET, and either MONGO_URI (Atlas) or USE_MEMORY_DB=true.
# For the seed accounts, set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD,
# SEED_USER_EMAIL and SEED_USER_PASSWORD to passwords you choose.
# The seed refuses to run if they are missing or still placeholders.
npm run seed    # loads 12 products, 2 users and the SAVE10 coupon
npm run dev     # API at http://localhost:5000
```

With `USE_MEMORY_DB=true` you don't need a MongoDB server. The server seeds the 12 products automatically on first start; otherwise it starts empty and logs a warning.

### Frontend

```bash
cd frontend
npm install
npm run dev     # shop at http://localhost:5173
```

In development Vite forwards `/api` to `http://localhost:5000`, so no API URL is needed. In production, set `VITE_API_URL` to the deployed API URL (no trailing slash).

## Tests

```bash
cd backend
npm test
```

This starts the server with an in-memory database, seeds it and runs 33 checks: health, products, search, filters and sorting, auth validation, orders, stock decrease, oversell protection, admin CRUD and stats, wishlist persistence, reviews, coupons and newsletter. The full list is in `backend/src/test/api.test.js`.

## API

| Method | Endpoint | Auth | What it does |
|--------|----------|------|--------------|
| POST | /api/auth/register | — | Register |
| POST | /api/auth/login | — | Login |
| GET / PUT | /api/auth/profile | User | Profile |
| PUT | /api/auth/password | User | Change password |
| GET / PUT | /api/auth/wishlist | User | Wishlist (backend) |
| GET | /api/products | — | List products (filter / sort / paginate) |
| GET | /api/products/:id | — | Product detail + reviews |
| POST / PUT / DELETE | /api/products | Admin | Product CRUD |
| POST | /api/products/:id/reviews | User | Add a review |
| POST | /api/orders | User | Place order (Cash on Delivery) |
| GET | /api/orders/my | User | My orders |
| GET | /api/orders/:id | User | Order detail |
| GET | /api/admin/stats | Admin | Dashboard stats |
| GET | /api/admin/customers | Admin | Customer list |
| GET / POST / PUT / DELETE | /api/admin/coupons | Admin | Coupon management |
| GET | /api/admin/reviews | Admin | Review moderation |
| GET | /api/admin/subscribers | Admin | Newsletter subscribers |
| POST | /api/coupons/validate | User | Validate a coupon code |
| POST | /api/newsletter/subscribe | — | Newsletter signup |

## Deployment

Frontend and backend both run on Vercel (free Hobby tier), database on MongoDB Atlas.

**Backend:** a second Vercel project from this repo, root directory `backend`. It runs as a serverless function (`backend/api/index.js`) — there is no server to keep awake. Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (the frontend URL), `NODE_ENV=production`. Do not set `USE_MEMORY_DB` in production.

**Frontend:** a Vercel project from this repo, root directory `frontend`, build `npm run build`, output `dist`. Environment variable: `VITE_API_URL` — the backend URL, no trailing slash.

Seed once from your own computer: in `backend/`, put the same `MONGO_URI` in `.env` and run `npm run seed`.

## What I learned

- Most of a store is invisible work: atomic stock updates, checking prices and coupons on the server, validating every write. The UI is the easy part.
- Auth, cart and wishlist state have to live in one place (Context + backend) or they drift apart — that was one of the bugs in the original code.
- A fake feature is worse than a missing one. A card payment button that charges nothing, or a review count with no reviews behind it, breaks trust faster than an empty state.
- Keep the backend API-only from the start. The original project served the frontend from the same process, which made it hard to split across hosts later.

## Notes

- Cash on delivery only — there is no payment provider.
- Prices are in USD. Product photos are Unsplash URLs, not self-hosted.
- Seed accounts come from `.env` only. There are no demo passwords in this repo.
