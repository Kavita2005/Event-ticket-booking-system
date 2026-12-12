# Stubs: Event Ticket Booking System

A full-stack application for browsing events, booking and cancelling tickets, and managing the
event catalogue.

- **Backend:** Node.js, TypeScript, Express 5, SQLite (built into Node), JWT, Zod
- **Frontend:** React, TypeScript, Vite, Tailwind CSS 4, React Router
- **Tests:** Vitest, Supertest, React Testing Library (84 backend + 20 frontend tests, see the
  [test report](docs/test-report.md))

## Running it locally

You need Node.js 22.13 or newer. Node 22 prints an "SQLite is an experimental feature"
warning at startup; it is harmless.

**1. Backend** (http://localhost:4000)

```bash
cd backend
npm install
cp .env.example .env    # then set JWT_SECRET and the admin email and password
npm run seed            # creates the admin account and demo events
npm run dev
```

**2. Frontend** (http://localhost:5173), in a second terminal

```bash
cd frontend
npm install
npm run dev
```

The dev server forwards `/api` to port 4000 (set `API_URL` to change it).

Registration always creates a regular user. To use the admin screens, log in with the
`ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`.

**Tests and type checks**

```bash
npm test                 # in backend/ or frontend/
npm run test:coverage
npm run build
```

## API

All routes except register and login need `Authorization: Bearer <token>`.

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/register` | `{ name, email, password }` (password 8+ characters) |
| POST | `/api/auth/login` | `{ email, password }` |
| GET | `/api/events` | Upcoming events, soonest first |
| GET | `/api/events/search` | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin; send only the fields to change |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin; `{ seats }` |
| POST | `/api/events/:id/book` | `{ tickets }` |
| GET | `/api/bookings/me` | Caller's bookings, newest first |
| POST | `/api/bookings/:id/cancel` | Only the user who booked |

Event body:

```json
{ "code": "ROCK-01", "name": "Monsoon Rock Night", "venue": "Phoenix Arena",
  "category": "concert", "startsAt": "2027-02-01T18:00:00+05:30",
  "ticketPrice": 499.5, "seatsAvailable": 100 }
```

Categories: `concert`, `conference`, `sports`, `theatre`, `other`.
Errors are returned as `{ "error": "message" }` with status 400, 401, 403, 404 or 409.

## Design

```
routes (HTTP + validation) -> services (business rules) -> repositories (SQL) -> SQLite
```

`backend/src/app.ts` is the only place that wires these together, and it takes the database and the
clock as arguments, so time-based rules are tested without waiting or mocking globals.

Decisions worth knowing about:

- **No overselling:** seats are taken with a single conditional `UPDATE`, inside the same
  transaction that records the booking.
- **Money** is stored as whole paise, and each booking keeps the total paid at the time.
- **Event codes** are stored upper-cased, so uniqueness ignores case.
- **Deleting an event** is a soft delete, so booking history survives. Bookings for an event that
  has not started are cancelled; its code becomes free again.
- **Search** returns upcoming events unless a date range is given.
- **Dates without a time** in `from`/`to` mean whole days in UTC. The web app sends exact instants
  based on the viewer's local days.

## Known limitations

- The admin screen lists upcoming events only.
- There is no rate limiting on login, no refresh tokens, and no pagination.
- The token is kept in `localStorage`; an httpOnly cookie would be safer against script injection.
- Not deployed.

## Screenshots

| Events | Booking |
| --- | --- |
| ![Events](docs/screenshots/02-events.png) | ![Booking](docs/screenshots/03-book.png) |

| Search | My bookings |
| --- | --- |
| ![Search](docs/screenshots/04-search.png) | ![My bookings](docs/screenshots/05-my-bookings.png) |

| Manage events | Add event |
| --- | --- |
| ![Manage](docs/screenshots/06-admin.png) | ![Add event](docs/screenshots/07-admin-add-event.png) |

| Login | Mobile |
| --- | --- |
| ![Login](docs/screenshots/01-login.png) | <img src="docs/screenshots/08-mobile.png" alt="Mobile" width="260"> |

## My AI Usage

### Which tool

Claude (Anthropic).

### How I used it

I gave Claude the assessment brief and asked it to make the project. In that session Claude:

- chose the stack and designed the architecture, API and data model;
- wrote the tests and the implementation, backend and frontend;
- made the design decisions listed above where the brief did not specify behaviour;
- created the commits, the screenshots, the test report and this README.

Commits are co-authored `Claude <noreply@anthropic.com>`. The backend history shows a failing
`test:` commit before each `feat:` commit. Claude wrote both halves, minutes apart. The frontend
tests were committed (failing) as one batch before the screens were written.

### Reflection

_To be written by me, in my own words, after reviewing the code: what I checked, what I changed,
what I would do differently, and how working with AI affected my workflow._

Chat history is in [`prompts/`](prompts/).
