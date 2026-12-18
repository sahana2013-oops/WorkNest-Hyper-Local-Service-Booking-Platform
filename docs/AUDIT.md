# Phase 0 Audit Report: Baseline Verification & Gap Analysis

**Date:** 2026-11-17  
**Status:** Completed  
**Tests Passing:** 50/50 Jest tests (35 baseline engine invariants + 15 live MongoDB integration smoke tests) + 7/7 Pytest pricing tests.

---

## 1. Executive Summary

WorkNest is a hyper-local micro-gig marketplace designed for India. The codebase was provided with an initial prototype comprising a React Vite frontend (client), an Express + Mongoose API (server), and a Python Flask pricing service (pricing). 

Historically, the API routes had never been executed against a live MongoDB instance in CI/build environments. In Phase 0, we connected the application to a live local MongoDB instance (`mongodb://127.0.0.1:27017/worknest`), executed the seed script, created a full integration smoke test suite covering all REST endpoints (`tests/routes.test.js`), and verified all 35 baseline engine tests and 7 pricing tests.

All existing flows and invariants now pass against a live database.

---

## 2. Test Verification Matrix

| Test Suite | File | Tests | Status | Execution Time | Notes |
|---|---|---|---|---|---|
| Rule Engine (E1) | `server/tests/ruleEngine.test.js` | 27 | PASS | ~1.5s | Verifies R-01..R-22 boundary conditions & parameter limits |
| Ranking Engine (E2) | `server/tests/rankingEngine.test.js` | 8 | PASS | ~1.2s | Verifies 2dsphere scoring, distance rounding, tie-breaking, register writes |
| Route Smoke Tests | `server/tests/routes.test.js` | 15 | PASS | ~3.5s | Live HTTP integration against local MongoDB with supertest |
| Pricing Engine (E3) | `pricing/test_pricing.py` | 7 | PASS | ~1.3s | Verifies base rates, duration modifiers, urgency, weekend adjustments |

---

## 3. Discrepancies, Gaps & Architectural Technical Debt

### 3.1 Backend Architecture
1. **Model Monolith:** All schemas (`User`, `WorkerProfile`, `Gig`, `Application`, `Booking`, `Rating`, `RuleParameter`, `MatchRegister`, `PricingRecommendation`, `AuditLog`) are housed in a single file (`server/src/models/index.js`). They must be split into dedicated, modular Mongoose schema files.
2. **Module System:** Server uses CommonJS (`require`). Must be modernized to ECMAScript Modules (ESM, `"type": "module"`).
3. **Validation & Error Handling:** Input validation is currently manual (`if (!req.body[f])`). A unified Zod schema layer (`packages/shared`) and express validation middleware must enforce the strict error shape `{ ok: false, code, ruleId, message }`.
4. **Security Hardening:** Current server lacks `helmet`, `express-rate-limit`, `express-mongo-sanitize`, `hpp`, `cookie-parser`, and strict CORS policies.
5. **Session Management (Auth v2):** Tokens are 24-hour non-refreshable JWTs with no server-side revocation. Target is 15-minute access JWT + rotating httpOnly refresh tokens in a `Session` collection.
6. **Ranking N+1 Performance:** `rankingEngine.js` performs individual `busyFor(worker._id)` queries for each candidate. This must be replaced with a single aggregated pipeline.
7. **Race Conditions in Booking (R-14):** Double-booking prevention currently relies on non-transactional checks. Needs MongoDB transactions or atomic conditional updates.
8. **Python Flask Dependency:** The E3 pricing engine runs in Python/Flask on port 5001, breaking pure MERN deployment. It must be ported to native Node.js (`engines/pricingEngine.js`) with 100% vector parity before retiring Flask.

### 3.2 Frontend Architecture
1. **Tailwind via CDN:** `client/index.html` loads Tailwind via `<script src="https://cdn.tailwindcss.com"></script>`, causing flash of unstyled content, lack of build-time pruning, and missing production optimization. Must transition to PostCSS + Tailwind build.
2. **Missing Animation Infrastructure:** Prototype has rudimentary CSS animations (`float1`, `spin-ring`, `fadeUp`) but lacks Framer Motion, Lenis smooth scrolling, layout animations, and gesture micro-interactions.
3. **No TypeScript:** Client is pure JSX without type safety. Must be migrated to TypeScript (`apps/web`).
4. **State Management:** Prototype relies on ad-hoc fetch and local state without TanStack Query caching, Zustand stores, or React Hook Form resolvers.
5. **Missing Features:** Real-time chat, map views (Leaflet/OSM), file uploads, in-app notification bell, booking status steppers, receipt PDF generation, and comparison drawers.

---

## 4. Phase 0 Exit Sign-Off

- [x] Connected to live MongoDB and verified seed data.
- [x] All 35 baseline Jest tests passing.
- [x] All 7 pricing pytest tests passing.
- [x] 15 new supertest integration smoke tests passing against live routes.
- [x] Audit report generated and committed.
