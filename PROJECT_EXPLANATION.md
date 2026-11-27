# PROJECT EXPLANATION — SCOOBY DOOBY DOO (College Viva Guide)

This guide explains how **SCOOBY DOOBY DOO — Café & Coffee House** works in simple, clear terms so you can confidently present and explain every part during your college evaluation.

---

## 1. What Does This Project Do?
It is a complete full-stack café management and online ordering web application.
- **Customers** can browse live menu items, filter by categories, search items, switch between **Espresso**, **Synthwave**, and **Cyberpunk** visual designs, add items to a cart, check out (Dine In or Takeaway), reserve tables, contact the café, and register/log in to view their past orders and bookings.
- **Administrators** can log into a secured Admin Dashboard to monitor sales/orders, add/edit/delete menu dishes, update order statuses (`Pending → Preparing → Ready → Completed`), confirm or cancel reservations, view customers, and read contact messages.

---

## 2. Why These Technologies Were Chosen

- **Why React + Vite?**
  React lets us build reusable UI components (`Navbar`, `MenuItemCard`, `Footer`) and manage page state cleanly. Vite provides ultra-fast startup and hot reloading during development, plus clean production builds.
- **Why Node.js and Express.js?**
  Node.js runs JavaScript on the server so both frontend and backend share one language. Express.js makes it easy to organize REST API routes, middleware, and JSON responses.
- **Why SQLite?**
  SQLite is a lightweight, file-based relational SQL database (`scooby_cafe.db`) that requires zero external database server installation. It supports full SQL tables, primary keys, foreign keys, and transactions—making it ideal for college demos and reliable local hosting.

---

## 3. How Frontend Communicates With Backend
- The frontend uses **Axios** (`frontend/src/services/api.js`) to send HTTP requests to `/api/...`.
- The backend Express server (`backend/server.js`) receives the request, executes logic in the controller, queries SQLite, and responds with clean JSON (`{ success: true, ... }`).
- In development, Vite (`localhost:5173`) forwards `/api` requests to Express (`localhost:5000`). In hosted/production mode, Express serves `frontend/dist` directly on `localhost:5000`.

---

## 4. How Login, Passwords & JWT Work
1. **Password Protection (`bcryptjs`)**: When a user registers (`POST /api/auth/register`), we never store their plain-text password. Instead, `bcrypt.hash(password, 10)` converts it into an irreversible salted hash stored in `users.password_hash`.
2. **Login Check**: During login (`POST /api/auth/login`), `bcrypt.compare(enteredPassword, user.password_hash)` verifies the password securely.
3. **JWT (JSON Web Token)**: Once verified, the server signs a token with `JWT_SECRET` containing `{ id, email, full_name, role }`. The React frontend stores this token in `localStorage` and attaches it automatically as `Authorization: Bearer <token>` on future API calls.
4. **Protected Routes**: `authenticateToken` checks the token signature, and `requireAdmin` ensures only users with `role === 'admin'` can access `/api/admin/*`.

---

## 5. How Menu, Orders & Reservations Work

- **Menu Retrieval**: `MenuPage.jsx` calls `GET /api/menu` with optional `category` and `search` query parameters. The backend queries `menu_items` in SQLite and returns live rows.
- **Order Storage**: When clicking **Place Order** on `CheckoutPage.jsx`, the frontend sends the item IDs and quantities to `POST /api/orders`. **Important security detail:** the backend looks up the real prices from SQLite `menu_items`, rejects unavailable items, computes subtotal + 5% GST server-side, and inserts into `orders` and `order_items` inside a database transaction (`BEGIN` / `COMMIT`).
- **Reservations**: Submitting `ReservationsPage.jsx` calls `POST /api/reservations`, validates email, phone, future/today date, and guest count (1–20), then saves the record in the `reservations` table.
- **Admin Dashboard**: `AdminDashboardPage.jsx` calls `/api/admin/stats`, `/api/admin/orders`, `/api/admin/reservations`, etc. Any menu edit or status update updates SQLite immediately and reflects on customer pages.

---

## 6. Database Tables & Relationships

1. **`users`**: Stores customers and admin (`id` PK, `email` UNIQUE, `password_hash`, `role`).
2. **`menu_items`**: Stores all café items (`id` PK, `name`, `category`, `price`, `is_available`, `is_featured`).
3. **`orders`**: Stores order header (`id` PK, `order_code` UNIQUE, `user_id` FK → `users.id`, `subtotal`, `tax_amount`, `total_amount`, `status`).
4. **`order_items`**: Stores line items per order (`id` PK, `order_id` FK → `orders.id`, `menu_item_id` FK → `menu_items.id`, `quantity`, `line_total`).
5. **`reservations`**: Stores table bookings (`id` PK, `user_id` FK → `users.id`, `reservation_date`, `reservation_time`, `guests`, `status`).
6. **`contact_messages`**: Stores contact form submissions (`id` PK, `name`, `email`, `subject`, `message`, `is_read`).

---

## 7. Important Source-Code Files to Mention in Viva
- `backend/server.js` — App setup, CORS, route mounting, unified static hosting.
- `backend/database/schema.sql` & `backend/database/db.js` — Relational SQLite tables and connection.
- `backend/controllers/orderController.js` — Transactional order creation & server-side price verification.
- `backend/middleware/authMiddleware.js` — JWT verification & admin role check.
- `frontend/src/context/AuthContext.jsx` & `CartContext.jsx` — Global React state for auth & cart.
- `frontend/src/pages/AdminDashboardPage.jsx` — Complete admin CRUD & order management UI.

---

## 8. How to Demonstrate to Your Professor (5-Minute Script)
1. **Home & Multi-Theme Showcase**: Open the Home Page, highlight `"SCOOBY DOOBY DOO — Coffee, Comfort & A Little Mystery."`, and toggle between **Espresso**, **Synthwave**, and **Cyberpunk** themes in the navbar.
2. **Live Menu & Search**: Go to **Menu**, filter by `Coffee` or `Pizza`, search `"Brownie"`, and add items to the cart.
3. **Cart & Order Placement**: Open **Cart**, show quantity + 5% GST math, go to **Checkout**, select `Dine In` + `Cash at Counter`, and place the order to get an Order ID.
4. **Reservations & Contact**: Book a table on **Reservations** and submit a quick message on **Contact**.
5. **Admin Verification**: Log in at `/admin/login` (`admin@scoobydoobydoo.demo` / `Admin@123`), show the updated revenue/order counts, move the new order from `Pending` → `Preparing` → `Completed`, add or toggle a menu item, and verify it reflects on the customer Menu page!
