# JK Hotel Booking

## Website (`frontend/`)

The public **JK Residency** website (Hyerpet, Chirala): Next.js 16 App Router, React 19, Tailwind CSS v4
and shadcn/ui. It is a one-page site (header, hero, date search, about, rooms & suites, services,
gallery, listing rating, contact, footer) plus 404 and error pages. It needs no backend or database.

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

- Page content lives in `frontend/src/components/HomePage.tsx`; the design in `frontend/src/styles.css`.
- Images are in `frontend/src/assets/`. The room images are AI-generated illustrations and are labelled
  as such on the page; the entrance and exterior photos come from the local business listing.
- "Check availability" validates the dates and asks guests to call: no room inventory is published online.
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
