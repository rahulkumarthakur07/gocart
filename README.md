<div align="center">
  <h1>Yetiwize</h1>
  <p>
    An open-source multi-vendor e-commerce platform built with Next.js and Tailwind CSS.
  </p>
  <p>
    <a href="https://github.com/rahulkumarthakur07/gocart/blob/main/LICENSE.md"><img src="https://img.shields.io/github/license/rahulkumarthakur07/gocart?style=for-the-badge" alt="License"></a>
    <a href="https://github.com/rahulkumarthakur07/gocart/pulls"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge" alt="PRs Welcome"></a>
    <a href="https://github.com/rahulkumarthakur07/gocart/issues"><img src="https://img.shields.io/github/issues/rahulkumarthakur07/gocart?style=for-the-badge" alt="GitHub issues"></a>
  </p>
</div>

---

## 📖 Table of Contents

- [✨ Features](#-features)
- [🛠️ Tech Stack](#-tech-stack)
- [🚀 Getting Started](#-getting-started)
- [🤝 Contributing](#-contributing)
- [📜 License](#-license)

---

## Features

- **Multi-Vendor Architecture:** Allows multiple vendors to register, manage their own products, and sell on a single platform.
- **Customer-Facing Storefront:** A beautiful and responsive user interface for customers to browse and purchase products.
- **Vendor Dashboards:** Dedicated dashboards for vendors to manage products, view sales analytics, and track orders.
- **Admin Panel:** A comprehensive dashboard for platform administrators to oversee vendors, products, and commissions.

## 🛠️ Tech Stack <a name="-tech-stack"></a>

- **Frontend:** Next.js, Tailwind CSS, Redux Toolkit, Lucide React
- **Backend:** Node.js, Express, Prisma, PostgreSQL

## 🚀 Getting Started <a name="-getting-started"></a>

This repo is split into `frontend/` (Next.js storefront) and `backend/` (REST API).

### Database (PostgreSQL)

From the repository root:

```bash
docker compose up -d
```

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run db:migrate:deploy
npm run db:seed
npm run dev
```

The seed deletes everything in the database before adding demo data. If you have an older local `gocart` database made with `db push`, create a new one and use its name in `backend/.env`:

```bash
docker compose exec postgres createdb -U gocart gocart_saas
```

Run the API tests (they use a separate database):

```bash
docker compose exec postgres createdb -U gocart gocart_saas_test
npm test
```

API: [http://localhost:4000](http://localhost:4000) · Health check: `GET /api/health`

Seeded logins:

- Admin: `admin@gocart.local` / `Admin123!`
- Vendor: `happyshop@gocart.local` / `Vendor123!`
- Vendor: `techbazaar@gocart.local` / `Vendor123!`
- Vendor waiting for approval: `pending@gocart.local` / `Vendor123!`
- Customer: `customer@gocart.local` / `Customer123!`
- Staff of Happy Shop, orders role: `staff@gocart.local` / `Staff123!`

Send `Authorization: Bearer <token>` after `POST /api/auth/login`.

### Frontend

```bash
cd frontend
cp .env.example .env.local   # then set NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `frontend/app/(public)/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Outfit](https://vercel.com/font), a new font family for Vercel.

---

### Routes

| Route | What it is |
|---|---|
| `/`, `/shop`, `/product/[productId]` | Marketplace, live stores only: approved, or in their 3-day trial. `/shop?category=...` filters by category |
| `/b/[slug]` | Public store page, e.g. `/b/happyshop`. `/shop/[username]` redirects here |
| `/cart` | Cart and checkout |
| `/orders`, `/addresses`, `/reviews`, `/profile` | The shopper's account, signed in only |
| `/pricing`, `/create-store` | Seller plans and store application |
| `/staff-invite` | Accept or decline an invite to a store's team |
| `/store` | Seller dashboard: my store, products, inventory, orders, customers, shipping, offers, reviews, earnings, subscription, staff |
| `/admin` | Admin dashboard: vendors and approvals, customers, users and roles, products and offers, orders, returns, coupons, newsletter, templates, plans, reviews, settings (SMTP), activity |

Plan rules, pricing rules, where Stripe would plug in and the production steps are in [docs/saas.md](./docs/saas.md).

---

## 🤝 Contributing <a name="-contributing"></a>

We welcome contributions! Please see our [CONTRIBUTING.md](./CONTRIBUTING.md) for more details on how to get started.

---

## 📜 License <a name="-license"></a>

This project is licensed under the MIT License. See the [LICENSE.md](./LICENSE.md) file for details.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
