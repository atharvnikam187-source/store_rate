# StoreRate — Store Rating Platform

A full-stack web application where customers rate registered stores from 1 to 5 stars.
One login system serves three roles — **System Administrator**, **Normal User** and
**Store Owner** — and each role sees a completely different application after signing in.

**Stack:** ExpressJS · MySQL · ReactJS

---

## Quick look (no setup needed)

Open **`StoreRate-Live-Demo.html`** by double-clicking it. It is a single self-contained
file that runs the entire interface in your browser with sample data — no Node, no MySQL,
no internet. Use it to see the product in 30 seconds before setting anything up.

> Every button on the login screen signs you straight in as one of the three roles.

---

## Screenshots

| Login — one screen, three roles | Administrator dashboard |
|---|---|
| ![Login](screenshots/01-login.png) | ![Admin dashboard](screenshots/02-admin-dashboard.png) |

| Normal User — browse, search and rate | Store Owner dashboard |
|---|---|
| ![Browse stores](screenshots/05-user-browse-stores.png) | ![Owner dashboard](screenshots/06-owner-dashboard.png) |

| Admin — stores listing | Admin — users listing with filters |
|---|---|
| ![Stores](screenshots/03-admin-stores.png) | ![Users](screenshots/04-admin-users.png) |

---

## Running the real application

### 1. Prerequisites

- Node.js 18 or newer
- MySQL 8 (or MariaDB 10.5+)

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # then edit .env with your MySQL password
npm run migrate             # creates the database, tables, indexes and the view
npm run seed                # loads demo users, stores and ratings
npm run dev                 # API on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                 # app on http://localhost:5173
```

Vite proxies `/api` to `http://localhost:5000`, so nothing else needs configuring.

### 4. Sign in

All seeded accounts use the password **`Admin@123`**.

| Role | Email |
|---|---|
| System Administrator | `admin@storerate.com` |
| Normal User | `vikram.user@storerate.com` |
| Store Owner | `rajesh.owner@storerate.com` |

---

## What each role can do

### System Administrator
- Dashboard with total users, total stores and total ratings, plus the platform-wide
  rating average, the rating distribution and the top five stores.
- Add stores, normal users, admin users and store owners.
- Store list showing Name, Email, Address, Owner and Rating.
- User list showing Name, Email, Address and Role — a Store Owner row also shows the
  average rating of the store they own.
- Filter every listing by Name, Email, Address and Role.
- View full details of any user in a modal.
- Log out.

### Normal User
- Sign up, log in, update password, log out.
- Browse every registered store.
- Search stores by Name and by Address.
- Each row shows the store name, address, overall rating and *their own* rating.
- Submit a rating by clicking the stars — click again to modify it.

### Store Owner
- Log in, update password, log out.
- Dashboard with the store's average rating, total ratings, 5-star count and a
  "needs attention" count of 1–2 star ratings.
- Rating breakdown chart.
- Full list of the customers who rated the store, with their rating.

---

## Form validation rules

Enforced **twice** — instantly in React for good UX, and again in Express because the
client can never be trusted.

| Field | Rule |
|---|---|
| Name | 20–60 characters |
| Address | Max 400 characters |
| Password | 8–16 characters, at least one uppercase letter and one special character |
| Email | Standard email format |
| Rating | Integer between 1 and 5 (also enforced by a `CHECK` constraint in MySQL) |

---

## Database design

Three tables, third normal form, no duplicated data.

```
users                         stores                        ratings
-----                         ------                        -------
id            PK              id            PK              id           PK
name          VARCHAR(60)     name          VARCHAR(60)     user_id      FK -> users.id
email         UNIQUE          email         UNIQUE          store_id     FK -> stores.id
password_hash                 address       VARCHAR(400)    rating       TINYINT 1..5
address       VARCHAR(400)    owner_id      FK -> users.id  UNIQUE(user_id, store_id)
role          ENUM(ADMIN, USER, OWNER)
```

Three decisions worth pointing out:

1. **The average rating is never stored.** It is always computed with `AVG(rating)`.
   A stored average is a second copy of the truth, and second copies drift.
2. **`UNIQUE (user_id, store_id)`** makes "one rating per user per store" a database
   guarantee, not just an application rule. Submitting and modifying a rating are then
   the same operation — a single `INSERT ... ON DUPLICATE KEY UPDATE`, which is atomic
   and has no check-then-write race condition.
3. **Indexes on every filterable and sortable column** (`name`, `email`, `role`,
   `store_id`, `owner_id`), because those are exactly the columns the listing screens hit.

A convenience view, `store_ratings_view`, exposes each store with its live average.

---

## API reference

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Sign up (always creates a Normal User) |
| POST | `/api/auth/login` | Public | Single login for all roles |
| GET | `/api/auth/me` | Any | Restore session on page refresh |
| PATCH | `/api/auth/password` | Any | Update own password |
| GET | `/api/dashboard/admin` | Admin | Counts, distribution, top stores |
| GET | `/api/users` | Admin | List users — filter + sort |
| GET | `/api/users/:id` | Admin | One user's full details |
| GET | `/api/users/owners` | Admin | Store Owner accounts (for the store form) |
| POST | `/api/users` | Admin | Create user of any role |
| GET | `/api/stores` | Any | List stores with average + my rating |
| POST | `/api/stores` | Admin | Create a store |
| GET | `/api/stores/my-store` | Owner | Owner dashboard data |
| PUT | `/api/ratings/:storeId` | User | Submit **or** modify a rating |
| DELETE | `/api/ratings/:storeId` | User | Remove own rating |

---

## Security

- Passwords hashed with **bcrypt** (10 rounds) — never stored or logged in plain text.
- **JWT** authentication; the token is verified *and* the user re-loaded from the
  database on every request, so a deleted or role-changed account loses access instantly.
- **Role guards** on the server (`authorize('ADMIN')`), not only in the React router.
  Hiding a button is not security.
- Every query uses **parameterised statements**; sort columns come from a
  whitelist, so `?sortBy=` can never be used for SQL injection.
- `helmet` security headers, CORS locked to the frontend origin, and rate limiting on
  the auth routes.
- Login returns the same message for "unknown email" and "wrong password", so the form
  can't be used to enumerate registered emails.

---

## Project structure

```
storerate/
├── StoreRate-Live-Demo.html   ← single-file offline demo
├── backend/
│   ├── db/schema.sql          ← full MySQL schema
│   └── src/
│       ├── config/db.js       ← connection pool
│       ├── middleware/        ← auth, roles, error handling
│       ├── controllers/       ← auth, users, stores, ratings, dashboard
│       ├── routes/            ← route definitions + validation chains
│       ├── scripts/           ← migrate.js, seed.js
│       ├── utils/validators.js← every validation rule, defined once
│       ├── app.js
│       └── server.js
├── frontend/
│   └── src/
│       ├── api/client.js      ← axios instance + JWT interceptors
│       ├── context/           ← AuthContext
│       ├── components/        ← Navbar, ProtectedRoute, StarRating, SortableTable, ui
│       ├── pages/             ← one page per screen
│       ├── styles/index.css   ← design system (tokens → components)
│       └── App.jsx            ← routes and role guards
└── demo/                      ← source + build script for the offline demo
```

---

## Notes

- Tables sort ascending/descending on every key column — click a header to toggle.
- Filter inputs are debounced (300 ms) so typing doesn't fire a request per keystroke.
- The charts are pure CSS — no charting library, nothing extra to load.
- The offline demo and the React app share the exact same stylesheet, so what you see
  in the demo is what the real app looks like.
