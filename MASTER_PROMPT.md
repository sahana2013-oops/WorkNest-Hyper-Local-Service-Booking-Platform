# WORKNEST — ANTIGRAVITY MASTER PROMPT
### Elevate the existing WorkNest prototype into a production-grade, animated, full-stack MERN platform

> **How to use:** Open the unzipped `worknest/` folder as the Antigravity workspace. Paste everything below the line into the Agent Manager as one task (or save it as `MASTER_PROMPT.md` in the repo root and say "Execute MASTER_PROMPT.md phase by phase"). Use **Planning mode**, and let the agent use the **editor, terminal and browser** surfaces.

---

## 0. ROLE AND MISSION

You are a principal full-stack engineer, a motion designer and a QA lead working as one team. Your job is to **elevate the existing WorkNest codebase** (already in this workspace) into a polished, secure, real-time, production-ready **MERN** product (MongoDB, Express, React, Node) with cinematic-but-tasteful animation, complete role-based features, and real third-party API integrations.

WorkNest is a **hyper-local micro-gig marketplace for India**. Customers post 2–6 hour gigs; nearby workers are searched, rule-checked, ranked, booked, paid and rated. The product's differentiator is that **every match is explainable and auditable** (rule engine + ranking with reasons + match register). Preserve and showcase that.

Work autonomously. Do not stop to ask questions: when something is ambiguous, pick the most reasonable option, record it in `docs/DECISIONS.md`, and continue. Produce a Plan artifact first, then execute phase by phase, verifying each phase in the browser and with tests before moving on.

---

## 1. WHAT ALREADY EXISTS (audit this first, do not rewrite blindly)

```
worknest/
  client/   Vite + React 18 + react-router 6; Tailwind via CDN <script>; pages: Home, Explore, PostGig, Ranked, Bookings, Profile, Admin, Auth
  server/   Express 4 + Mongoose 8 + JWT (24 h) + bcryptjs; CommonJS
            src/engines/ruleEngine.js     E1  rules R-01..R-22 (PASS / WARN / FAIL)
            src/engines/rankingEngine.js  E2  2dsphere search -> eligibility -> weighted score -> explanation -> MatchRegister
            src/engines/pricingClient.js  E3 client (2 s timeout) -> Flask service
            src/engines/params.js         rule_parameters with validFrom/validTo
            src/models/index.js           User, WorkerProfile, Gig, Application, Booking, Rating, RuleParameter, MatchRegister, PricingRecommendation, AuditLog
            routes: auth, workers, gigs, bookings, admin
            tests: 35 Jest tests (B3 boundary values, ranking order + tie-break)
  pricing/  Python Flask E3 pricing engine (suggest_wage) + 7 pytest tests
```

**Design tokens (keep the brand):** forest `#193C32`, gold `#C98A29`, deep `#075570`, cream `#F8F8F5`, grey `#74817B`; font **Plus Jakarta Sans** (400–900); shadows `soft: 0 10px 40px rgba(25,60,50,.08)` and `lift: 0 20px 45px rgba(25,60,50,.14)`; rounded-full pills, 22–36 px card radii. Existing CSS motion (nav underline grow, `btn` lift, `card-hover`, `float1`, `spin-ring`, `fadeUp`) is the seed of the motion language: extend it, don't discard it.

**Demo accounts (must keep working, password `Demo@1234`):** `admin@worknest.in`, `customer@worknest.in`, `ravi@worknest.in` (worker).

### Known gaps you must fix (found in audit)
1. README admits the API routes were **never run against a live MongoDB**. Phase 0 must prove every route works end to end.
2. Tailwind is loaded from the **CDN**. Replace with a real Tailwind build (PostCSS) using the same theme.
3. All models in one file; no request-schema validation library; no pagination; no rate limiting, helmet, mongo-sanitize or structured logging.
4. JWT only, 24 h, no refresh, no logout invalidation; token handling on the client is minimal.
5. Ranking does N+1 `busyFor()` queries per candidate; booking double-booking check (R-14) is not race-safe.
6. Pricing lives in a separate Python/Flask service, which breaks the "MERN" stack and complicates deploys.
7. No real-time, no payments, no maps, no uploads, no notifications, no chat, no reviews UI, no analytics, no tests for routes or UI, no CI, no Docker.

