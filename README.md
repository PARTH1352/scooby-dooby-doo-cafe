# SCOOBY DOOBY DOO — Café & Coffee House

> **"Coffee, Comfort & A Little Mystery."**

A complete, real working full-stack college project for managing a modern café & coffee house. Features a React + Vite frontend, Node.js + Express REST API, SQLite relational database, JWT + bcrypt authentication, customer ordering, table reservations, contact feedback, an Admin Dashboard with full CRUD, and three live switchable design themes (**Espresso Classic**, **Synthwave Sunset**, and **Cyberpunk Neon**).

---

## Project Objective

To build a clean, easy-to-explain, production-structured full-stack web application where:
- **Customers** can browse a database-driven menu, search and filter by 10 categories, switch visual ambience themes, manage a shopping cart with GST calculation, place Dine In or Takeaway orders, book tables, send contact inquiries, and review past orders/reservations in their account.
- **Administrators** can log into a protected Admin Dashboard to view live revenue/order metrics, create/edit/delete menu items, update order statuses (`Pending → Preparing → Ready → Completed / Cancelled`), manage table reservations, view registered customers, and read/manage contact messages.

---

## Key Features

- **Database-Driven Menu**: 28 seeded menu items across 10 categories (`Coffee`, `Tea`, `Cold Beverages`, `Breakfast`, `Burgers`, `Sandwiches`, `Pizza`, `Pasta`, `Desserts`, `Snacks`) priced in Indian Rupees (`₹`).
- **Multi-Theme UI**: Switch live between **Espresso** (warm coffee-house), **Synthwave** (retro 80s neon sunset), and **Cyberpunk** (cyber-noir HUD) designs from the top navigation bar.
- **Real Shopping Cart & Checkout**: Quantity controls, subtotal, 5% GST calculation, Dine In / Takeaway selection, and server-verified pricing stored in SQLite.
- **Authentication & Security**: User registration and login using `bcryptjs` password hashing and signed JWT tokens.
- **Table Reservations & Contact System**: Full validation and persistence in SQLite.
- **Protected Admin Dashboard**: Summary KPIs, Menu CRUD, Order status updates, Reservation status updates, Customer directory, and Contact message inbox.
- **Single-Host Production Mode**: Express automatically serves the built React app (`frontend/dist`) alongside `/api/*` when built, making hosting straightforward.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v6, Axios, Lucide Icons, HTML5, CSS3 |
| **Backend** | Node.js, Express.js, CORS, dotenv |
| **Database** | Supabase PostgreSQL (Production) / SQLite fallback (Local Dev) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` password hashing |

---

## Architecture in Simple Language

1. **Browser (React Frontend)** renders pages and holds only minor UI state (cart items, theme choice, and the JWT token).
2. **Axios (`frontend/src/services/api.js`)** sends HTTP requests (`GET`, `POST`, `PUT`, `DELETE`) to the Express backend at `/api/...`.
3. **Express Routes & Middleware (`backend/routes/`, `backend/middleware/`)** verify JWT tokens and route requests to the right controller.
4. **Controllers (`backend/controllers/`)** validate inputs, calculate totals safely, and run SQL queries against SQLite.
5. **SQLite (`backend/database/scooby_cafe.db`)** permanently stores users, menu items, orders, order items, reservations, and messages.

---

## Folder Structure

```text
cafe project/
├── backend/
│   ├── controllers/        # Business logic & SQLite queries
│   ├── database/           # schema.sql, db.js, seed.js, scooby_cafe.db
│   ├── middleware/         # JWT & admin authorization middleware
│   ├── routes/             # Express REST API endpoints
│   ├── utils/              # Runtime logger & input validators
│   ├── .env.example        # Sample environment configuration
│   ├── package.json
│   └── server.js           # Express server + optional unified frontend host
├── frontend/
│   ├── public/images/      # Original custom SVG food & café illustrations
│   ├── src/
│   │   ├── components/     # Navbar, Footer, MenuItemCard, ProtectedRoute
│   │   ├── context/        # AuthContext, CartContext, ThemeContext
│   │   ├── pages/          # Home, Menu, Cart, Checkout, Account, Admin, etc.
│   │   ├── services/       # Axios REST API client
│   │   ├── App.jsx
│   │   ├── index.css       # Espresso, Synthwave & Cyberpunk theme variables
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── PROJECT_EXPLANATION.md  # Simple guide for college viva/presentation
├── TESTING_CHECKLIST.md    # End-to-end verification checklist
├── README.md
└── .gitignore
```

---

## Installation & Setup

### 1. Backend Setup & Seed Demo Data

```bash
cd backend
npm install
npm run seed
npm run dev
```
The backend API runs at **`http://localhost:5000`**.

