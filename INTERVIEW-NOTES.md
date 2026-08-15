# Interview notes — how to present and defend this project

Everything below is written so you can say it in your own words. Read it once,
then practise the 60-second pitch out loud twice. That is usually enough.

---

## 1. The 60-second pitch

> "StoreRate is a store rating platform. Customers rate stores from 1 to 5 stars.
> There is one login for everyone, and what you see after logging in depends on your
> role. An **Administrator** manages stores and users and sees platform-wide numbers.
> A **Normal User** browses stores, searches them, and submits or changes their rating.
> A **Store Owner** sees who rated their store and their average score.
>
> The backend is Express with MySQL, the frontend is React. Authentication is JWT with
> bcrypt-hashed passwords, and role checks happen on the server, not just in the UI."

Then open `StoreRate-Live-Demo.html` and click through the three roles. Showing beats telling.

---

## 2. The order to demo it in

1. **Login screen** — point out the three one-click demo logins.
2. **Admin dashboard** — the three required counts are the top tiles; mention the
   distribution chart and top-stores table are extras you added because a dashboard
   with only three numbers isn't very useful.
3. **Admin → Users** — type in a filter, then click a column header to sort. Say:
   *"Every listing supports filtering on Name, Email, Address and Role, and every key
   column sorts both ways."*
4. **Admin → Users → View** on a Store Owner — the spec says a Store Owner's rating
   must appear in their detail view. It does.
5. **Admin → + Add user** — click "Create user" with the form empty to show validation
   firing. Then mention the same rules run again on the server.
6. **Log out → Normal User** — search a store by name, then click stars to rate.
   Click different stars to show modifying works. Point at the average updating live.
7. **Log out → Store Owner** — average rating, breakdown, and the list of raters.
8. **Password page** — available to all three roles, as required.

---

## 3. Design decisions you should be ready to explain

### "Why don't you store the average rating on the stores table?"

Because then the truth exists in two places. If a rating is inserted and the cached
average update fails, the two disagree forever. `AVG(rating)` is computed on read and
can never be stale. If the table ever grew to millions of rows you'd add a summary
table updated by a trigger or a scheduled job — but you'd do that only when measurements
showed you needed it, not upfront.

### "Why a UNIQUE key on (user_id, store_id)?"

The rule is "one rating per user per store". Enforcing that only in JavaScript means two
simultaneous requests can both pass the check and both insert. A unique index makes it
impossible at the database level. It also lets submit and modify be the *same* endpoint —
`INSERT ... ON DUPLICATE KEY UPDATE` — which is atomic.

### "Why one users table instead of three?"

There is one login system, so there is one identity. Role is an attribute of a user, not
a different kind of entity. Three tables would mean three login queries, duplicated email
uniqueness, and a mess the day someone needs two roles.

### "Why JWT and not sessions?"

The API is stateless and the frontend is a separate origin, so a bearer token is the
simpler fit. Note the tradeoff honestly: a JWT can't be revoked before it expires, which
is why `authenticate` re-loads the user from the database on every request — a deleted or
demoted account loses access immediately.

### "You validate on the frontend AND the backend — isn't that duplication?"

Two different jobs. Frontend validation is UX: instant feedback, no round trip. Backend
validation is security: anyone can call the API with curl and skip the UI entirely. Both
sets of rules live in one file each (`utils/validators.js`, `utils/validation.js`) so
there's a single place to change each.

### "How do you stop SQL injection on the sort parameter?"

You can't parameterise a column name. So `sortBy` is checked against a whitelist
(`SORTABLE`) and anything not on the list falls back to the default. Every *value* in
every query is a bound parameter.

### "Why no charting library?"

The charts are a handful of divs and a CSS gradient. Adding a 100 KB dependency for five
horizontal bars would be a worse decision, not a better one.

---

## 4. Likely follow-up questions

**"What would you add with more time?"**
Pagination on the listings (the queries are indexed for it already), edit/delete for
stores and users, a written review alongside the star rating, and unit tests on the
controllers with Jest and Supertest.

**"How does the app scale?"**
Reads are indexed and the aggregation happens in MySQL rather than in Node. The
connection pool caps concurrent connections. The first real bottleneck would be the
`AVG` over a very large ratings table, and the fix is a summary table refreshed
incrementally — but only after profiling shows it's needed.

**"What was the hardest part?"**
An honest answer works better than a rehearsed one. A good one: getting the store list to
return the overall average *and* the current user's own rating in a single query instead
of one query per row — it's done with a `LEFT JOIN ratings mine ON ... AND mine.user_id = ?`.

**"Did you use AI to build this?"**
Answer honestly and confidently: yes, as a tool — and then show that you understand every
decision by explaining one of the items in section 3 without notes. That is what they're
actually testing.

---

## 5. Where each requirement is implemented

| Requirement | File |
|---|---|
| Single login for all roles | `backend/src/controllers/authController.js` → `login` |
| Signup creates a Normal User | same file → `register` |
| Role-based route protection | `backend/src/middleware/auth.js` → `authorize` |
| Admin dashboard counts | `backend/src/controllers/dashboardController.js` |
| Add store / user / admin | `storeController.createStore`, `userController.createUser` |
| Listing filters (name, email, address, role) | `userController.listUsers`, `storeController.listStores` |
| Store Owner rating in user details | `userController.getUser` (the `owner_rating` column) |
| Submit / modify rating | `ratingController.upsertRating` |
| Store search by name and address | `storeController.listStores` + `pages/UserStores.jsx` |
| Owner dashboard | `storeController.myStore` |
| Update password | `authController.updatePassword` |
| Name / address / password / email rules | `backend/src/utils/validators.js` |
| Table sorting both directions | `frontend/src/components/SortableTable.jsx` |

---

## 6. Before you send it

- [ ] Run through the demo file once on your own laptop and check every screen loads.
- [ ] Put the project on GitHub with a clear repo name and this README as the landing page.
- [ ] In the repo description write: *"Full-stack store rating platform — Express, MySQL, React"*.
- [ ] Attach or link `StoreRate-Live-Demo.html` so the reviewer can see it without any setup.
- [ ] Never commit your real `.env` — only `.env.example`. A committed database password
      is the fastest way to fail a code review.