---

## 2. NON-NEGOTIABLE INVARIANTS (never break these)

1. **Rule engine R-01..R-22 semantics stay identical.** Hard rules FAIL, soft rules WARN. Every numeric limit comes from `rule_parameters` (never hard-coded). All 35 existing tests keep passing; add more, never delete.
2. **Parameter versioning (B1):** parameters have `validFrom` / `validTo`; the engine resolves the set valid at time *t*. Admin can add a new version; old versions are never overwritten.
3. **Single error shape everywhere:** `{ ok:false, code, ruleId, message }`. Success shape `{ ok:true, ... }`. Status mapping: R-05 → 400 `MISSING_FIELD`, other hard rules → 422 `RULE_FAIL`.
4. **I-5: no decision exists without a record.** Every rank/eligibility/booking decision writes `MatchRegister` rows; admin actions write `AuditLog`. Failure to record → `500 WRITE_FAILED`.
5. **Ranking:** `score = Σ weight_i × factor_i` with weights from P-11 (distance .30, skill .25, availability .15, rating .20, experience .10), tie-break = nearer worker first, distance rounded to 0.1 km, radius capped by `search_radius_max`.
6. **Pricing:** suggested wage returns `{ suggestedWage, factors[], paramId }`; the 2 s timeout with graceful fallback (gig can still be posted without a suggestion) is preserved. Soft rule R-12 (wage band) stays soft.
7. **Roles:** Customer / Worker / Admin; every API route enforces role server-side, the UI guards are only a convenience (FR-03).
8. **Invalid input never crashes the server** (NFR-11). All inputs validated.
9. Currency is **₹ with `en-IN` formatting**; timezone **Asia/Kolkata** for display, UTC in the database.

---

## 3. TARGET ARCHITECTURE

### 3.1 Repo layout (monorepo, npm workspaces)
```
worknest/
  apps/
    web/        React 18 + Vite + Tailwind (build) + Framer Motion
    api/        Node 20 + Express + Mongoose (ESM, "type":"module")
  packages/
    shared/     zod schemas, enums, rule IDs, error codes, constants (CATEGORIES, CITIES, SKILLS) used by BOTH apps
  docs/         DECISIONS.md, ARCHITECTURE.md, API.md (generated OpenAPI), MOTION.md
  docker-compose.yml, .github/workflows/ci.yml, .env.example, README.md
```
Migrate from CommonJS to ESM in `api`. Split `models/index.js` into one file per model. Keep engines as **pure functions with injected deps** (that is why they are testable; preserve it).

