# Footprint Logger Platform

Web app for tracking daily CO₂-related activities, viewing summaries, and comparing to a community average. **Client:** Vite + React (JavaScript). **Server:** Express + MongoDB.

**GitHub:** [https://github.com/phathutshedzonetshiheni-pixel/Footprint-Logger-Platform](https://github.com/phathutshedzonetshiheni-pixel/Footprint-Logger-Platform)

**Project root:** use the `footprint-logger-platform` folder (monorepo)

## Screenshots

UI from local development (Vite dev server, dark theme). Each image matches a **frontend route** you can open in the browser.

### Home (`/`)

**Signed out** — landing page with sign up and log in.

![Home page while signed out](docs/screenshots/home-guest.png)

**Signed in** — same page with dashboard navigation and primary actions.

![Home page while signed in](docs/screenshots/home-signed-in.png)

### Sign in (`/login`) and Create account (`/register`)

JWT auth uses an httpOnly cookie after a successful request.

![Log in — email and password](docs/screenshots/login.png)

![Create account — name, email, and password](docs/screenshots/register.png)

### Log activity (`/log`)

Preset “quick add” cards, custom entry form, entry list with running total, and category chart.

![Log activity — quick add and custom entry](docs/screenshots/log-quick-add.png)

![Log activity — your entries and running total](docs/screenshots/log-entries.png)

![Log activity — entries and visual summary](docs/screenshots/log-visual-summary.png)

### Insights (`/insights`)

Highest-emission categories, tips, and weekly goal progress (example with saved logs).

![Insights page](docs/screenshots/insights.png)

### Dashboard (`/dashboard`)

Signed-in view: **summary cards** (all-time total, this week vs last week, day streak), **community comparison** (last seven days), **this week by day** bar chart, **all-time mix** doughnut by category, and **recent logs**.

![Dashboard — totals, community comparison, weekly bar chart, and category mix](docs/screenshots/dashboard.png)

![Dashboard — charts and recent activity list](docs/screenshots/dashboard-recent-logs.png)

## Architecture

The browser runs the React SPA. It talks to the Express API over HTTP (JSON). The API uses Mongoose to read and write **User** and **ActivityLog** documents in MongoDB. After login, the API sets an httpOnly JWT cookie; authenticated routes require that cookie.

```mermaid
flowchart LR
  subgraph browser [Browser]
    UI["React SPA\n(Vite)"]
  end
  subgraph server [Server]
    API["Express REST API"]
  end
  subgraph db [Database]
    MongoDB[(MongoDB)]
  end
  UI -->|"JSON /api/*\ncredentials: include"| API
  API -->|"Mongoose"| MongoDB
```

## API endpoints

Base path: `/api`. In local development, the Vite dev server proxies `/api` to the Express app.

| Method | Path | Auth | Description |
|--------|------|------|---------------|
| `GET` | `/api/health` | No | Liveness check; returns `{ ok: true }`. |
| `POST` | `/api/auth/register` | No | Create user (email, password, optional name); sets JWT cookie; returns user profile. |
| `POST` | `/api/auth/login` | No | Sign in; sets JWT cookie; returns user profile. |
| `POST` | `/api/auth/logout` | No | Clears auth cookie. |
| `GET` | `/api/auth/me` | Yes | Returns the current user (`id`, `email`, `name`). |
| `GET` | `/api/logs` | Yes | List logs for the signed-in user. Optional query: `from`, `to` (ISO dates), `category` (`food`, `transport`, `energy`). |
| `POST` | `/api/logs` | Yes | Create one activity log (category, label, `co2eKg`, optional `activityKey`, `quantity`, `loggedAt`, `notes`). |
| `POST` | `/api/logs/bulk` | Yes | Insert many logs in one request (`logs` array of objects with the same shape as a single create). |
| `PATCH` | `/api/logs/:id` | Yes | Update fields on a log owned by the user (`label`, `co2eKg`, `category`, `quantity`, `loggedAt`, `notes`). |
| `DELETE` | `/api/logs/:id` | Yes | Delete a log owned by the user. |
| `GET` | `/api/stats/summary` | Yes | All-time total, this week vs last week, daily breakdown for the current week, logging streak. |
| `GET` | `/api/stats/community` | Yes | Seven-day window: community mean vs your totals, percentile vs other users who logged in that window. |
| `GET` | `/api/insights` | Yes | Top emitting categories, tips, weekly reduction goal progress vs last week. |

Auth routes are rate-limited (40 requests per 15 minutes per IP). Logged-in requests send cookies automatically when the client uses `credentials: 'include'` (the bundled app does this).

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
   - `CLIENT_ORIGIN` — browser origin(s) for CORS; use `http://localhost:5173` or a comma-separated list (e.g. `http://localhost:5173,http://localhost:5174`) if Vite picks another port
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

## Folder structure

```
footprint-logger-platform/
├── package.json              # Root scripts (`dev`, `install:all`)
├── docs/screenshots/         # UI screenshots (README)
├── client/                   # Vite + React frontend
│   ├── index.html
│   ├── vercel.json           # Prod: rewrite /api → hosted API; SPA fallback
│   ├── vite.config.js        # Dev proxy to API
│   └── src/
│       ├── main.jsx          # App entry
│       ├── App.jsx           # Routes
│       ├── api/client.js     # fetch helpers (GET/POST/PATCH/DELETE + cookies)
│       ├── context/          # Auth + theme providers
│       ├── pages/            # Home, Log, Dashboard, Insights, Login, Register
│       ├── components/       # Layout, charts, merge-guest banner, protected route
│       ├── data/presets.js   # CO₂ presets and categories
│       └── utils/            # Guest localStorage logs + client-side insight math
└── server/                   # Express API
    └── src/
        ├── index.js          # App bootstrap, CORS, routes, Mongo connect
        ├── middleware/auth.js
        ├── models/           # User, ActivityLog (Mongoose)
        ├── routes/           # auth, logs, stats, insights
        └── utils/insights.js # Shared date/aggregation helpers for stats & insights
```

| Path | Role |
|------|------|
| `client/` | Vite + React SPA |
| `server/` | Express REST API + Mongoose |

## What you can do in the web app

| Route | Who | What |
|-------|-----|------|
| **`/`** (Home) | Everyone | Landing page: overview of logging, dashboard, and insights; links to start logging or register / open dashboard if signed in. |
| **`/log`** | Everyone | Log **food**, **transport**, and **energy** activities using presets or custom labels and CO₂e values; filter by category; view charts and a running list. **Guests:** data stays in **localStorage** in this browser. **Signed-in users:** data loads and saves via the API (MongoDB). |
| **`/insights`** | Everyone | Top emission categories, tips, and a **weekly goal** vs last week. Guests see a **preview** computed from local guest logs; signed-in users get the same ideas from **server-stored** logs. |
| **`/login`** / **`/register`** | Everyone | Sign in or create an account; JWT is stored in an **httpOnly** cookie. |
| **`/dashboard`** | **Signed-in only** | Redirects to login if anonymous. Shows totals, **weekly bar chart**, **category doughnut**, **streak**, **this week vs last week**, and **community comparison** (last 7 days). After registering, you can **merge** guest logs from this browser into your account (banner when applicable). |

Capstone highlights: activity logging with preset and custom entries, charts, guest `localStorage`, JWT cookie auth, dashboard with community comparison, and insights with weekly reduction goal progress.

## Production notes

- Build the client: `npm run build --prefix client`
- Serve static files from your host or CDN; set `CLIENT_ORIGIN` to your real frontend URL and configure CORS.
- Use a strong `JWT_SECRET` and HTTPS so httpOnly cookies stay secure.

## Deploy with Render + Vercel

Deploy the **Express API on Render** and the **Vite React app on Vercel**. The browser only talks to your Vercel URL; Vercel **rewrites** `/api/*` to Render so JWT cookies stay on one site (`SameSite=Lax`).

**Prerequisites:** GitHub repo is public (or connected to both services). [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster exists; under **Network Access**, allow **`0.0.0.0/0`** (or your host’s docs) so Render can connect.

### A. Render — API (Express)

1. In [Render Dashboard](https://dashboard.render.com), **New +** → **Web Service**. Connect this GitHub repository.
2. Use these settings:

   | Field | Value |
   |--------|--------|
   | **Root Directory** | `server` |
   | **Runtime** | Node (LTS) |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |
   | **Instance type** | Free (or paid) |

3. **Environment** → **Environment Variables** (add all of these):

   | Key | Value |
   |-----|--------|
   | `MONGODB_URI` | Your Atlas SRV connection string (same idea as local `server/.env`). |
   | `JWT_SECRET` | Long random string (do not reuse the example from `.env.example`). |
   | `NODE_ENV` | `production` |
   | `CLIENT_ORIGIN` | Skip for the first deploy; after step **C** you will set this to your **exact Vercel URL** (see **D**). For a first boot test only, you can temporarily use `http://localhost:5173` — production browsers on Vercel need the real origin. |

4. Create the service and wait until it is **Live**. Open `https://<your-service-name>.onrender.com/api/health` — you should see `{"ok":true}` (or similar). Copy this **origin** only (e.g. `https://footprint-api-xxxx.onrender.com`) — no trailing slash, no `/api` suffix.

5. Optional: **Settings** → **Health Check Path** → `/api/health`.

### B. Git — point Vercel at the API

1. In `client/vercel.json`, replace `https://YOUR_API_HOST.example.com` with your Render **origin** from step A4 (example: `https://footprint-api-xxxx.onrender.com`). The file should look like:

   `"destination": "https://footprint-api-xxxx.onrender.com/api/:path*"`

2. Commit and push to the branch Vercel deploys from (usually `main`).

### C. Vercel — frontend (Vite)

1. In [Vercel](https://vercel.com), **Add New…** → **Project** → import the same repository.
2. **Configure Project:**

   | Field | Value |
   |--------|--------|
   | **Root Directory** | `client` |
   | **Framework Preset** | Vite (auto-detected) |
   | **Build Command** | `npm run build` (default) |
   | **Output Directory** | `dist` (default) |

3. **Environment Variables** → **Production**:

   | Key | Value |
   |-----|--------|
   | `VITE_API_URL` | Leave **unset**, or set to **`/api`** (same-origin; matches `vercel.json` rewrites). |

4. Deploy. When it finishes, open the site and copy the **production URL** (e.g. `https://footprint-logger.vercel.app` or `https://footprint-logger-git-main-….vercel.app`). You need the **exact** origin (https, no path, no trailing slash).

### D. Render — finish CORS for the real frontend

1. Render → your Web Service → **Environment** → set **`CLIENT_ORIGIN`** to your Vercel URL from step C4. If you use both a production domain and a `*.vercel.app` preview URL, you can use a comma-separated list (same format as local `server/.env.example`).
2. **Manual Deploy** → **Clear build cache & deploy** (or save env vars, which triggers a redeploy).

### E. Verify

1. Open your **Vercel** URL in a private window.
2. Register / log in; open **Dashboard** or **Log activity**. If login fails or data never loads, check: `CLIENT_ORIGIN` matches the browser address bar exactly, `vercel.json` destination matches Render, and Atlas allows Render’s outbound IPs.

### Notes

- **Order:** Deploy Render (A) → edit `vercel.json` and push (B) → deploy Vercel (C) → set `CLIENT_ORIGIN` on Render (D).
- **`server/package.json`** includes a local-only dependency `footprint-logger-platform": "file:.."`. Render clones the full repo, so installs usually succeed; if `npm install` fails on Render, remove that dependency line and the matching block in `server/package-lock.json`, commit, and redeploy.
- **Custom domain:** If you add a domain on Vercel, append that origin to **`CLIENT_ORIGIN`** on Render and redeploy the API.

## Troubleshooting

- **MongoDB connection errors:** Ensure `mongod` is running locally or your Atlas IP allowlist includes your machine. `MONGODB_URI` must be a valid connection string.
- **401 on every request:** Clear site cookies for `localhost`, confirm you are calling the API with `credentials: 'include'` (the app does this by default), and that `CLIENT_ORIGIN` matches the exact Vite dev URL (`http://localhost:5173`).
- **CORS errors:** `CLIENT_ORIGIN` must match the browser origin (scheme + host + port). No trailing slash.
