# WorkNest Motion System Guide (`MOTION.md`)

This document defines the cinematic, tasteful motion design system implemented across the WorkNest platform.

---

## 1. Core Principles

1. **Purpose-Driven:** Motion communicates cause-and-effect (e.g. ranking search scanning, radius slider expansion, wage count-up).
2. **Subtle & Snappy:** Default interaction duration is 180ms–300ms using soft exponential deceleration (`cubic-bezier(0.22, 1, 0.36, 1)`).
3. **Respect Reduced Motion:** Strictly honors `prefers-reduced-motion: reduce` and user-controlled settings toggle, swapping spatial translations for simple opacity fades.
4. **Performance First:** All animations target composite properties (`transform`, `opacity`) aiming for 60fps on mid-range mobile devices.

---

## 2. Motion Tokens (`apps/web/src/motion/tokens.ts`)

### 2.1 Durations
- `fast`: `0.18s` (buttons, tooltips, tags, exits)
- `base`: `0.30s` (modals, dropdowns, list entries, route crossfades)
- `slow`: `0.50s` (drawers, steppers, complex wizard transitions)
- `hero`: `0.80s` (landing page reveals, radar sweeps)

### 2.2 Easings & Springs
- `standard`: `cubic-bezier(0.22, 1, 0.36, 1)` (soft out curve)
- `emphasized`: `cubic-bezier(0.16, 1, 0.3, 1)` (dramatic hero entry)
- `spring.default`: `{ stiffness: 260, damping: 24 }` (cards, dialogs, drawers)
- `spring.gentle`: `{ stiffness: 140, damping: 20 }` (layout reordering, radar waves)

---

## 3. Reusable Variants

| Variant | Target Properties | Typical Use |
|---|---|---|
| `fadeUp` | `y: 18 -> 0`, `opacity: 0 -> 1` | Section reveals, page headers, cards |
| `fade` | `opacity: 0 -> 1` | Backdrop overlays, tooltips |
| `scaleIn` | `scale: 0.95 -> 1`, `opacity: 0 -> 1` | Confirmation modals, rating stars pop |
| `slideInRight` | `x: 100% -> 0` | Factor breakdown drawer, filter sheet |
| `staggerChildren` | Stagger offset `0.04s - 0.05s` | Ranked workers grid, category chips |
| `pressable` | `whileTap: scale(0.97)` | Buttons, clickable pills, icon actions |
| `hoverLift` | `whileHover: y(-5px), shadow` | Gig cards, feature tiles |
| `shakeError` | `x: [-4px, 4px, -4px, 0]` | Form validation error alerts |

---

## 4. Key Choreographed Moments

1. **Radar Scanning & Ranked Workers (Signature Moment):**
   - Live radar sweep pulses with expanding gold rings.
   - Workers fly in staggered by rank (`#1`, `#2`, `#3`).
   - Score progress bars animate from 0% to score value using spring easing.
   - Adjusting the search radius slider executes smooth Framer Motion `layout` repositioning.
2. **Post-a-Gig Wizard & Wage Suggestion:**
   - Multi-step wizard slides left/right with direction awareness.
   - Wage suggestion counter dynamically counts up/down between parameter updates.
   - Factor itemization rows expand smoothly with soft warnings (R-12/R-22) in amber.
3. **Booking & Confetti:**
   - Modal scales in from the book trigger button.
   - Booking confirmation triggers a gentle canvas-confetti burst (≤1.0s).
   - Stepper line fills forward (`Assigned` -> `In-Progress` -> `Completed`).