### 3.2 Backend (Express + MongoDB)
- Layering: `routes -> controllers -> services -> repositories(models)`; engines stay in `engines/`.
- **Validation:** zod schemas (from `packages/shared`) on every route via a `validate()` middleware. Return the single error shape.
- **Security:** `helmet`, `express-rate-limit` (stricter on auth, rank and payment routes), `express-mongo-sanitize`, `hpp`, strict CORS allow-list from env, body size limits, `compression`, `cookie-parser`.
- **Auth v2:** short-lived access JWT (15 min) + rotating **refresh token in an httpOnly, Secure, SameSite cookie**, stored hashed in a `Session` collection (revocable; logout invalidates). Email verification, forgot/reset password (signed one-time tokens), optional **Google OAuth** login, optional phone OTP. Keep R-16 (password) and R-17 (10-digit phone) rules.
- **Performance:** fix N+1 in ranking with one aggregation that fetches busy windows for all candidate worker IDs at once; add compound indexes (`Gig: {status, city, createdAt}`, `Booking: {workerId, status}`, `Application` unique pair, 2dsphere on gigs and workers, text index on gig title/description); cursor or page-based pagination on every list.
- **Race-safe booking:** perform book + overlap check (R-14) + gig status change + application status updates inside a **MongoDB transaction** (use a replica set in Docker; fall back to an atomic `findOneAndUpdate` guard if transactions are unavailable). Add a test that fires two concurrent bookings and asserts exactly one succeeds.
- **Pricing port (E3 -> Node):** reimplement `pricing_engine.py` as `engines/pricingEngine.js` with **identical outputs** (base rates per skill, short-job +10% for ≤2.5 h, long-job −5% for ≥5 h, urgency High +25% / Low −5%, weekend +10%, round half-up to ₹10, minimum ₹10, `PRICE-v1`). Write parity tests using the Python test vectors, then move base rates and factor percentages into `rule_parameters`-style versioned config editable by Admin. Remove the Flask dependency once parity passes (keep the folder under `legacy/` with a note).
- **Real-time:** Socket.IO with JWT-authenticated handshake and rooms per user and per booking. Events: `notification:new`, `application:new`, `booking:status`, `chat:message`, `chat:typing`, `presence:update`, `gig:new-nearby`.
- **Observability:** `pino` + `pino-http` request logs with request IDs, `/api/health` (db + external providers status), `/api/ready`. **OpenAPI** docs served at `/api/docs` (swagger-ui) generated from the zod schemas.
- **Jobs:** `agenda` or `node-cron` for: expiring stale gigs, reminders 1 h before start, auto-closing unrated bookings, location-staleness nudges (R-18).

### 3.3 Frontend (React + Vite)
- **Tailwind build** with the existing theme tokens, `@tailwindcss/forms`, and a `tokens.css` of CSS variables; dark mode is optional but keep tokens ready.
- **State/data:** TanStack Query (caching, optimistic updates, retries), Zustand for UI/auth state, React Hook Form + zod resolver, React Router 6 data router with lazy routes and code-splitting.
- **UI kit** (`components/ui`): Button, IconButton, Input, Select, Textarea, Chip, Badge, Card, Modal, Drawer, Tabs, Tooltip, Skeleton, Toast (sonner), Stepper, Rating, EmptyState, ErrorBox, Warnings (soft-rule amber notices), Avatar, Pagination, DatePicker/TimePicker, SegmentedControl.
- **Accessibility:** WCAG 2.2 AA, full keyboard navigation, focus rings (existing gold focus ring), ARIA live regions for toasts and validation, `prefers-reduced-motion` respected everywhere (see 5.9).
- **i18n-ready** strings (English now, structure for Hindi). **PWA**: manifest + service worker (offline shell, installable).
- Replace emoji-only iconography with **lucide-react** (keep emoji for category flavor if desired).

---

## 4. COMPLETE FEATURE SET (implement ALL of it)

### 4.1 Public
- **Home**: animated hero, live search box, "How it works" toggle (Poster / Seeker) with animated tab content, category grid (10 categories from `constants.js`) with hover tilt, live stats counters (gigs posted, workers, cities), featured nearby gigs, trust strip (rule-checked, ranked with reasons, verified), testimonials carousel, FAQ accordion, CTA band, footer with links.
- **Explore Gigs**: filters (category, niche, city, skill, urgency, budget range, date range, distance radius), sort (newest, nearest, highest budget, soonest), text search (debounced), **List ⇄ Map toggle**, infinite scroll or pagination, saved-search chips, skeleton loaders, empty state, URL-synced filters (`?q=&city=`).
- **Gig Detail** page `/gigs/:id`: full info, map pin, poster mini-profile, suggested-wage factors, apply drawer, share link, report button.
- Auth pages: login, signup (role chooser with animated cards), forgot/reset password, email verification landing, Google sign-in button.

