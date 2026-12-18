# WorkNest Design Plan: "The Notice Board"

## 1. Design Thesis & Metaphor
WorkNest is modelled after the quintessential Indian neighbourhood notice board—the society glass-cased board, the chai-stall flyer with serrated tear-off contact numbers, the local plumber's pinned visiting card. 

Rather than treating gigs as identical SaaS cards arranged in a mechanical grid, WorkNest treats gigs as physical **notices**:
- Printed on cool pale paper (`--paper`), pinned with a single brass/marigold pin (`--marigold`).
- Sized by real urgency (High urgency gets a larger footprint and a gulal tape band; Low urgency is neat and compact).
- Featuring a physical **notched tear-off tab** along the bottom edge that peels forward on hover/focus to reveal the primary action ("Apply" or "View applicants").
- Featuring the **Hour Ruler**: a precision 24-hour horizontal instrument that visualises time windows (2–6 hours) rather than forcing cognitive translation of timestamps.
- Grounded in neighbourhood proximity via **Distance Rings**: concentric radial rings (5, 10, 15, 25 km) that plot workers at their actual bearings and distances.
- Certified by the **Rubber Stamp**: physical ink stamps ("Booked", "Paid", "Completed", "Rated") that impact onto the paper surface.

---

## 2. Token System

### 2.1 Color Palette
| Token | Hex Value | Semantic Role | WCAG Contrast |
|---|---|---|---|
| `--ink` | `#0F2F26` | Primary typography, deep surfaces, dark accent borders | 12.8:1 on `--chalk` (AAA) |
| `--marigold` | `#F5A524` | Action primary, active Hour Ruler window, pin head | 3.4:1 large / high-vis accent |
| `--peacock` | `#0E6E78` | Interactive links, selection rings, map water/roads | 4.8:1 on `--chalk` (AA) |
| `--chalk` | `#E7EEE8` | Page canvas background: cool pale green-grey (**never warm cream**) | Base canvas |
| `--paper` | `#FBFBF6` | Notice surface, form slip inputs, modal cards | 1.1:1 canvas delta, paper feel |
| `--gulal` | `#D93F6A` | **Strictly reserved**: High urgency tape & hard rule errors (R-01..R-22) | 5.2:1 on `--paper` (AA) |
| `--sage` | `#8FA89B` | Secondary text, disabled states, ruler tick marks | 4.6:1 on `--ink` (AA) |
| `--ink-night` | `#0A1F19` | Night-shift dark background | 14.1:1 with `--paper` text |

### 2.2 Typography
- **Headings & Numbers:** `Bricolage Grotesque` (variable `wght` 200–800, `wdth` 75–100, `opsz`). Width axis is used expressively: condensed & heavy for prominent headlines and ₹ amounts; standard width for section subheads. Letter-spacing tight (`-0.03em`).
- **Body & Controls:** `Mukta` (Latin + Devanagari, weights 300–700). High legibility, native Hindi support, `font-variant-numeric: tabular-nums` on all currencies, hours, distances, and scores.
- **Fluid Scale (clamp):**
  - Display 1: `clamp(2.5rem, 5vw, 5.5rem)` (40–88px, line-height 0.95)
  - Display 2: `clamp(1.75rem, 3.5vw, 2.5rem)` (28–40px, line-height 1.05)
  - Heading 1: `22px` (line-height 1.2)
  - Body Large: `18px` (line-height 1.5)
  - Body Regular: `16px` (line-height 1.55, max measure 68ch)
  - Caption / Metadata: `14px` (tabular figures)
  - Tick / Micro: `12px` (tabular figures)

### 2.3 Shape, Depth & Surface Texture
- **Corner Radii Hierarchy:**
  - Controls & Buttons: `10px`
  - Notices (Gig cards): `4px` with top-right notched clip-path (`clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)`)
  - Sheets & Dialogs: `20px`
  - Badges & Avatars: `9999px` (circular)
