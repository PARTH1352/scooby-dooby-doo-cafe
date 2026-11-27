# Testing Checklist — SCOOBY DOOBY DOO

Use this checklist to verify every feature of the full-stack application before your college demonstration.

## Frontend & Navigation
- [ ] Homepage loads with Hero (`SCOOBY DOOBY DOO`), featured dishes, popular drinks, testimonials, gallery preview, opening hours, contact info, and newsletter form
- [ ] Theme switcher toggles cleanly between **Espresso**, **Synthwave**, and **Cyberpunk** designs
- [ ] Navigation links (`Home`, `Menu`, `About Us`, `Gallery`, `Reservations`, `Contact`, `Cart`, `Login / Register`) work across desktop and mobile drawer
- [ ] Mobile responsiveness works cleanly on narrow viewports

## Menu & Cart
- [ ] Menu items load dynamically from `/api/menu` (SQLite database)
- [ ] Category filters work across all 10 categories (`Coffee` through `Snacks`)
- [ ] Search input filters menu items properly
- [ ] Cart adds items, increments/decrements quantities, removes items, and calculates Subtotal, 5% GST, and Grand Total accurately

## Authentication & Customer Account
- [ ] Registration validates empty fields, invalid email, short passwords, and password mismatch
- [ ] Registered user password is stored hashed in SQLite (`bcryptjs`), never plain text
- [ ] Valid login succeeds and returns a JWT; invalid login shows a clear error message
- [ ] Customer Account (`/account`) displays customer details, previous orders, reservations, and logout works

## Checkout, Reservations & Contact
- [ ] Checkout creates an order in SQLite (`orders` + `order_items`), displays confirmation with Order ID, and clears the cart
- [ ] Reservations form validates date/fields, creates a booking in SQLite, and shows confirmation
- [ ] Contact form saves submitted inquiry to SQLite `contact_messages`

## Admin Dashboard
- [ ] Admin login (`/admin/login`) succeeds with demo admin account and blocks non-admin users
- [ ] Dashboard overview displays Total Orders, Pending Orders, Total Customers, Total Reservations, Total Menu Items, and Estimated Revenue
- [ ] Admin Menu CRUD: Add item, Edit item, Toggle availability/featured, and Delete item all persist to SQLite and update `/menu`
- [ ] Admin Order Management: Changing status (`Pending → Preparing → Ready → Completed / Cancelled`) persists to SQLite
- [ ] Admin Reservation Management: Changing status (`Pending / Confirmed / Completed / Cancelled`) persists to SQLite
- [ ] Admin Customers and Contact Messages sections display database records accurately