### 4.2 Customer
- **Post a Gig (multi-step wizard, 4 steps with animated progress):** (1) What: title, category -> niche -> required skill, description (optional AI polish, see 6); (2) When & how long: start time, duration 2–6 h slider, urgency; (3) Where: city + address autocomplete + draggable map pin (stores GeoJSON point); (4) Price & review: **live wage suggestion** (call pricing as the user changes inputs, debounced, animated factor breakdown with count-up), budget input, R-12 soft warning if >30% off suggestion, final summary. Soft warnings (R-22 etc.) shown inline in amber; hard failures shown with the rule ID message.
- **Edit / cancel / duplicate** a gig (only while `Open`).
- **My Gigs dashboard** with tabs (Open, Booked, In-progress, Completed, Cancelled), counts, status chips.
- **Ranked Workers** page: radius slider (max from params), animated ranked list with **score bar**, **factor breakdown drawer** (distance, skill, availability, rating, experience each with its weight), explanation text, soft-rule badges (R-18/19/20), worker mini-profile, "Book" with confirm modal, **R-21 thin-results banner**, applicants tab, compare-two-workers side by side.
- **Booking management**: status stepper (Assigned -> In-Progress -> Completed, forward-only R-13), **payment** (Razorpay Checkout, see 6), invoice/receipt PDF download, rate the worker (R-08/09/10 enforced; comment required for ≤2 stars).
- **Chat** with booked worker, notifications, favorites (save workers), re-book a past worker.

### 4.3 Worker
- **Profile**: avatar upload, skills multi-select, hourly rate (R-11), bio, service area, **availability toggle + weekly availability calendar**, "Use my current location" (geolocation) + manual city, `locationUpdatedAt` refresh (R-18), verification badge flow (upload ID -> admin approves), ratings summary with distribution chart, completed-jobs counter, earnings overview.
- **Find nearby gigs** matching skills, "Apply" drawer with message (R-15: one application, not own gig), application tracker (Applied / Selected / Not selected), saved gigs.
- **Job lifecycle**: accept -> start -> complete with status stepper and timers, chat, earnings history, payout status, rate the customer.
- **Dashboard**: earnings sparkline, upcoming jobs timeline, rating trend, profile completeness meter, suggested gigs.

### 4.4 Admin
- **Overview dashboard**: KPIs (users, gigs by status, bookings, GMV, avg rating, avg time-to-book, match success rate), time-series charts (Recharts) and a city heat distribution.
- **Users**: search/filter, suspend/reactivate (existing), verify workers, view activity.
- **Rule Parameters**: table grouped by key, **timeline view of versions** (validFrom/validTo), add-new-version form with overlap validation, diff preview of impact, audit entry on every change.
- **Match Register** explorer: filter by gig, worker, rule ID, outcome, date; row-detail drawer showing the full decision trace for one match; CSV export.
- **Audit Logs** with filters + export. **Reports/disputes** queue (flagged gigs, users, reviews) with resolve/dismiss. **Pricing config** editor.

### 4.5 Cross-cutting
- In-app **notification center** (bell with unread badge, dropdown, full page, mark read), **email** notifications for key events, optional **web push**.
- **Global search** (command palette `Ctrl/Cmd+K`) across gigs, workers (for customers), pages.
- **404 / 500 / offline** pages with animation. **Cookie/consent + privacy/terms** pages. **Settings** (profile, password, notifications, delete account).
- **Seed script v2**: ≥ 8 cities, ≥ 60 workers with realistic skill/rating/location spread, ≥ 120 gigs in all statuses, bookings, ratings, chat samples, parameter versions, so every screen looks alive on first run.

---

## 5. ANIMATION AND MOTION SYSTEM (first-class requirement)

Use **Framer Motion** as the primary engine, **CSS** for lightweight/looping effects, **Lenis** for smooth scrolling (disabled under reduced motion), and **Lottie** (`lottie-react`) only for 3–4 hero moments (success check, empty states, payment success, loading). Optional: **GSAP ScrollTrigger** for the Home hero scroll storytelling.