- **Shadows:** Short, offset, tinted with `--ink` at low alpha (`0 1px 2px rgba(15,47,38,0.06), 0 8px 18px -4px rgba(15,47,38,0.18)`).
- **Physical Details:** 1px faint horizontal fold line across notices at 62% height; subtle SVG noise texture (opacity ≤ 3.5%) applied to notices and board backgrounds.

---

## 3. Layout Concept & Grid
- **12-Column Asymmetric Grid:** 1280px maximum container width with 24px gutters.
- **Asymmetric Splits:** 7/5 or 8/4 splits to prioritize primary operational tools (e.g. Distance Rings on left, Ranked list on right).
- **Surface Transitions:** Clean boundary transitions (Chalk page -> Paper notices -> Deep Ink action bands) replacing arbitrary hairline divider rules.

---

## 4. Key Screen ASCII Wireframes

### 4.1 Home: The Live Neighbourhood Notice Board
```
+---------------------------------------------------------------------------------+
| [WorkNest Logo]           Find gigs    Post a gig             Log in   [Sign up]|
+---------------------------------------------------------------------------------+
|                                                                                 |
|  Two hours of help,                 +-----------------------------------------+ |
|  a few streets away.                | [Live Board Canvas - Cool Chalk]        | |
|                                     |    (P) [Pinned Notice 1: Plumbing]      | |
|  Post a small job. Get a ranked     |        - Mini Hour Ruler: 17:00-20:00   | |
|  list of people nearby, with        |        - Rs 650  [Tear-off: Apply]      | |
|  verifiable reasons.                |    (P) [Pinned Notice 2: Tutor] (peeled)| |
|                                     |        - Mini Hour Ruler: 14:00-16:00   | |
|  [ Post a gig ]                     |    (P) [Notice 3: High Urgency Gulal]   | |
|  Near [ Indiranagar, Bengaluru v ]  +-----------------------------------------+ |
|                                                                                 |
|---------------------------------------------------------------------------------|
|  LIVE ACTIVITY: 42 gigs open right now in Bengaluru  *  18 helpers within 5 km  |
|---------------------------------------------------------------------------------|
|                                                                                 |
|  HOW IT WORKS (Interactive UI Micro-Demos)                                      |
|  [ For Posters / For Helpers Toggle ]                                           |
|  1. Post in minutes       2. Clear Matching Factors     3. Confirmed & Protected|
|  [Mini Hour Ruler snaps]  [Factor Bar fills weights]    [Rubber Stamp impacts]  |
|                                                                                 |
|  TOP CATEGORIES (Typographic Index with Glyphs)                                 |
|  01. Home Repairs   02. Tutoring    03. Delivery    04. Tech Help   05. Events  |
|                                                                                 |
|  TRANSPARENCY & AUDIT REGISTER EXCERPT                                          |
|  [ Sample Decision Record: Gig #8491 -> Ravi K. matched with score 0.88 (98%) ] |
+---------------------------------------------------------------------------------+
```

### 4.2 Post a Gig: The 4-Step Form Slip & Live Notice Preview
```
+---------------------------------------------------------------------------------+
| Back to Board              POST A GIG (Under 90 Seconds)                        |
+----------------------------------------+----------------------------------------+
| STEP FORM SLIP                         | LIVE NOTICE PREVIEW                    |
|                                        |                                        |
| 1. WHAT                                |   +----------------------------------+ |
| Title: [ Fix kitchen sink leak       ] |   | (Pin) FIX KITCHEN SINK LEAK      | |
| Category: [ Plumbing v ]               |   |       Indiranagar, Bengaluru     | |
|                                        |   |                                  | |
| 2. WHEN (Hour Ruler)                   |   | [ Mini Hour Ruler Preview ]      | |
| [===|=======|===|====================] |   |   Window: Sat 18:00 - 21:00 (3h) | |
| Start: 18:00   Duration: 3h (snaps 2-6)|   |                                  | |
|                                        |   | Rs 640  [Wage Receipt Estimate]  | |
| 3. WHERE                               |   |   Base: Rs 480                   | |
| Address: [ 12th Main Indiranagar     ] |   |   Evening modifier: +Rs 160      | |
| [ Draggable Pin & Radius Circle ]      |   |                                  | |
|                                        |   | [ Tear-off Tab: Ready to Post ]  | |
| 4. PRICE & WAGE RECEIPT                |   +----------------------------------+ |
| Suggested: Rs 640 | Your Budget: [640] |                                        |
|                                        | [ STAMP ANIMATION ON SUBMIT: "POSTED" ]|
| [ Post Gig Now -> ]                    |                                        |
+----------------------------------------+----------------------------------------+
```

