# Mini Business Admin Starter

A full-stack starter project for a small-business admin dashboard. It includes a React and TypeScript frontend, an Express and TypeScript API, shared validation and types, demo data, and automated tests.

> **Prototype notice:** This project does not use a persistent database. All records are stored in memory and reset whenever the backend restarts. It is intended for learning, demos, and further development, not for storing real business data or direct production use.

## Features

- Admin and staff accounts with role-based access
- Customer records and searchable customer list
- Product catalog with SKU, price, stock quantity, and low-stock indicator
- Order creation, status updates, stock reservation, and cancellation
- Dashboard with recent orders and a seven-day paid-sales chart
- Sales summary and top-customer reports
- Admin user-role management and audit log API
- Shared TypeScript types and Zod validation schemas
- Backend tests with Jest and Supertest; browser tests with Playwright

Business rules include 5% tax, reports that count paid orders only, and stock reservation when an order is created. See the prototype limitations below before using or extending these rules.

## Project structure

```text
backend/          Express API, services, repositories, and backend tests
frontend/         React + Vite web application
packages/shared/  Shared TypeScript types, Zod schemas, and order calculations
e2e/              Playwright end-to-end tests
```

The API is organized as routes, services, and repository interfaces. The current repository implementation is in-memory; replacing it with a persistent database is required before using real business records.

## Requirements

- Node.js 18 or newer
- npm 9 or newer

## Setup

From the project root, install the dependencies:

```sh
npm install
```

Create local environment files from the examples. On Windows PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

On macOS or Linux:

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Set `JWT_SECRET` in `backend/.env` to a long, unique random value. Keep `.env` files private and never upload them with a product listing. `VITE_API_URL` can remain empty for local development; Vite proxies API requests to the backend.

## Run locally

Open two terminals in the project root. Start the backend in the first terminal:

```sh
npm run dev:backend
```

Start the frontend in the second terminal:

```sh
npm run dev:frontend
```

Open `http://localhost:5173`. The backend health endpoint is `http://localhost:4000/api/health`.

### Demo accounts

Both accounts use the password `Test1234`:

| Email | Role |
| --- | --- |
| `admin@test.com` | Admin |
| `staff@test.com` | Staff |

These are public demo credentials. Do not reuse them for real users or deploy them with real business data.

## Build and tests

Build and type-check both apps:

```sh
npm run build
```

Run the backend tests:

```sh
npm test
```

Install the Playwright browser once, then run end-to-end tests:

```sh
npx playwright install chromium
npm run test:e2e
```

The Playwright configuration starts the frontend and backend automatically when needed.

## Workspace scripts

| Command | Purpose |
| --- | --- |
| `npm run dev:backend` | Start the backend development server |
| `npm run dev:frontend` | Start the Vite development server |
| `npm run build` | Type-check and build backend and frontend |
| `npm test` | Run backend tests |
| `npm run test:e2e` | Run Playwright browser tests |
| `npm run seed` | Run the seed script and print demo-data counts |

## API overview

API responses use `{ data }`; paginated lists include `meta`. Errors use `{ error: { message, code, details? } }`.

- Authentication: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Customers: `GET|POST /api/customers`, `GET|PUT|DELETE /api/customers/:id`
- Products: `GET|POST /api/products`, `PUT|DELETE /api/products/:id`
- Orders: `GET|POST /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`
- Reports: `GET /api/reports/sales`, `GET /api/reports/customers`, `GET /api/reports/dashboard`
- Admin: `GET /api/audit-logs`, `GET /api/users`, `PATCH /api/users/:id/role`

Customer listing supports `search`, `page`, and `limit` query parameters. Admin endpoints require an authenticated Admin account.

## Prototype limitations

- **No persistent database:** data is stored in memory and reseeded on every backend startup. Do not enter real customer, order, or business data.
- **No production deployment setup:** hosting, domain, TLS, backups, monitoring, and database migrations are not included.
- **No payment processing, invoicing, or printable receipts.** Order status is tracked manually.
- **Fixed tax rule:** tax is set to 5%; currency and tax configuration are not provided as business settings.
- **Order updates are not transactional:** stock changes and order writes are separate operations. A persistent implementation should use database transactions.
- **Authentication is a prototype:** access tokens last eight hours, are stored in browser `localStorage`, and there are no refresh tokens. Public registration creates Staff accounts.
- **No tenant isolation:** the current design is not configured to host multiple businesses with separate data.

Before production use, add a persistent database, migrations, transaction-safe order and stock updates, tested backups and restores, per-business data isolation, production security controls, and a deployment process. Review the business rules and local tax/privacy requirements for the intended market.

## Package contents

This repository contains source code and demo configuration. It does not include hosted access, a production database, deployment, or ongoing support. No third-party service credentials are required for local development. Choose and include a license that matches the rights you plan to sell; do not imply that buyers may redistribute or resell the code unless the license explicitly allows it.