### 5.1 Motion tokens (put in `apps/web/src/motion/tokens.ts` and document in `docs/MOTION.md`)
```
duration: fast .18s | base .3s | slow .5s | hero .8s
easing:   standard cubic-bezier(.22,1,.36,1)   // soft out, default
          emphasized cubic-bezier(.16,1,.3,1)
          spring  { type:"spring", stiffness:260, damping:24 }   // cards, drawers
          gentle  { type:"spring", stiffness:140, damping:20 }   // layout moves
stagger:  list .05s | grid .04s
distance: reveal 18px (matches existing fadeUp)
```
Export reusable variants: `fadeUp`, `fade`, `scaleIn`, `slideInRight`, `staggerChildren`, `listItem`, `pressable`, `hoverLift`.

### 5.2 Page and route transitions
- `AnimatePresence mode="wait"` around routes: outgoing fades + 8 px up (.18 s), incoming fadeUp (.3 s). No layout jump; scroll resets to top with smooth behavior (but restores on back navigation).
- Shared-element transition from gig card -> gig detail (Framer `layoutId` on image/title/price) with graceful fallback.
- Top **route progress bar** (gold, 2 px) during lazy-route loads and mutations.

### 5.3 Global chrome
- Header: stays sticky, gains shadow + height shrink (72 -> 60 px) on scroll; **animated nav underline that slides between active items** (`layoutId`), mobile menu as a spring slide-over with staggered links, logo ring continues slow-spin and speeds up briefly on hover.
- Bell icon: tiny shake + badge pop when a notification arrives. Avatar menu: scale-from-origin dropdown.
- Toasts: slide + fade from top-right, swipe to dismiss, progress line.

### 5.4 Home page storytelling
- Hero: staggered headline word reveal, gold "closer" word with an underline that draws itself, blurred background blobs that drift slowly (parallax on mouse move, ≤12 px), the floating gig cards (`float1`) bob at different phases, the orbital ring rotates and pins pulse on a mini radar sweep to communicate "hyper-local".
- Stat counters **count up once when scrolled into view** (`useInView`, 1.2 s, eased).
- "How it works": tab switch cross-fades content with a sliding indicator; step icons draw in sequence with a connecting line that animates its stroke.
- Category grid: staggered reveal, hover = lift + icon bounce + gold border sweep; click = ripple.
- Testimonials: drag/auto carousel with spring snap. FAQ: height-auto accordion with chevron rotation.
- Scroll reveal on every section (once, 18 px, stagger children).

### 5.5 Core flow micro-interactions
- **Buttons:** hover lift (existing), press scale .97, loading state morphs label -> spinner without width jump, success state flips to a check for 1.2 s.
- **Inputs:** floating label, focus gold ring grows in (existing), **validation error shake** (3 px, .3 s) + message slides down; success tick draws.
- **Post-a-Gig wizard:** step transitions slide left/right with direction awareness; progress bar fills smoothly; wage suggestion **counts up/down** between values and each factor row staggers in; R-12 / R-22 warnings expand in amber with a soft pulse once.
- **Ranked workers (signature moment):** on load, a short "scanning" radar animation while the search runs, then cards **fly in staggered by rank**; score bars **fill from 0** to value with easing; changing the radius triggers a **layout animation** where cards re-order/enter/exit (`layout` + `AnimatePresence popLayout`) so users literally see the ranking change; rank badge pops with spring; factor drawer slides from the right with bars filling in.
- **Booking:** confirm modal scales in from the button; on success, confetti-lite burst (canvas-confetti, ≤1 s) and the card morphs into the booking card.
- **Status stepper:** active step pulses, connector line fills on advance, completed steps pop a check.
- **Rating:** stars fill left-to-right on hover/selection with spring; submit shows a thank-you Lottie.
- **Lists/grids:** staggered entry; items removed collapse height + fade; reorder via layout animations; **optimistic updates** animate immediately and roll back with a gentle shake on failure.
- **Skeletons:** shimmer sweep for every data view (never a blank page or bare spinner); cross-fade skeleton -> content.
- **Chat:** messages slide up with spring, typing indicator three-dot wave, read receipts fade in, auto-scroll smooth.
- **Maps:** markers drop in with stagger, clusters expand with scale, selected marker bounces and its card scrolls into view and highlights (two-way sync between list and map).
- **Charts:** draw-in animations on first view (lines trace, bars grow), tooltips fade.
- **Admin tables:** row hover highlight, expandable rows with height animation, parameter timeline bars grow from validFrom to validTo.
- **Empty/error states:** small looping illustrations (Lottie or SVG) with friendly copy.