### 2. Frontend Development Setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```
The frontend dev server runs at **`http://localhost:5173`** and proxies `/api` requests to `http://localhost:5000`.

### 3. Unified Single-Host Mode (Optional Hosting)

To serve both the built React frontend and the Express API from one host (`http://localhost:5000`):

```bash
cd frontend
npm run build
cd ../backend
npm start
```

---

## Demo / Development Credentials

> **Important:** The credentials below are strictly **development/demo seed data** for college evaluation. Change them before any real deployment.

- **Demo Admin Login** (`/admin/login`):
  - **Email:** `admin@scoobydoobydoo.demo`
  - **Password:** `Admin@123`
- **Demo Customer Login** (`/login`):
  - **Email:** `aarav@demo.local`
  - **Password:** `Customer@123`

---

## REST API Overview

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `GET` | `/api/menu` | Public | List menu items (supports `category`, `search`, `featured`) |
| `GET` | `/api/menu/categories` | Public | List all 10 menu categories |
| `GET` | `/api/menu/:id` | Public | Get single menu item |
| `POST` | `/api/auth/register` | Public | Register new customer account |
| `POST` | `/api/auth/login` | Public | Customer/user login (returns JWT) |
| `POST` | `/api/auth/admin-login` | Public | Admin-only login |
| `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| `POST` | `/api/orders` | Public / Auth | Create order (server verifies prices & GST) |
| `GET` | `/api/orders` | Protected | List logged-in user's orders |
| `POST` | `/api/reservations` | Public / Auth | Book a café table |
| `GET` | `/api/reservations` | Protected | List logged-in user's reservations |
| `POST` | `/api/contact` | Public | Submit contact/feedback message |
| `POST` | `/api/contact/newsletter` | Public | Subscribe to newsletter |
| `GET` | `/api/admin/stats` | Admin | Dashboard KPI counts & estimated revenue |
| `POST` | `/api/admin/menu` | Admin | Add menu item |
| `PUT` | `/api/admin/menu/:id` | Admin | Update menu item |
| `DELETE` | `/api/admin/menu/:id` | Admin | Delete menu item |
| `GET` | `/api/admin/orders` | Admin | View all orders |
| `PUT` | `/api/admin/orders/:id/status` | Admin | Update order status |
| `GET` | `/api/admin/reservations` | Admin | View all reservations |
| `PUT` | `/api/admin/reservations/:id/status` | Admin | Update reservation status |
| `GET` | `/api/admin/customers` | Admin | List customers with order/booking counts |
| `GET` | `/api/admin/messages` | Admin | List contact messages |

---

## Screenshots Section

*(Add screenshots of Home Page in Espresso, Synthwave, and Cyberpunk themes, Menu Page, Cart/Checkout, and Admin Dashboard here before final college submission.)*

---

## Future Improvements

- Online UPI / Razorpay test sandbox integration
- Real-time WebSocket kitchen order notifications
- Table floor-plan selector for reservations
- PDF invoice download for completed orders

---

# Deployment

This project is configured to deploy cleanly using **GitHub + Supabase (PostgreSQL) + Vercel** as two separate Vercel projects from a single repository:
- **Backend Project** (Root Directory: `backend`) → Node.js + Express Serverless API
- **Frontend Project** (Root Directory: `frontend`) → React + Vite SPA

### 1. Push This Project to GitHub

1. Create a new empty repository on GitHub (for example `scooby-dooby-doo-cafe`).
2. Confirm `.gitignore` excludes `node_modules/`, `.env`, `.env.local`, `dist/`, `backend/logs/`, and `backend/database/*.db*`.
3. Run these commands from the project root:

```bash
git init
git add .
git status   # Double-check NO .env or .db files are staged
git commit -m "Prepare SCOOBY DOOBY DOO full-stack app for Vercel + Supabase deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/scooby-dooby-doo-cafe.git
git push -u origin main
```

### 2. Create the Supabase PostgreSQL Database

1. Sign in to [Supabase](https://supabase.com/) and create a new project (e.g., `scooby-cafe-db`).
2. Open **SQL Editor → New Query**, paste the contents of `backend/database/schema.postgres.sql`, and click **Run** to create all tables (`users`, `menu_items`, `orders`, `order_items`, `reservations`, `contact_messages`, `newsletter_subscribers`).
3. Go to **Project Settings → Database → Connection string → URI** (or **Connect → Connection Pooler / Session pooler** for IPv4 serverless compatibility) and copy your PostgreSQL connection string (`postgresql://postgres:...@...supabase.co:5432/postgres` or pooler URI).
4. Optional — seed demo data into Supabase from your local machine:
   ```bash
   cd backend
   # Temporarily set DATABASE_URL in backend/.env (never commit backend/.env)
   npm run seed
   ```

### 3. Required Environment Variables

**Backend Vercel Project (`backend`):**
- `DATABASE_URL` = Your Supabase PostgreSQL connection string
- `JWT_SECRET` = A long random secret string (e.g., 32+ characters)
- `JWT_EXPIRES_IN` = `7d`
- `NODE_ENV` = `production`
- `CLIENT_URL` = Your deployed Frontend Vercel URL (e.g., `https://scooby-cafe.vercel.app`)

**Frontend Vercel Project (`frontend`):**
- `VITE_API_URL` = Your deployed Backend Vercel URL + `/api` (e.g., `https://scooby-cafe-api.vercel.app/api`)

### 4. Import the Project into Vercel (Two Separate Projects)

Deploy the **Backend first** so you have its URL for the Frontend's `VITE_API_URL`, then update `CLIENT_URL` on the Backend after the Frontend deploys.

#### A. Deploy Backend (`backend`)
1. On Vercel, click **Add New → Project** and import your GitHub repository.
2. **Root Directory**: Select `backend`
3. **Framework Preset**: Other
4. **Build Command**: *(leave empty / default)*
5. **Output Directory**: *(leave empty / default)*
6. Add Backend Environment Variables (`DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV`, and temporary `CLIENT_URL=http://localhost:5173`).
7. Click **Deploy** and copy the backend URL (e.g., `https://scooby-cafe-api.vercel.app`).

#### B. Deploy Frontend (`frontend`)
1. On Vercel, click **Add New → Project** again and import the **same** GitHub repository.
2. **Root Directory**: Select `frontend`
3. **Framework Preset**: Vite
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`
6. Add Frontend Environment Variable:
   - `VITE_API_URL` = `https://scooby-cafe-api.vercel.app/api`
7. Click **Deploy** and copy your frontend URL (e.g., `https://scooby-cafe.vercel.app`).

#### C. Connect CORS Back to Frontend
1. Go to your **Backend Vercel Project → Settings → Environment Variables**.
2. Update `CLIENT_URL` to your exact frontend URL (`https://scooby-cafe.vercel.app`, no trailing slash).
3. Trigger a **Redeploy** on the Backend project so the updated `CLIENT_URL` takes effect.

### 5. How Frontend Connects to Backend
`frontend/src/services/api.js` reads `import.meta.env.VITE_API_URL` at build time. Every Axios call (`authAPI`, `menuAPI`, `orderAPI`, `reservationAPI`, `contactAPI`, `adminAPI`) routes directly to your deployed Vercel Express API. SPA routes (`/menu`, `/about`, `/cart`, `/reservations`, `/login`, `/admin`) are rewritten to `index.html` via `frontend/vercel.json`.

### 6. Test the Deployed API
Open or `curl`:
- `https://scooby-cafe-api.vercel.app/api/health` → should return `"database": "PostgreSQL (Supabase)"` and `"success": true`.
- `https://scooby-cafe-api.vercel.app/api/menu` → should return your seeded menu items JSON.

### 7. Verify Database Persistence
1. Register a new customer account or place an order on the live frontend.
2. Open **Supabase → Table Editor** (`users`, `orders`, `order_items`, `reservations`, `contact_messages`) to confirm the new rows exist.
3. Refresh the live website or log into `/admin/login` (`admin@scoobydoobydoo.demo` / `Admin@123`) and confirm orders, menu changes, and reservations persist across reloads.

### 8. Redeploy After Changing Source Code
1. Commit and push changes to GitHub:
   ```bash
   git add .
   git commit -m "Update feature"
   git push
   ```
2. Vercel automatically detects the push and redeploys the affected Frontend and/or Backend projects.
