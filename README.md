# Footprint Logger Platform

Web app for tracking daily CO₂-related activities, viewing summaries, and comparing to a community average. **Client:** Vite + React (JavaScript). **Server:** Express + MongoDB.

**GitHub:** [https://github.com/phathutshedzonetshiheni-pixel/Footprint-Logger-Platform](https://github.com/phathutshedzonetshiheni-pixel/Footprint-Logger-Platform)

**Project root:** use the `footprint-logger-platform` folder (monorepo). An older standalone `footprint-logger-client` copy may still exist elsewhere; prefer this repository for submission.

## Prerequisites

- Node.js 18+ (20+ recommended)
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

## Quick start

1. **Install dependencies** (from repo root):

   ```bash
   npm run install:all
   npm install
   ```

2. **Server environment** — copy `server/.env.example` to `server/.env` and set:

   - `MONGODB_URI` — connection string
   - `JWT_SECRET` — long random string for signing tokens
   - `CLIENT_ORIGIN` — `http://localhost:5173` for local dev
   - `PORT` — optional, default `5000`

3. **Run both apps** (one terminal):

   ```bash
   npm run dev
   ```

   Or run separately:

   ```bash
   cd server && npm run dev
   cd client && npm run dev
   ```

4. Open **http://localhost:5173**. API requests to `/api` are proxied to the server in development.

## Project layout

| Path | Role |
|------|------|
| `client/` | Vite + React SPA |
| `server/` | Express REST API + Mongoose |

## Production notes

- Build the client: `npm run build --prefix client`
- Serve static files from your host or CDN; set `CLIENT_ORIGIN` to your real frontend URL and configure CORS.
- Use a strong `JWT_SECRET` and HTTPS so httpOnly cookies stay secure.

## Troubleshooting

- **MongoDB connection errors:** Ensure `mongod` is running locally or your Atlas IP allowlist includes your machine. `MONGODB_URI` must be a valid connection string.
- **401 on every request:** Clear site cookies for `localhost`, confirm you are calling the API with `credentials: 'include'` (the app does this by default), and that `CLIENT_ORIGIN` matches the exact Vite dev URL (`http://localhost:5173`).
- **CORS errors:** `CLIENT_ORIGIN` must match the browser origin (scheme + host + port). No trailing slash.

## Features (capstone)

- Activity logging with preset and custom entries, category filters, charts, `localStorage` for guests
- Registration / login; JWT in httpOnly cookie
- Dashboard: totals, weekly view, streak, community comparison
- Insights: top categories, tips, weekly reduction goal progress