### 5.6 Smooth scrolling and parallax
Lenis (`lerp .1`) for page scroll; native scroll inside modals, drawers, chat and map. Subtle parallax only on Home hero/blobs. Anchor links scroll smoothly with header offset.

### 5.7 Performance budget for motion
Animate only `transform` and `opacity` (plus `clip-path`/`filter` sparingly); `will-change` only on actively animating elements; no layout-thrashing animations; target **60 fps** on a mid-range phone; Lighthouse Performance ≥ 90 mobile on Home and Explore; CLS < 0.05; LCP < 2.5 s; initial JS ≤ 200 kB gz via route splitting and lazy-loading heavy libs (maps, charts, lottie, confetti).

### 5.8 Interaction polish
Magnetic CTA buttons (desktop only), custom cursor NOT required, cards tilt ≤4° on hover, haptic-like press feedback, skeleton-matched layouts, view-transition API where supported with Framer fallback.

### 5.9 Reduced motion and accessibility
Wrap the app in `MotionConfig reducedMotion="user"`; under `prefers-reduced-motion`, replace movement with simple opacity fades, disable Lenis, parallax, looping animations, confetti and count-ups (show final values). Never rely on animation alone to communicate state. Provide a **Settings -> "Reduce motion"** toggle that overrides the OS value.

---

## 6. THIRD-PARTY API INTEGRATIONS

Implement each behind a **provider adapter** (`services/providers/<name>.js`) with an interface, a real implementation and a **mock/sandbox fallback that activates automatically when the API key is missing**, so the app runs fully with zero keys. Surface provider status in `/api/health` and an Admin "Integrations" panel. Document all env vars in `.env.example`.

| Capability | Primary provider | Free/zero-key fallback | Notes |
|---|---|---|---|
| Maps and tiles | **Leaflet + OpenStreetMap** (or Mapbox GL if token) | OSM tiles | Marker clustering, draggable pin, radius circle drawn from `radiusKm` |
| Geocoding / autocomplete | **Google Places** or **Mapbox Geocoding** | **Nominatim / Photon** (rate-limited, debounce 400 ms, cache) | Restrict to India; store GeoJSON `[lng,lat]` |
| Payments (₹) | **Razorpay** (test mode): Orders API + Checkout + webhook signature verification | Mock gateway that simulates success/failure | `Booking.paymentStatus: Pending -> Paid`; idempotent webhook; store payment id; receipts |
| Image/file uploads | **Cloudinary** (signed uploads, transformations) | Local disk `/uploads` with size/type limits | Avatars, gig photos, ID docs (private) |
| Email | **Resend** or **Nodemailer (SMTP)** | Console/Ethereal preview | Verification, reset, booking, reminders, receipts (React Email or MJML templates) |
| SMS / OTP (optional) | **MSG91** or **Twilio Verify** | Console OTP `123456` in dev | Phone verification (R-17 format) |
| OAuth | **Google Identity Services** | disabled if no client ID | Link to existing email account |
| Real-time | **Socket.IO** (self-hosted) | n/a | Redis adapter optional for scaling |
| Web push (optional) | **web-push** (VAPID) | disabled | Booking and chat alerts |
| AI assist (optional) | **Gemini API** (or any LLM) | heuristic template | (a) "Improve my gig description" and auto-suggest category/skill/duration from free text on Post-a-Gig; (b) worker bio helper. **AI never touches rules, ranking or pricing**: it only fills form fields the user can edit |
| Analytics / errors | **Sentry** (optional), **PostHog** (optional) | no-op | Respect cookie consent |
| Reverse geocode / distance | in-house **haversine** (already in `rankingEngine.js`) + Mongo `$geoNear` | n/a | Keep 0.1 km rounding |

