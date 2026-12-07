# JK Hotel Booking

## Website (`frontend/`)

The public **JK Residency** website (Hyerpet, Chirala): Next.js 16 App Router, React 19, Tailwind CSS v4
and shadcn/ui. Pages: home, a details page per room (`/rooms/[slug]`), the booking request flow
(`/booking`, `/booking/success`, `/booking/status`), plus 404 and error pages. Booking requests are
stored by the site's own API routes with Prisma (SQLite locally).

```bash
cd frontend
npm install                 # also runs `prisma generate`
cp .env.example .env        # sets DATABASE_URL="file:./prisma/dev.db"
npm run db:migrate          # create/upgrade the database
npm run db:seed             # add the four room categories
npm run dev                 # http://localhost:3000
npm run build && npm start
npm run lint && npm run typecheck
```

### Booking requests

Rates are "on enquiry", so guests send a **request** and the hotel confirms by phone or WhatsApp.
There is no payment and no instant confirmation, and there are no admin pages yet.

| Route | What it does |
| ----- | ------------ |
| `/booking` | Request form: room, dates, rooms (1–5), adults (1–10), children (0–6), name, mobile, email, notes. Prefilled from `?room=&checkIn=&checkOut=&rooms=&adults=&children=` |
| `POST /api/bookings` | Re-validates, saves as `PENDING`, returns `{ reference }` (e.g. `JK-2026-0001`). Honeypot field + 5 accepted requests per hour per IP |
| `/booking/success?ref=` | Reference, stay summary (from this browser only), Call / WhatsApp / Home buttons |
| `/booking/status` + `POST /api/bookings/status` | Guest enters reference **and** mobile number; nothing is shown unless both match. 20 lookups per hour per IP |

Business rules live in `frontend/src/lib/booking/` (limits, statuses and their labels, Zod schema, nights,
reference format) so a future admin panel can reuse them. Database access goes through
`frontend/src/lib/server/booking-repository.ts` only.

**Migrations and seeding**

- Change `frontend/prisma/schema.prisma`, then run `npm run db:migrate` (creates a migration in
  `prisma/migrations/` and regenerates the client). Commit the migration folder.
- Production: `npm run db:deploy` applies committed migrations without prompting.
- `npm run db:seed` upserts the four rooms; it is safe to re-run. Room `capacity` and `totalUnits`
  are placeholders until the hotel confirms them; they are not enforced yet.
- `npm run db:studio` opens Prisma Studio to view requests and change their status by hand.

**Optional alerts to the hotel** (set in `frontend/.env`; each is skipped when unset):
`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`, or `RESEND_API_KEY` + `NOTIFY_EMAIL_TO` + `NOTIFY_EMAIL_FROM`.
`NEXT_PUBLIC_HOTEL_WHATSAPP` sets the number used by the WhatsApp buttons (digits, with country code).

**Switching databases**

- Postgres: set `provider = "postgresql"` in `schema.prisma`, install `@prisma/adapter-pg`, use `PrismaPg`
  in `src/lib/server/prisma-client.ts`, point `DATABASE_URL` at the server and run `npm run db:migrate`.
- MongoDB: Prisma 7 does not support MongoDB. Write a new `BookingRepository` (same three methods) with the
  `mongodb` driver or Mongoose, and return it from `getBookingRepository()`. The pages and API routes stay
  unchanged. Keep a unique index on `reference`.

The rate limiter keeps its counters in memory, which suits one server process. With several instances,
move the counters to Redis or the database.

- Page content lives in `frontend/src/components/HomePage.tsx`; the design in `frontend/src/styles.css`.
- Images are in `frontend/src/assets/`. The room images are AI-generated illustrations and are labelled
  as such on the page; the entrance and exterior photos come from the local business listing.
- "Check availability" and the room cards' "Book now" open `/booking` with the guest's choices filled in.
- `NEXT_PUBLIC_API_URL` in `frontend/.env.*` is not used by the website.

## Booking API (`backend/`, optional, not used by the website)

A separate booking API on the **MERN** stack, written in **TypeScript**. The website does not call it.

- **M**ongoDB + Mongoose: database
- **E**xpress 5: REST API (`backend/`)
- **N**ode.js: runtime

