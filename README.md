<div align="center">

# 🍽️ Tableside – Restaurant Management System

**A full-stack web app for running a restaurant: customers order online, staff run the kitchen, admins see the whole business.**

![Django](https://img.shields.io/badge/Django-5-092E20?logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/Django%20REST%20Framework-API-A30000)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![SQLite](https://img.shields.io/badge/Database-SQLite%20%7C%20PostgreSQL-003B57?logo=sqlite&logoColor=white)

<img src="screenshots/home.png" alt="Tableside home page" width="860">

</div>

---

## 📖 About the project

Tableside is a restaurant management system built as the Module 31 assignment of the Ostad Python course. Customers can browse the menu, fill a cart, place an order and follow its progress. Restaurant staff and admins manage the menu, tables, orders, payments and see sales reports on a dashboard.

The backend is a **Django + Django REST Framework** API with token authentication and role-based permissions. The frontend is a **React** single-page app that talks to that API.

**Author:** Md Yeamin Hossain Fuhad

---

## ✨ Features

### 👤 Customer
- Register, log in and log out (passwords are hashed)
- Browse the menu, filter by category, search dishes, view dish details
- Shopping cart with quantity controls and automatic subtotal / total
- Checkout with a payment method (Cash, Card, Mobile Banking)
- Order history, live order tracking (status steps) and a printable bill
- Edit profile

### 🧑‍🍳 Staff *(optional role)*
- View all incoming orders and move them through preparing → ready → completed
- Update payment status (e.g. mark cash as received)
- View restaurant tables

### 🛠️ Admin / Manager
- Dashboard: total food items, categories, customers, orders, today's orders, total sales, recent orders
- Full CRUD for **categories**, **food items** (with image upload and availability switch) and **tables**
- View all orders, update order status, manage payments
- Customer list with order count and total spent; enable / disable accounts
- Sales report: daily sales chart and top-selling dishes

---

## 🖼️ Screenshots

### Public pages
| Home | Menu |
|:---:|:---:|
| <img src="screenshots/home.png" width="420"> | <img src="screenshots/customer_menu.png" width="420"> |

| Log in | Sign up |
|:---:|:---:|
| <img src="screenshots/login.png" width="420"> | <img src="screenshots/signup.png" width="420"> |

### Customer
| Cart | Checkout |
|:---:|:---:|
| <img src="screenshots/customer_cart.png" width="420"> | <img src="screenshots/customer_checkout.png" width="420"> |

| My orders | Order details & tracking |
|:---:|:---:|
| <img src="screenshots/customer_order.png" width="420"> | <img src="screenshots/customer_order_details.png" width="420"> |

| Profile |
|:---:|
| <img src="screenshots/customer_profile.png" width="420"> |

### Admin
| Dashboard | Sales report |
|:---:|:---:|
| <img src="screenshots/admin_dashboard.png" width="420"> | <img src="screenshots/admin_sales_report.png" width="420"> |

| Categories | Add category |
|:---:|:---:|
| <img src="screenshots/admin_category.png" width="420"> | <img src="screenshots/admin_categogy_add.png" width="420"> |

| Food items | Edit food item |
|:---:|:---:|
| <img src="screenshots/admin_food_items.png" width="420"> | <img src="screenshots/admin_food_items_edit.png" width="420"> |

| Tables | Add table |
|:---:|:---:|
| <img src="screenshots/admin_tables.png" width="420"> | <img src="screenshots/admin_tables_add.png" width="420"> |

| Orders | Order details (status & payment) |
|:---:|:---:|
| <img src="screenshots/admin_order.png" width="420"> | <img src="screenshots/admin_order_details.png" width="420"> |

| Payments | Customers |
|:---:|:---:|
| <img src="screenshots/admin_payments.png" width="420"> | <img src="screenshots/admin_customer.png" width="420"> |

### Staff
| Orders | Payments | Tables |
|:---:|:---:|:---:|
| <img src="screenshots/staff_order.png" width="280"> | <img src="screenshots/staff_payment.png" width="280"> | <img src="screenshots/staff_table.png" width="280"> |

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Backend | Python, Django 5, Django REST Framework, Token authentication |
| Database | SQLite (default), PostgreSQL-ready |
| Frontend | React 18, React Router DOM, Axios, Vite |
| Styling | Plain CSS (responsive) |
| Testing | Django `APITestCase` |

---

## 📁 Project structure

```
tableside_restaurant_management/
├── backend/
│   ├── config/            # Django settings, root URLs
│   ├── accounts/          # Custom user (roles), auth, permissions, customers API
│   ├── restaurant/        # Menu, tables, cart, orders, payments, dashboard, reports
│   │   └── management/commands/seed_demo.py   # demo data
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/    # Navbar, ProtectedRoute, AdminLayout, shared UI
│       ├── context/       # AuthContext, CartContext
│       └── pages/         # customer/ and admin/ pages
├── screenshots/
└── README.md
```

---

## 🚀 Getting started

**Requirements:** Python 3.10+, Node.js 18+ (LTS) and Git.

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/tableside_restaurant_management.git
cd tableside_restaurant_management
```

### 2. Backend (Django API)

<details open>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```
If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` once.
You can also skip activation and call the environment directly: `venv\Scripts\python.exe manage.py runserver`.
</details>

<details>
<summary><b>macOS / Linux</b></summary>

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```
</details>

Open `.env` and set `DJANGO_SECRET_KEY` to a long random string. **Never commit `.env`.**
The API runs at **http://localhost:8000/api/**.

### 3. Frontend (React app)
Open a **second** terminal:
```bash
cd frontend
npm install
npm run dev
```
The app runs at **http://localhost:5173**. If your API uses a different address, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

### 4. Demo accounts
`seed_demo` creates these accounts, plus sample categories, dishes (with pictures) and tables:

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin12345` |
| Staff | `staff` | `Staff12345` |
| Customer | `customer` | `Customer12345` |

> Change or delete these accounts before deploying anywhere public.
> To create your own admin: `python manage.py createsuperuser` (superusers automatically get the admin role).

### 5. Run the tests
```bash
cd backend
python manage.py test
```

---

## 🔐 Roles and access

| Area | Guest | Customer | Staff | Admin |
|---|:---:|:---:|:---:|:---:|
| View menu (available food only) | ✅ | ✅ | ✅ (all food) | ✅ (all food) |
| Cart, checkout, own orders | ❌ | ✅ | ❌ | ❌ |
| View all orders, update status | ❌ | ❌ | ✅ | ✅ |
| Update payments | ❌ | ❌ | ✅ | ✅ |
| Manage categories, food, tables | ❌ | ❌ | ❌ | ✅ |
| Customers, dashboard, sales report | ❌ | ❌ | ❌ | ✅ |

Public registration always creates a **customer**. The role can never be chosen from the client.

---

## 🔌 API reference

All endpoints live under `/api/`. Authenticated requests send `Authorization: Token <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/register/`, `/login/` | Public | Register / log in (returns token + user) |
| POST | `/logout/` | Any user | Invalidate token |
| GET, PATCH | `/me/` | Any user | Own profile |
| GET | `/categories/` | Public | List categories |
| POST, PUT, PATCH, DELETE | `/categories/[:id/]` | Admin | Manage categories |
| GET | `/foods/?category=&search=` | Public | List food (guests / customers see available only) |
| GET | `/foods/:id/` | Public | Food details |
| POST, PUT, PATCH, DELETE | `/foods/[:id/]` | Admin | Manage food (multipart for image) |
| POST | `/foods/:id/toggle_availability/` | Admin | Flip availability |
| GET | `/tables/` | Admin, Staff | List tables |
| POST, PUT, PATCH, DELETE | `/tables/[:id/]` | Admin | Manage tables and status |
| GET, DELETE | `/cart/` | Customer | View / empty cart |
| POST | `/cart/items/` | Customer | Add `{food, quantity}` |
| PATCH, DELETE | `/cart/items/:id/` | Customer | Change quantity / remove item |
| GET | `/orders/` | Authenticated | Customers: own orders · Admin/Staff: all (`?status=`) |
| POST | `/orders/` | Customer | Place an order from the cart |
| GET | `/orders/:id/` | Owner, Admin, Staff | Order details |
| PATCH | `/orders/:id/status/` | Admin, Staff | Update order status |
| GET | `/orders/:id/bill/` | Owner, Admin, Staff | Bill |
| POST | `/orders/:id/pay/` | Customer | Simulated card / mobile payment |
| PATCH | `/orders/:id/payment/` | Admin, Staff | Set payment method / status |
| GET | `/payments/` | Admin, Staff | All payments |
| GET | `/customers/` | Admin | Customers with order count and spend |
| GET | `/dashboard/` | Admin | Dashboard statistics |
| GET | `/reports/sales/?days=30` | Admin | Daily sales and top dishes |

---

## 📏 Business rules

| # | Rule | Where it is enforced |
|---|---|---|
| 1 | Only authenticated customers can place orders | `IsCustomer` permission on `POST /orders/` |
| 2 | Only admins manage categories and menu items | `IsAdminOrReadOnly` |
| 3 | Unavailable food cannot be ordered | Checked when adding to cart **and** when placing the order |
| 4 | Customers see only their own orders | `OrderViewSet.get_queryset` |
| 5 | Admins see all orders | Same queryset, role-based |
| 6 | Totals are calculated on the backend | Order creation ignores any client price or total |
| 7 | Prices are stored at purchase time | `OrderItem.unit_price` and `food_name` snapshot |
| 8 | Quantities must be greater than zero | Serializer validation + model validator |
| 9 | Customers cannot change order status | `IsAdminOrStaff` on the status endpoint |
| 10 | Cancelled orders are not sales | Excluded from dashboard, sales report and customer totals |

**Order status flow:** Pending → Confirmed → Preparing → Ready → Completed. An order can be cancelled until it is completed or cancelled, and statuses never move backwards.

**Payments are simulated.** Card and Mobile Banking orders are paid with one click by the customer. Cash is marked as paid by staff or admin.

---

## 🗄️ Database models

`User` · `Category` · `FoodItem` · `RestaurantTable` · `Cart` · `CartItem` · `Order` · `OrderItem` · `Payment`

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| `source` is not recognized (Windows) | Use `venv\Scripts\Activate.ps1` instead of `source venv/bin/activate` |
| `No module named 'django'` | Activate the virtual environment, then run `pip install -r requirements.txt` |
| `cd frontend` fails from `backend` | Go up first: `cd ..\frontend` |
| Frontend shows "Cannot reach the server" | Make sure the backend is running on port 8000 |
| Images don't load | Run `python manage.py seed_demo` again (it adds pictures to dishes that have none) |

---

## 🔒 Security notes
- Secrets live in `backend/.env` (git-ignored). Only `.env.example` is committed.
- Passwords are hashed with Django's password hashers.
- Prices and totals are never trusted from the frontend.
- Set `DJANGO_DEBUG=False` and a strong `DJANGO_SECRET_KEY` in production.

---

## 👨‍💻 Author

**Md Yeamin Hossain Fuhad**
Ostad – Python Batch 10, Module 31 Assignment

---

<div align="center">Made with Django, React and a lot of coffee ☕</div>