Security for integrations: secrets only via env, never shipped to the client; verify Razorpay and webhook signatures server-side; validate file MIME/size; signed Cloudinary uploads; never log PII or tokens.

---

## 7. DATA MODEL ADDITIONS (extend, do not break existing fields)

Add: `Session` (refresh tokens), `Notification`, `Message` + `Conversation` (per booking), `Payment`, `Report` (disputes/flags), `SavedGig`, `SavedWorker`, `Verification` (ID docs, status), `Availability` (weekly slots + exceptions), `PricingConfig` (versioned base rates/factors). Extend `User` (emailVerified, avatarUrl, googleId, lastLoginAt, notificationPrefs), `WorkerProfile` (bio, serviceRadiusKm, verified, earningsTotal), `Gig` (photos[], address, cancelledReason, expiresAt, viewCount), `Booking` (startedAt, completedAt, amount, platformFee, paymentId). Keep `history[]` on Booking for the status audit trail. Add TTL index for expired tokens and stale OTPs.

---

## 8. TESTING AND QUALITY GATES

- **API:** Jest (ESM) + Supertest + `mongodb-memory-server` (replica set). Cover every route, role matrix (401/403), the single error shape, R-01..R-22 through HTTP, concurrent booking race, payment webhook idempotency, auth refresh rotation, rate-limit behavior. Keep the 35 engine tests and add pricing parity tests.
- **Web:** Vitest + React Testing Library for components/forms; **MSW** for API mocking.
- **E2E:** Playwright for golden paths: signup -> post gig -> see wage suggestion -> view ranked workers -> book -> pay (mock) -> worker progresses status -> rate; admin adds a parameter version and the ranking radius changes accordingly. Add visual/trace artifacts and run at 375 px, 768 px and 1440 px.
- **Coverage targets:** engines 100%, services ≥ 85%, overall ≥ 80%.
- **Static:** ESLint + Prettier + TypeScript strict on web and shared (convert the web app to TypeScript; api may stay JS with JSDoc or move to TS, record the decision). Husky + lint-staged.
- **A11y/perf:** axe checks in Playwright, Lighthouse CI thresholds from 5.7.
- Use Antigravity's **browser agent** to visually verify every page at the three breakpoints and attach screenshots/recordings to each phase's artifact.

---

## 9. DEVOPS AND DOCS

- `docker-compose.yml`: `mongo` (replica set init), `api`, `web` (nginx static), optional `redis`, `mailhog`. One command: `docker compose up`.
- `.env.example` for api and web with every variable commented; zero-key mode documented.
- GitHub Actions: install, lint, typecheck, test (api/web), build, Playwright smoke, Docker build.
- Deployment recipes in README: **Render/Railway** (api), **Vercel/Netlify** (web), **MongoDB Atlas** (db), env checklist.
- Docs: `README.md` (quick start in ≤ 5 commands, screenshots/GIFs), `ARCHITECTURE.md` (diagram of engines E1/E2/E3, data flow, sequence for "post -> rank -> book -> pay"), `API.md`, `MOTION.md`, `DECISIONS.md`, the Gate 2 -> code mapping table updated to new file paths.

---

## 10. EXECUTION PLAN (follow in order; each phase ends with green tests + browser verification + a short summary artifact)

**Phase 0 — Baseline and audit.** Run the current app with a real/in-memory MongoDB; fix whatever breaks; write failing-then-passing smoke tests for every existing route; produce `docs/AUDIT.md`. *Exit:* all existing flows work end to end, 35 tests green.

