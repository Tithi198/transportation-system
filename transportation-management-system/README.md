# Transportation Management System (MERN)

Dispatch, fleet tracking and booking workflows with role-based views (dispatcher, driver, customer). Responsive from phone to desktop.

## Run (from this folder, Node 18+)
```bash
npm run setup     # once: installs root, server and client packages
npm run dev       # starts API (:5000) and web app (:5173)
```
Open http://localhost:5173

- **Database:** uses a local MongoDB if one is running (or set `MONGO_URI` in `server/.env`, see `.env.example`). If none is found, it starts a temporary in-memory database automatically (the first run downloads it once; data resets when you stop the server).
- **Sample data** is created on an empty database. `npm run seed` wipes and recreates it.

## Logins (password `password123`)
dispatcher@tms.com, driver@tms.com, driver2@tms.com, customer@tms.com

## Flow
Customer books a trip, then dispatcher assigns a driver, then driver starts the trip. The truck moves on the map every 3 seconds until the driver marks it delivered.

## REST API
| Method | Path | Role | Purpose |
|---|---|---|---|
| POST | /api/auth/register, /api/auth/login | public | JWT auth |
| GET | /api/me | any | current user |
| GET | /api/trips?status=&q= | any (scoped by role) | list and filter trips |
| POST | /api/trips | customer, dispatcher | book a trip |
| PATCH | /api/trips/:id/assign | dispatcher | assign driver and vehicle |
| PATCH | /api/trips/:id/status | driver, dispatcher | start / deliver |
| GET | /api/stats | any | status counts |
| GET | /api/vehicles, /api/drivers | dispatcher | fleet and driver lists |
| POST | /api/vehicles/:id/location | driver | optional GPS update |