### 4.3 Ranked Shortlist: Proximity Radial + Explainable Factor Bars
```
+---------------------------------------------------------------------------------+
| < My Gigs   |  Fix Kitchen Sink   *   Sat 18:00-21:00   *   Indiranagar, 3 km   |
+-------------------------------------+-------------------------------------------+
| DISTANCE RINGS (Proximity Proof)    | RANKED WORKERS (Explainable Shortlist)    |
|                                     |                                           |
|               ( 25 km )             | #1  Ravi Kumar (Verified)          Rs 640 |
|            ( 15 km )                |     [==Distance==|==Skill==|=Avail=|=Rate=] |
|         ( 10 km )                   |     Distance: 0.8 km (0.28/0.30)  Skill: 5/5|
|       ( 5 km )                      |     [Hour Ruler: Free in 18:00-21:00 slot]|
|           . 2                       |     "0.8 km away, 4.9 rating, 34 jobs"    |
|        . 1     (GIG)                |     [ Compare ]             [ Book Ravi ] |
|               . 3                   | ----------------------------------------- |
|                                     | #2  Meena Sundaram (Verified)      Rs 600 |
| Radius Control: ---[o]------ 15 km  |     [===Dist===|===Skill===|=Avail=|=Rate=] |
| (Drag slider to widen search)       |     Distance: 2.1 km  Rating: 4.8         |
|                                     | ----------------------------------------- |
| R-21 Notice: 4 workers qualified.   | #3  Suresh P.                      Rs 700 |
+-------------------------------------+-------------------------------------------+
```

---

## 5. Review Against Anti-Patterns & Revisions Log

| Default / Generic Anti-Pattern | Rejection Reason | WorkNest Replacement & Decision |
|---|---|---|
| Warm cream background (`#FDFBF7`) + terracotta accent | Generic agency / lifestyle template look | Cool pale green-grey (`--chalk` `#E7EEE8`) canvas + forest lineage `--ink` |
| Standard SaaS bento grid with identical white rounded cards | Predictable, lacks tactile identity | Physical paper notices with 4px radius, top-right cut corner, marigold pin, 12° peel tab |
| Abstract icons / emojis for gig categories | Cheapens experience, inconsistent across OS | Custom 24px marker-stroke vector icon set with consistent 1.75px stroke width |
| Tracked ALL-CAPS uppercase eyebrows (`OVERVIEW`, `STATS`) | Screams template dashboard | Clear sentence case with metadata counts (`Open gigs near Indiranagar (6)`) |
| Floating blobs, gradient washes, glassmorphism | Superfluous decoration that obscures content | Authentic paper textures (≤3.5% SVG noise), physical fold lines, clean surfaces |
| Static "Score: 0.84" match ratings | Opaque, fails product's core explainability thesis | Interactive 5-segment Factor Bar with explicit proportional weights and soft rule flags |
| Date pickers with generic dropdowns | High cognitive load for 2–6 hour micro-gigs | The Hour Ruler: visual 24h interactive strip with hard snaps and free/busy collision rendering |
