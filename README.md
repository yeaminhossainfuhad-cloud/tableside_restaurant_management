<<<<<<< HEAD
# Tableside – Restaurant Management System

Full-stack web app for running a restaurant: customers browse the menu, fill a cart, place orders and track them;
admins and staff manage food, categories, tables, orders, payments, customers and reports.

**Stack:** Python · Django 5 · Django REST Framework (token auth) · SQLite (PostgreSQL-ready) · React 18 · React Router · Axios · plain CSS

## Project structure
```
backend/    Django project (config/), accounts app (users, auth), restaurant app (menu, cart, orders, billing, reports)
frontend/   React app (Vite): pages/customer, pages/admin, shared components, auth + cart context
```

## Setup

### 1. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # then set DJANGO_SECRET_KEY (never commit .env)
python manage.py migrate
python manage.py seed_demo        # optional demo users, menu and tables
python manage.py runserver        # http://localhost:8000
```
To create your own admin instead: `python manage.py createsuperuser` (superusers automatically get the admin role).

### 2. Frontend
```bash
cd frontend
npm install
npm run dev                       # http://localhost:5173
```
If the API is not on `http://localhost:8000/api`, copy `.env.example` to `.env` and set `VITE_API_URL`.

### Demo accounts (after `seed_demo`)
| Role     | Username   | Password       |
|----------|------------|----------------|
| Admin    | `admin`    | `Admin12345`   |
| Staff    | `staff`    | `Staff12345`   |
| Customer | `customer` | `Customer12345`|

Change or delete these before deploying anywhere public.

### Run the backend tests
```bash
cd backend && python manage.py test
```

## Roles
- **Customer** – register/log in, browse available food, cart, checkout, order history, order tracking, profile.
- **Admin** – everything below plus categories, food, tables (full CRUD), customers, dashboard, sales report.
- **Staff (optional role)** – view orders, update order status, update payments, view tables. Create staff users in `/admin` (Django admin) or with `seed_demo`.

Public registration always creates a customer; the role can never be set from the client.

## API
All endpoints are under `/api/`. Authenticated requests send `Authorization: Token <token>`.

| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/register/`, `/login/` | public | Register / log in (returns token + user) |
| POST | `/logout/` | any user | Invalidate token |
| GET/PATCH | `/me/` | any user | Own profile |
| GET | `/categories/` | public | List categories |
| POST/PUT/PATCH/DELETE | `/categories/[:id/]` | admin | Manage categories |
| GET | `/foods/?category=&search=` | public | Customers/guests see only available food |
| GET | `/foods/:id/` | public | Food details |
| POST/PUT/PATCH/DELETE | `/foods/[:id/]` | admin | Manage food (multipart for image) |
| POST | `/foods/:id/toggle_availability/` | admin | Flip availability |
| GET | `/tables/` | admin, staff | List tables |
| POST/PUT/PATCH/DELETE | `/tables/[:id/]` | admin | Manage tables / status |
| GET/DELETE | `/cart/` | customer | View / empty cart (totals computed server-side) |
| POST | `/cart/items/` | customer | Add `{food, quantity}` |
| PATCH/DELETE | `/cart/items/:id/` | customer | Change quantity (≥1) / remove |
| GET | `/orders/` | any user | Customers: own orders. Admin/staff: all (`?status=`) |
| POST | `/orders/` | customer | Place order from the cart `{payment_method, notes}` |
| GET | `/orders/:id/` | owner, admin, staff | Order details |
| PATCH | `/orders/:id/status/` | admin, staff | Update status |
| GET | `/orders/:id/bill/` | owner, admin, staff | Bill |
| POST | `/orders/:id/pay/` | customer | Simulated card / mobile banking payment |
| PATCH | `/orders/:id/payment/` | admin, staff | Set payment method / status (e.g. cash received) |
| GET | `/payments/` | admin, staff | All payments |
| GET | `/customers/` | admin | Customers with order count and spend |
| GET | `/dashboard/` | admin | Dashboard statistics |
| GET | `/reports/sales/?days=30` | admin | Daily sales and top dishes |

## Business rules and where they are enforced
1. Only authenticated customers can place orders → `IsCustomer` permission on `POST /orders/`.
2. Only admins manage categories and food → `IsAdminOrReadOnly`.
3. Unavailable food cannot be ordered → checked when adding to cart **and** again when the order is placed.
4. Customers only see their own orders → `OrderViewSet.get_queryset`.
5. Admins see all orders.
6. Totals are calculated on the backend from database prices; any price/total sent by the client is ignored.
7. `OrderItem` stores `unit_price` and `food_name` at purchase time.
8. Quantities must be 1–50 (serializer validation + model validator).
9. Customers cannot change order status → `IsAdminOrStaff` on the status endpoint.
10. Cancelled orders are excluded from dashboard sales, the sales report and customer "spent" totals.

Order status flow: pending → confirmed → preparing → ready → completed. An order can be cancelled until it is completed
or cancelled; statuses cannot move backwards.

## Notes
- Payments are simulated: card / mobile banking orders can be "paid" with one click by the customer; cash is marked paid by staff.
- Uploaded images are saved to `backend/media/` (git-ignored) and served by Django in development only.
- Switching to PostgreSQL: see the commented block in `backend/config/settings.py`.

## Suggested commit history
`chore: project skeleton` → `feat(auth): custom user, register/login` → `feat(menu): categories and food CRUD` → `feat(tables)` →
`feat(cart)` → `feat(orders): checkout and status` → `feat(billing)` → `feat(dashboard): stats and reports` → `feat(frontend): auth + routing` →
`feat(frontend): customer pages` → `feat(frontend): admin pages` → `test: backend business rules` → `docs: README`.

## Screenshots
Add screenshots of the menu, cart, checkout, order tracking, dashboard and food management to a `screenshots/` folder and link them here.
=======
# tableside_restaurant_management
>>>>>>> 545f8d8959d534b319800ee4f5be001a5023628c
