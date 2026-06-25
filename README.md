# Harvestly — React Frontend for the E-commerce Backend

A storefront UI for the Spring Boot + PostgreSQL + Redis backend you already
have. Built with React, React Router, and Axios.

## What's included
- **Home** — hero section + category chips + featured products
- **Products** — full catalog with category filter, search, pagination
- **Product detail** — single product view with quantity selector
- **Cart** — backed by the real `/api/cart` endpoints, tied to your logged-in account
- **Checkout** — places a real order, then runs a simulated payment gateway
  flow (create → checkout → signature verification) and confirms the order
  on success
- **My orders** — order history via `GET /api/orders`
- **Login / Signup** — calls your backend's `/api/auth` endpoints, stores JWT
- **Admin** — product + category CRUD (only visible to users with ADMIN role)

## Design
Warm paper background, deep forest green + clay accent, Fraunces serif for
headings paired with Inter for UI text — a general-store identity, not a
generic SaaS template.

## Prerequisites
- Node.js 18+ and npm installed
- Your Spring Boot backend running on `http://localhost:8080`, with the
  Cart, Order, Payment, and Email modules built and Gmail credentials set
  if you want real confirmation emails (see backend README)
  (Postgres + Redis containers up via `docker-compose up -d` in that project)

## How to run

```bash
npm install
npm start
```

Opens at `http://localhost:3000`. It expects the backend at
`http://localhost:8080/api` — change this in `src/services/api.js` if your
backend runs elsewhere.

## Try it end-to-end
1. Start the backend (`docker-compose up -d` there, then run the Spring Boot app)
2. `npm start` here
3. Sign up a new account at `/signup`
4. In Postgres, promote yourself to admin:
   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = 'youremail@example.com';
   ```
5. Log out and back in (so the new role is in your JWT), go to `/admin`
6. Add a category, then add a few products
7. Go to `/products`, add items to your cart, go to `/cart` → `/checkout`
8. Click "Pay" — the demo gateway panel runs through create → checkout →
   verify automatically (no real card details needed, it's pre-filled with
   demo values)
9. On success, check your email for the confirmation, and `/orders` for the
   order showing status `CONFIRMED`

## Folder structure
```
src/
  components/   Navbar, Footer, ProductCard, Toast, route guards
  context/      AuthContext (JWT/session), CartContext (cart state, backend-backed)
  pages/        Home, Products, ProductDetail, Cart, Checkout, Orders, Login, Signup, Admin
  services/     api.js (axios instance), authService.js, productService.js,
                cartService.js, orderService.js
```
