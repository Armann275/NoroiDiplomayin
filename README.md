# Silver & Co. — Handcrafted Silver Jewelry Shop

A full-stack e-commerce application for a silver jewelry shop, built with React (Vite), Node.js/Express, and MySQL.

## Prerequisites

- Node.js v18+
- MySQL 8+
- npm

## Project Structure

```
silver_shop/
├── backend/          # Express API server
├── frontend/         # React (Vite) app
└── database/
    └── schema.sql    # DB schema + seed data
```

## 1. Database Setup

```bash
# Log into MySQL
mysql -u root -p

# Run the schema (creates DB, tables, and seeds data)
mysql -u root -p < database/schema.sql
```

## 2. Backend Setup

```bash
cd backend
npm install
```

Edit `backend/.env` with your MySQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=silver_jewelry_db
JWT_SECRET=your_super_secret_jwt_key_change_in_production
CLIENT_URL=http://localhost:5173
```

## 3. Frontend Setup

```bash
cd frontend
npm install
```

The frontend `.env` is pre-configured:

```env
VITE_API_URL=http://localhost:5000
```

## 4. Running the Dev Servers

Open two terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 5. Admin Credentials

| Role     | Email                   | Password   |
|----------|-------------------------|------------|
| Admin    | admin@silvershop.com    | Admin123!  |
| Customer | sarah@example.com       | password   |
| Customer | michael@example.com     | password   |

> **Note:** The seed data uses a placeholder bcrypt hash that matches the literal string `password`. For the admin account (`Admin123!`), you'll need to either update the hash in the DB or use the register endpoint to create a new admin account and then set `role = 'admin'` via SQL.

To properly set the admin password, run:
```sql
-- In MySQL, after installing bcrypt locally or using a Node.js script:
-- The seed admin hash matches the string "password" for quick testing.
-- To set a real Admin123! password, register via the app then:
UPDATE users SET role = 'admin' WHERE email = 'admin@silvershop.com';
```

Or use this quick Node.js script to generate a proper hash:
```js
const bcrypt = require('bcryptjs');
bcrypt.hash('Admin123!', 10).then(console.log);
```
Then update the `schema.sql` or run: `UPDATE users SET password_hash = '<hash>' WHERE email = 'admin@silvershop.com';`

## 6. Features

- Browse products by category, search, and sort
- Product detail pages with reviews and star ratings
- Shopping cart (persisted in DB per user)
- Checkout with shipping info and order placement
- Order history with expandable order details
- User authentication (register/login/JWT)
- Admin dashboard: stats, manage products, orders, categories
- Image upload for products (stored in `backend/uploads/`)
- Fully responsive mobile-first design
- Luxury aesthetic: Cormorant Garamond + Lato fonts, silver color palette

## 7. API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/products | List products |
| GET | /api/products/featured | Featured products |
| GET | /api/products/:slug | Product detail |
| GET | /api/categories | All categories |
| GET/POST/PUT/DELETE | /api/cart | Cart management |
| POST/GET | /api/orders | Place/view orders |
| POST | /api/reviews | Submit review |
| GET | /api/admin/stats | Admin stats |
| ... | /api/admin/... | Admin CRUD |