### API features

- Sign up and log in with JWT (bcrypt-hashed passwords)
- Browse rooms and filter them by type, number of guests and max price
- Room page with a booking form that shows the price as you pick dates
- Bookings are checked against existing ones, so the same room can't be double-booked
- "My bookings" page where guests can cancel a booking
- Admin endpoints: confirm or cancel bookings, add, hide or delete rooms
- Request bodies checked with Zod, plus helmet, CORS and one central error handler

The website has no pages for these yet. The seed script's sample rooms and prices are placeholders,
not JK Residency's real rooms or rates.

## Project structure

```
jk-hotel-booking/
├── backend/                 Express + TypeScript API
│   └── src/
│       ├── config/          env + MongoDB connection
│       ├── models/          User, Room, Booking (Mongoose)
│       ├── controllers/     route handlers
│       ├── routes/          /api/auth, /api/rooms, /api/bookings
│       ├── middleware/      auth (protect/adminOnly), error handler
│       ├── app.ts           Express app
│       ├── index.ts         server entry
│       └── seed.ts          sample data
├── frontend/                Next.js + TypeScript website
│   ├── public/              robots.txt
│   └── src/
│       ├── app/             layout, home page, 404, error pages, icon.svg
│       ├── assets/          hotel and room images
│       ├── components/      HomePage + shadcn/ui components (ui/)
│       ├── hooks/, lib/     shared hooks and the cn() helper
│       └── styles.css       Tailwind v4 theme and site styles
└── docker-compose.yml       optional local MongoDB
```

## Getting started

**What you need:** Node.js 20 or newer, and MongoDB. You can use a local install, `docker compose up -d`, or a free MongoDB Atlas cluster.

```bash
# 1. Install dependencies (root + backend + frontend)
npm run install:all

# 2. Set up environment files
#    backend/.env         (copy from backend/.env.example; set MONGO_URI and JWT_SECRET)

# 3. Load sample rooms and users
npm run seed

# 4. Start both apps
npm run dev
```

- Frontend: http://localhost:3000
- API: http://localhost:5000/api (health check at `/api/health`)

**Demo accounts** (created by the seed script):

| Role  | Email             | Password |
| ----- | ----------------- | -------- |
| Admin | admin@jkhotel.com | admin123 |
| Guest | guest@jkhotel.com | guest123 |

## API reference

| Method | Endpoint                       | Access | Description                      |
| ------ | ------------------------------ | ------ | -------------------------------- |
| POST   | `/api/auth/register`           | Public | Create an account                |
| POST   | `/api/auth/login`              | Public | Log in and get a JWT             |
| GET    | `/api/auth/me`                 | User   | Current user                     |
| GET    | `/api/rooms`                   | Public | List rooms (`type`, `guests`, `minPrice`, `maxPrice`, `limit`) |
| GET    | `/api/rooms/:id`               | Public | Room details                     |
| GET    | `/api/rooms/:id/availability`  | Public | `?checkIn=&checkOut=`            |
| POST   | `/api/rooms`                   | Admin  | Create a room                    |
| PUT    | `/api/rooms/:id`               | Admin  | Update a room                    |
| DELETE | `/api/rooms/:id`               | Admin  | Delete a room                    |
| POST   | `/api/bookings`                | User   | Book a room                      |
| GET    | `/api/bookings/me`             | User   | My bookings                      |
| PATCH  | `/api/bookings/:id/cancel`     | User   | Cancel my booking                |
| GET    | `/api/bookings`                | Admin  | All bookings                     |
| PATCH  | `/api/bookings/:id/status`     | Admin  | Set status (pending, confirmed, cancelled) |

Send the token as `Authorization: Bearer <token>`.

## Scripts

| Where     | Command          | What it does                          |
| --------- | ---------------- | ------------------------------------- |
| root      | `npm run dev`    | Run the API and the web app together  |
| root      | `npm run build`  | Build both apps                       |
| root      | `npm run seed`   | Reset the database to the sample data |
| backend   | `npm run dev`    | API with hot reload (tsx)             |
| backend   | `npm start`      | Run the compiled API from `dist/`     |
| frontend  | `npm run dev`    | Next.js dev server                    |
