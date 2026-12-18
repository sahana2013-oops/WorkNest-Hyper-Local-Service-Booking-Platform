# WorkNest — Hyper-Local Micro-Gig Service Booking Platform

> **Full-stack MERN + TypeScript monorepo for hyper-local micro-gig matching and service booking across Indian cities. Features an interactive 3D canvas globe, explainable multi-factor worker ranking (`P-11`), a 22-rule compliance engine (`R-01`–`R-22`), race-safe atomic booking (`R-14`), native Node.js wage pricing with Python parity (`E3`), real-time Socket.IO chat, and zero-key fallback adapters.**

[![Backend API](https://img.shields.io/badge/API-Node.js%20%2B%20Express%20%2B%20MongoDB-2563EB?style=flat-square)](apps/api)
[![Frontend Web](https://img.shields.io/badge/Web-React%2018%20%2B%20Vite%20%2B%20Tailwind-06B6D4?style=flat-square)](apps/web)
[![E1 Rule Engine](https://img.shields.io/badge/Rule%20Engine-R--01..R--22-10B981?style=flat-square)](apps/api/src/engines/ruleEngine.js)
[![Test Suites](https://img.shields.io/badge/Jest%20Suites-7%20Test%20Files-4F46E5?style=flat-square)](apps/api/tests)
[![Zero-Key Mode](https://img.shields.io/badge/Zero--Key%20Adapters-Razorpay%20%7C%20Disk%20%7C%20Console-0F172A?style=flat-square)](apps/api/src/services/providers)

---

## Overview

WorkNest connects local customers with verified trade professionals (plumbing, electrical, carpentry, cleaning, painting, appliance repair, masonry, gardening, and more) for short-duration micro-gigs (2–6 hours). The platform emphasizes **algorithmic transparency**, **strict rule validation**, and **zero-key local operation** out of the box.

### Core Capabilities

1. **Interactive Discovery & Visual Instruments**
   - **Interactive 3D Canvas Globe & City Selector**: Orthographic 3D projection rendering Indian metro hubs (Bangalore, Mumbai, Delhi, Pune, Hyderabad, Chennai, Jaipur, Kolkata) with live dispatch arcs and manual drag/scroll rotation.
   - **Category Panel & Explore Board**: Browse micro-gigs across 10 service categories with grid/list/map views (`Leaflet`), instant filtering, and a command palette (`CommandPalette.tsx`).
   - **Dedicated Explainability & Trust Pages**:
     - `/how-it-works`: 4-stage lifecycle breakdown (Task Setup, `P-11` Multi-Factor Ranking, Atomic Race Safety Guard, Two-Way Settlement).
     - `/trust`: Interactive compliance directory indexing rules `R-01` through `R-22`.
   - **Custom Signature UI Components**: `HourRuler` (2–6h snapping & collision hatching), `DistanceRings` (5/10/15/25 km radial plot), `FactorBar` (5-segment score breakdown), `DaySchedule`, `MilestoneStepper`, `NoticeCard`, and `Stamp` confirmations.

2. **Explainable Matching & Rule Governance (`E1` + `E2`)**
   - **E1 Rule Engine (`apps/api/src/engines/ruleEngine.js`)**: Pure, parameter-driven validation enforcing 22 hard and soft rules (`R-01` through `R-22`), including availability overlap, skill match, geofence radius, 2–6 hour duration bounds, password/phone validation, forward-only booking states, and rating rules.
   - **E2 Ranking Engine (`apps/api/src/engines/rankingEngine.js`)**: Evaluates MongoDB `2dsphere` proximity candidates through `E1`, scores eligible workers using configurable weighted factors (`P-11`: `0.30` distance, `0.25` skill, `0.20` rating, `0.15` availability, `0.10` experience), and logs full decision traces into `MatchRegister`.
   - **Time-Versioned Rule Parameters (`B1`)**: Admin-configurable parameters (`RuleParameter` model with `validFrom` / `validTo`) and full action history in `AuditLog`.

3. **Race-Safe Booking, Real-Time Chat & Pricing (`E3`)**
   - **Atomic Double-Booking Guard (`R-14`)**: Atomic `Gig.findOneAndUpdate` status transition coupled with worker busy-window verification prevents concurrent double-booking conflicts.
   - **E3 Pricing Engine (`apps/api/src/engines/pricingEngine.js`)**: Native Node.js wage recommender with itemized breakdown and parity with the Python reference engine (`pricing/pricing_engine.py`).
   - **Real-Time Socket.IO Gateway (`apps/api/src/socket.js`)**: Live booking chat and real-time notifications between customers and workers.
   - **Auth v2 & Security**: `bcryptjs` password hashing, short-lived JWT access tokens, rotating `httpOnly` refresh token cookies backed by MongoDB `Session` records, `helmet`, `express-mongo-sanitize`, `hpp`, and rate limiting.
   - **Zero-Key Fallback Providers (`apps/api/src/services/providers/`)**: Works without external API keys via built-in mock adapters for Razorpay payments, local disk uploads (`apps/api/uploads`), console email notifications, and heuristic AI task descriptions.

---

## Tech Stack

- **Frontend (`apps/web`)**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router v6, TanStack React Query, Zustand, React Hook Form + Zod, Leaflet, Recharts, Socket.IO Client, Sonner
- **Backend (`apps/api`)**: Node.js (ESM), Express, MongoDB + Mongoose (`2dsphere` geospatial indexes), Socket.IO, JWT + cookie-parser, Pino logger, Jest + Supertest
- **Shared Package (`packages/shared`)**: Shared constants, categories, cities, skills, design tokens, and Zod validation schemas
- **Pricing Reference (`pricing`)**: Python pricing engine reference & unit tests (`pricing_engine.py`, `test_pricing.py`)
- **Tooling & DevOps**: npm Workspaces, Docker & Docker Compose, GitHub Actions CI, Playwright verification scripts

---

## Quickstart

### Prerequisites
- **Node.js** 20+ and **npm**
- **MongoDB** 7.0+ (local instance or Docker)

### Run Locally

```bash
# 1. Clone the repository and install all workspace dependencies
git clone https://github.com/sahana2013-oops/WorkNest-Hyper-Local-Service-Booking-Platform.git
cd WorkNest-Hyper-Local-Service-Booking-Platform
npm install

# 2. Configure environment variables (works out of the box with local MongoDB in zero-key mode)
cp .env.example .env

# 3. Seed MongoDB with 8 Indian cities, 64 verified workers, 125 micro-gigs, and versioned rule parameters
npm run seed

# 4. Run backend Jest test suites (requires MongoDB running locally)
npm test

# 5. Start the API server (port 4000) and Vite web app (port 5173)
npm run dev
```

Open **`http://localhost:5173`** in your browser.
- **API Health**: `http://localhost:4000/api/health`
- **Swagger / OpenAPI Docs**: `http://localhost:4000/api/docs`

### Run with Docker Compose

```bash
docker compose up --build
```
This starts `mongo` (`27017`), `api` (`4000`), and `web` (`5173` mapped to Nginx port `80`).

---

## Seeded Demo Accounts

All seeded accounts from `apps/api/seed/seed.js` share the development password **`Demo@1234`**:

| Role | Email | Capabilities |
|---|---|---|
| **Admin** | `admin@worknest.in` | Manage versioned `RuleParameter` sets, inspect `MatchRegister` traces & `AuditLog`, view KPIs, moderate users |
| **Customer** | `customer@worknest.in` | 4-step gig posting wizard (2–6h), view ranked workers with `DistanceRings` & `FactorBar`, atomic booking, two-way ratings |
| **Worker** | `ravi@worknest.in` | Trade skill profile, hourly rate, GPS location refresh, weekly schedule availability, live booking chat |

*(Additional seeded customer accounts exist per city, e.g., `customer.mumbai@worknest.in`, `customer.delhi@worknest.in`, etc.)*

---

## Monorepo Structure

```text
WorkNest/
├── .github/workflows/ci.yml      # GitHub Actions CI (Node 20 + MongoDB 7.0)
├── apps/
│   ├── api/                      # Express + Mongoose + Socket.IO ESM API (Port 4000)
│   │   ├── seed/                 # Database seed script & versioned ruleParameters.json
│   │   ├── src/
│   │   │   ├── config/           # MongoDB connection setup
│   │   │   ├── engines/          # E1 Rule Engine, E2 Ranking Engine, E3 Pricing Engine
│   │   │   ├── middleware/       # Auth v2 JWT/cookie middleware & Zod validation
│   │   │   ├── models/           # 19 Mongoose models (User, Gig, Booking, MatchRegister, RuleParameter, AuditLog, etc.)
│   │   │   ├── routes/           # /auth, /workers, /gigs, /bookings, /admin, /chat, /payments, /uploads, /ai
│   │   │   ├── services/         # Zero-key provider adapters (payments, uploads, notifications)
│   │   │   ├── app.js            # Express app, security middleware, OpenAPI & Swagger UI
│   │   │   ├── index.js          # HTTP + Socket.IO server entrypoint
│   │   │   └── socket.js         # Real-time Socket.IO event handlers
│   │   └── tests/                # 7 Jest unit & integration test suites
│   └── web/                      # React 18 + TypeScript + Vite + Tailwind CSS (Port 5173)
│       ├── public/               # Brand assets, Earth textures, PWA manifest & service worker
│       └── src/
│           ├── components/       # Header, Sidebar, InteractiveGlobe, GigMap, BookingChat, CommandPalette
│           ├── components/ui/    # HourRuler, DistanceRings, FactorBar, DaySchedule, Stepper, Stamp, NoticeCard
│           ├── motion/           # ScrollProvider & Framer Motion tokens
│           ├── pages/            # Home, Explore, HowItWorks, TrustAndSafety, GigDetail, PostGig, Ranked, Bookings, Profile, Admin, Auth, Kit, NotFound
│           └── styles/           # Design tokens (tokens.css)
├── packages/
│   └── shared/                   # Shared enums, categories, cities, skills, weights & Zod schemas
├── pricing/                      # Python pricing engine reference & pytest suite
├── docs/                         # Architecture, QA, design system, and visual verification assets
│   ├── AUDIT.md
│   ├── DECISIONS.md              # Architecture Decision Records (ADR 001–013)
│   ├── DESIGN_PLAN.md
│   ├── MOTION.md
│   ├── qa/                       # QA_REPORT.md & interaction-inventory.md
│   └── screenshots/              # Desktop & mobile verification screenshots
├── scripts/                      # Playwright verification & crawl scripts
├── docker-compose.yml            # Multi-container orchestration (MongoDB, API, Web)
└── package.json                  # npm workspaces & root scripts
```

---

## Rule Engine Reference (`R-01`–`R-22`)

Implemented in [`apps/api/src/engines/ruleEngine.js`](apps/api/src/engines/ruleEngine.js):

| Rule ID | Severity | Description |
|---|---|---|
| `R-01` | Hard FAIL | Worker availability check and no overlapping busy booking window |
| `R-02` | Hard FAIL | Worker holds the required trade skill for the gig |
| `R-03` | Hard FAIL | Worker distance is within the configured search radius |
| `R-04` | Hard FAIL | Gig duration is within allowed min/max bounds (default `2`–`6` hours) |
| `R-05` | Hard FAIL | Required gig fields (`title`, `category`, `requiredSkill`, `durationHours`, `startTime`, `urgency`, `location`) are present |
| `R-06` | Hard FAIL | Gig start time is not in the past |
| `R-07` | Hard FAIL | Urgency level is valid (`Low`, `Normal`, `High`) |
| `R-08` | Hard FAIL | Rating score is a whole number from `1` to `5` |
| `R-09` | Hard FAIL | Ratings are allowed only on `Completed` bookings, once per rater |
| `R-10` | Soft WARN | Low ratings (`<= 2` stars) prompt for at least 10 characters of written feedback |
| `R-11` | Hard FAIL | Worker hourly rate must be greater than `0` |
| `R-12` | Soft WARN | Agreed wage deviates beyond the configured percentage band from suggested wage |
| `R-13` | Hard FAIL | Forward-only booking status transitions (`Assigned` → `In-Progress` → `Completed`) |
| `R-14` | Hard FAIL | Race-safe atomic booking guard preventing double-booking in overlapping time windows |
| `R-15` | Hard FAIL | One application per worker per gig; posters cannot apply to their own gigs |
| `R-16` | Hard FAIL | Password strength (`>= 8` characters with at least one letter and one number) |
| `R-17` | Hard FAIL | Valid 10-digit phone number format |
| `R-18` | Soft WARN | Worker location freshness warning when coordinates exceed `location_max_age` |
| `R-19` | Soft WARN | Low average rating warning when rating count meets threshold |
| `R-20` | Soft WARN | New worker notice when worker has no ratings yet |
| `R-21` | Soft WARN | Thin results warning when fewer than `min_results` workers match |
| `R-22` | Soft WARN | Urgent gig start-window warning when a `High` urgency gig starts beyond `urgent_start_window` |

---

## API Endpoints

Mounted in [`apps/api/src/app.js`](apps/api/src/app.js) under `/api`:

- **Health & Docs**: `GET /api/health`, `GET /api/ready`, `GET /api/openapi.json`, `GET /api/docs`
- **Auth (`/api/auth`)**: Registration (`R-16`, `R-17`), login, rotating refresh-cookie flow, logout, profile session
- **Workers (`/api/workers`)**: Worker discovery, profiles, skills, hourly rates, availability & GPS coordinates
- **Gigs (`/api/gigs`)**: Browse/filter gigs, post gig (`R-04`–`R-07`, `R-22`), rank eligible workers (`P-11`), atomic booking (`R-14`), applications (`R-15`)
- **Bookings (`/api/bookings`)**: Customer/worker bookings, forward-only status lifecycle (`R-13`), two-way ratings (`R-08`–`R-10`)
- **Admin (`/api/admin`)**: Versioned `RuleParameter` management (`B1`), `MatchRegister` traces (`I-5`), `AuditLog`, user management
- **Chat, Payments, Uploads & AI**: `/api/chat`, `/api/payments`, `/api/uploads`, `/api/ai`

---

## Documentation

- [Audit & Baseline Notes](docs/AUDIT.md)
- [Architecture Decision Records (ADR 001–013)](docs/DECISIONS.md)
- [Design Plan & Tokens](docs/DESIGN_PLAN.md)
- [Motion System](docs/MOTION.md)
- [QA Verification Report](docs/qa/QA_REPORT.md)
- [Interaction Inventory](docs/qa/interaction-inventory.md)
- [Visual Verification Screenshots](docs/screenshots)
