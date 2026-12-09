# Product Catalog Service

This Express service owns the product HTTP API:

- `GET /products`
- `GET /products?search=<term>` (optional, case-insensitive name/description search)
- `GET /products/:id`
- `GET /health`

## Run locally

Create a dedicated database for the catalog service in Neon. Create
`product-service/.env` using `.env.example`, and set `DATABASE_URL` to the new
catalog database connection string. Do not replace the root `.env` value; the
auth API continues using its original database.

```sh
npm install
npm run db:deploy
npm run dev
```

The service listens on port `3001` by default. Set the frontend's
`VITE_PRODUCT_API_URL` to `http://localhost:3001`.

### Add demo products

To insert sample products into the catalog database, run:

```sh
npm run db:seed:demo
```

The seed is safe to rerun: it skips demo rows that already exist.

### Copy existing products

To copy products from the current database, temporarily set
`SOURCE_DATABASE_URL` in `product-service/.env` to the old database connection
string, then run:

```sh
npm run db:copy:products
```

The script copies product rows into the catalog database and skips IDs that
already exist there. After it completes, remove `SOURCE_DATABASE_URL` from the
service environment. The catalog service owns its schema and migrations; the
old product table in the auth database is left untouched.

## Deploy separately

Create a separate deployment with `product-service` as its root directory.
Configure its `DATABASE_URL` to the catalog database and `FRONTEND_ORIGIN` to
the frontend's exact origin. Set the frontend's `VITE_PRODUCT_API_URL` to the
deployed service origin. Do not keep `SOURCE_DATABASE_URL` in production.