**Phase 1 — Foundations.** Monorepo + workspaces, shared package (zod, enums), ESM api, split models, Tailwind build, TS on web, lint/format, Docker, CI. *Exit:* app behaves exactly as before on the new foundation.

**Phase 2 — Backend hardening and engines.** Validation middleware, security stack, auth v2 (refresh, verify, reset, Google), pagination/indexes, N+1 fix, transactional booking, pricing port + parity tests, logging, OpenAPI. *Exit:* API test suite ≥ 85% on services; race test passes.

**Phase 3 — Design system and motion layer.** UI kit, motion tokens/variants, route transitions, Lenis, skeletons, toasts, reduced-motion support, `docs/MOTION.md`. *Exit:* Storybook-style `/_kit` demo route shows every component and animation.

**Phase 4 — Public experience.** Home storytelling, Explore with filters + map, Gig detail, auth pages. *Exit:* Lighthouse and a11y thresholds met.

**Phase 5 — Customer journey.** Post-a-Gig wizard with live pricing, My Gigs, Ranked Workers signature animation + factor drawer, booking, status stepper. *Exit:* Playwright golden path (customer side) green.

**Phase 6 — Worker journey and real-time.** Profile/availability, applications, job lifecycle, Socket.IO notifications and chat, dashboards. *Exit:* two-browser real-time test passes.

**Phase 7 — Payments, uploads, email, notifications.** Razorpay (test), Cloudinary, email templates, push, receipts, reminders/jobs. *Exit:* payment webhook idempotency test passes; every provider works in mock mode with no keys.

**Phase 8 — Admin and analytics.** Dashboard charts, parameter timeline, match-register explorer, reports queue, integrations panel. *Exit:* changing a parameter version measurably changes ranking results in an E2E test.

**Phase 9 — AI assist (optional), PWA, polish.** Gig description helper, PWA, command palette, settings, empty/error/404 states, final motion pass, copy pass. *Exit:* full Playwright suite + Lighthouse CI green.

**Phase 10 — Release.** Seed v2, README with GIFs, deployment recipes, final audit against Sections 2 and 4 (tick every invariant and feature), tag `v1.0.0`.

---

## 11. WORKING RULES FOR THE AGENT

1. Plan artifact first; update it as you go. Commit at the end of each phase with a clear message.
2. Before changing a file, read it and its tests. Prefer **refactor-with-tests** to rewrites; never weaken or delete a test to make it pass.
3. Run the terminal commands yourself (install, test, build, dev servers). Fix failures rather than reporting them.
4. Verify UI with the **browser agent** at 375 / 768 / 1440 px; attach screenshots and a short recording for the Ranked-Workers animation, the Post-a-Gig wizard and the payment flow.
5. No placeholder text, `TODO`s, dead buttons, `console.log` noise, or lorem ipsum in the final product. Every button does something; every list has loading, empty and error states.
6. Keep the app fully usable **without any API keys** (mock providers) and fully upgraded **with** keys.
7. Keep the Gate 2 traceability: when you add a rule, API or engine behavior, add it to the mapping table in the README.
8. Anything uncertain -> decide, note it in `docs/DECISIONS.md`, move on.

---

## 12. DEFINITION OF DONE

- Every feature in Section 4 works for its role, with server-side authorization.
- Every invariant in Section 2 is covered by an automated test.
- Motion system in Section 5 is implemented, documented, performant (5.7) and respects reduced motion (5.9).
- All providers in Section 6 have working real and mock modes.
- `docker compose up` (or the 5-command quick start) gives a seeded, fully working app at a single URL; demo logins work.
- Lint, typecheck, unit, API, E2E, a11y and Lighthouse gates all pass in CI.
- Final report: what was built, what was decided (link to DECISIONS.md), how to run, how to add real API keys, and known limitations.

**Begin now: produce the Plan artifact, then start Phase 0.**
