# WorkNest Interaction Inventory & Control Verification

This document catalogs every interactive control across all WorkNest routes, its target role, interaction mechanism, and verified outcome.

---

## 1. Global Navigation & Chrome (`Header.jsx`)

| Control | Type | Selector / Location | Role Access | Verified Outcome |
|---|---|---|---|---|
| WorkNest Brand Logo | Link | Top Left Header | All | Navigates to `/` (The Board). Retains state and active city. |
| The Board | NavLink | Header Nav | All | Navigates to Home (`/`). Active indicator underline slides via `layoutId`. |
| Explore Notices | NavLink | Header Nav | All | Navigates to `/gigs`. Renders notice board view by default. |
| Post a Gig | NavLink | Header Nav | Customer | Navigates to `/post`. Displays 4-step form slip. |
| My Bookings | NavLink | Header Nav | Customer / Worker | Navigates to `/bookings`. Displays active booking timelines. |
| My Availability | NavLink | Header Nav | Worker | Navigates to `/profile`. Displays seven Hour Rulers for schedule painting. |
| Admin Traces | NavLink | Header Nav | Admin | Navigates to `/admin`. Renders parameters, MatchRegister, and metrics. |
| UI Kit / Motion | NavLink | Header Nav | All | Navigates to `/_kit`. Interactive signature instrument laboratory. |
| Notification Bell | Button | Header Right | Authenticated | Triggers bell swing animation, pops alert toast, clears unread badge. |
| User Profile Pill | Menu Button | Header Right | Authenticated | Toggles dropdown drawer displaying user role and Logout action. |
| Log Out | Button | User Dropdown | Authenticated | Invalidates session cookie, clears localStorage JWT, redirects to `/auth`. |
| Mobile Tab: Board | Tab NavLink | Bottom Bar (<768px) | All | Switches to Home view. |
| Mobile Tab: Explore | Tab NavLink | Bottom Bar (<768px) | All | Switches to Explore masonry board. |
| Mobile Action Pin | Floating Action | Bottom Bar (<768px) | Role-specific | Customer: Post Gig (`/post`); Worker: Profile (`/profile`). |
| Mobile Tab: Bookings | Tab NavLink | Bottom Bar (<768px) | All | Switches to Bookings timeline. |

---

## 2. The Notice Board (`Home.jsx`)

| Control | Type | Location | Verified Outcome |
|---|---|---|---|
| City Switcher Dropdown | Select | Hero | Updates selected city (Bangalore, Mumbai, Delhi, Pune, Hyderabad, Chennai, Jaipur, Kolkata), repins board with city notices, updates real API counters. |
| Pinned Notices | Drag & Click | Hero Board | Notices drag with rotation and spring bounce; clicking navigates to `/gigs/:id`. |
| "Post a gig" Primary Button | Button | Hero | Routes to `/post` with pre-selected city context. |
| "For Job Posters / Helpers" | Segmented Toggle | How It Works | Switches interactive micro-demos between Poster and Worker workflows. |
| Demo Hour Ruler | Interactive Slider | Step 1 Demo | Segment drags across 24 hours, snaps between 2 and 6 hours. |
| Demo Factor Bar | Progress Segments | Step 2 Demo | Segments expand with ink-fill; hovering shows exact proportional weight. |
| Demo Rubber Stamp | Visual Stamp | Step 3 Demo | Impacts with -4° rotation and ink-bleed SVG filter. |
| Category Directory List | Interactive List | Categories Section | Hovering reveals trade niches; clicking filters Explore view by category. |
| Match Register Excerpt | Collapsible Drawer | Trust Section | Displays raw anonymised decision record `#MR-84192` with rule outcomes. |
| "Browse open notices" CTA | Button | Bottom Band | Routes to `/gigs`. |

---

## 3. Explore & Search (`Explore.jsx`)

| Control | Type | Location | Verified Outcome |
|---|---|---|---|
| View Mode Switcher | Segmented Toggle | Header | Toggles between Board (masonry notices), List (dense rows with ruler), and Map (Leaflet map). |
| City Filter Chip | Select | Filter Bar | Filters notices by city without full page reload; syncs to URL query. |
| Category Filter Chip | Select | Filter Bar | Filters notices by category; syncs to URL query. |
| Urgency Filter Chip | Select | Filter Bar | Filters by High (needed today), Medium, or Low. |
| "When: Hour Ruler" Chip | Drawer Trigger | Filter Bar | Opens side drawer with Hour Ruler range slider to filter by time window. |
| Search Input | Debounced Input | Filter Bar | Filters gig titles and descriptions with 250ms debounce. |
| Notice Tear-Off Tab | Interactive Button | Notice Bottom | Peels 12° on hover; triggers 1-tap application for workers. |

---

## 4. Post a Gig (`PostGig.jsx`)

| Control | Type | Step | Verified Outcome |
|---|---|---|---|
| Step 1: Title Input | Form Input | 1. What | Enforces descriptive title; updates live notice preview title in real time. |
| Step 1: Category Select | Select | 1. What | Populates trade skill dropdown; updates category badge on notice preview. |
| Step 1: Skill Select | Select | 1. What | Enforces R-11 trade match; recalculates base wage rate. |
| Step 1: Next Button | Button | 1. What | Validates required fields; advances to Step 2. |
| Step 2: Hour Ruler Slider | Accessible Slider | 2. When | Drags start time (15-min intervals); drags duration handle; hard snaps to 2–6h (R-04). Hatches past hours (R-06). |
| Step 2: Urgency Selector | 3-Card Group | 2. When | Selects Low / Medium / High. High attaches gulal tape strip to preview notice and triggers R-22 check. |
| Step 3: City Dropdown | Select | 3. Where | Centers Leaflet map on city coordinates; updates radius boundary. |
| Step 3: Interactive Map | Draggable Pin | 3. Where | Draggable marker and 15 km radius circle; clicking map moves marker and updates GeoJSON coordinates. |
| Step 4: Suggested Wage Box | Dynamic Receipt | 4. Price | Automatically computes base rate, duration modifier (+10% / -5%), urgency modifier (+25%), and displays recommended total. |
| Step 4: Budget Input | Number Input | 4. Price | Compares against suggested wage; displays R-12 soft warning if deviation > 30%. |
| Step 4: "Post Gig to Board" | Primary Submit | 4. Price | Submits gig to API; plays "Posted" stamp animation onto preview notice; routes to Ranked Shortlist. |

---

## 5. Ranked Shortlist (`Ranked.jsx`)

| Control | Type | Location | Verified Outcome |
|---|---|---|---|
| Distance Rings Canvas | Radial SVG | Left Sticky | Concentric rings at 5, 10, 15, 25 km; plots workers at real bearing and distance; clicking dot selects worker row and draws dashed line to center. |
| Radius Slider | Range Control | Distance Rings | Updates search radius (5–25 km); triggers dynamic re-ranking query and layout reordering. |
| R-21 Widen Radius Button | Action Button | Thin Results Banner | Expands search radius to 25 km when fewer than 3 workers match. |
| 5-Segment Factor Bar | Progress Bar | Worker Row | Displays exact weighted contributions (Dist .30, Skill .25, Avail .15, Rating .20, Exp .10); hover reveals numeric breakdown. |
| Schedule Check Mini Ruler | Mini Instrument | Worker Row | Displays worker's booked intervals and highlights collision-free slot. |
| "Why this person?" Link | Drawer Trigger | Worker Row | Opens Match Audit Drawer showing R-01..R-22 rule verification log. |
| "+ Compare" Button | Multi-Select | Worker Row | Selects up to 3 workers; opens floating compare bar. |
| "Compare Side-by-Side" | Modal Trigger | Compare Bar | Opens side-by-side modal with stacked Factor Bars. |
| "Book Worker" Button | Modal Trigger | Worker Row | Opens Booking Confirm Modal showing worker name, time slot, and fixed wage. |
| "Confirm & Book" | Submit Button | Booking Modal | Calls `/gigs/:id/book` in race-safe transaction (R-14); plays "Booked" stamp impact animation; routes to `/bookings`. |

---

## 6. Bookings & Worker Workbench (`Bookings.jsx`)

| Control | Type | Location | Verified Outcome |
|---|---|---|---|
| Dashboard Tabs | Segmented Tabs | Top Bar | Customer: My Posted Gigs / Active Bookings; Worker: Assigned Work / Applications. |
| Booking Timeline Ruler | Live Instrument | Booking Card | Displays start-to-end window with live teal "now" marker and status ticks (Assigned → In-progress → Completed). |
| "Booking Chat" Button | Drawer Trigger | Booking Card | Opens real-time Socket.IO chat drawer with message settle animations. |
| "Pay ₹ Amount" Button | Action Button | Booking Card | Marks booking as Paid; updates payment status badge to completed green. |
| "Advance to [Status]" | Action Button | Booking Card | Progresses status forward-only (Assigned → In-progress → Completed) enforcing R-13. |
| "★ Rate Experience" Button | Modal Trigger | Booking Card | Opens two-way rating modal upon completion. |
| Star Rating Picker | 1-5 Star Buttons | Rating Modal | Sets score 1 to 5; enforces written comment for ratings ≤ 2 stars (R-09). |
| Submit Certified Rating | Submit Button | Rating Modal | Submits rating; triggers "Rated" rubber stamp animation; persists to reputation engine. |

---

## 7. Worker Profile & Availability (`Profile.jsx`)

| Control | Type | Location | Verified Outcome |
|---|---|---|---|
| Live Status Toggle | Pill Button | Top Header | Toggles between "Active for Gigs" (green) and "Paused" (grey). |
| Skill Selection Chips | Interactive Chips | Skills Section | Toggles trade competencies; enforces at least one verified skill. |
| Hourly Rate Input | Number Input | Rate Section | Enforces positive rate ceiling (R-11). |
| GPS Update Button | Geolocation | Location Section | Calls browser navigator.geolocation; updates coordinates and refreshes timestamp; clears R-18 stale warning. |
| 7 Daily Hour Rulers | Stacked Sliders | Availability Section | Drags working hours independently for Mon, Tue, Wed, Thu, Fri, Sat, Sun. |
| Rating Histogram | Visual Breakdown | Reviews Section | Shows certified distribution of 5, 4, 3, 2, 1 star customer reviews. |

---

## 8. Admin Console (`Admin.jsx`)

| Control | Type | Location | Verified Outcome |
|---|---|---|---|
| 7-Day GMV Area Chart | Recharts Area | Overview Tab | Visualizes daily transaction volume with responsive draw-in. |
| Parameter Versions Timeline | Version List | Parameters Tab | Displays validFrom → validTo ranges for all rule parameters (B1). |
| "+ Add Parameter Version" | Modal Trigger | Header / Params Tab | Opens version creation modal; validates parameter overlap. |
| Suspend / Reactivate User | Action Button | User Registry Tab | Calls `/admin/users/:id/suspend`; toggles account access. |
| MatchRegister Search Input | Filter Input | Register Tab | Filters decision records in real-time by ruleId, matchId, or outcome. |
| Export CSV Button | File Generator | Register Tab | Generates and downloads RFC-4180 compliant CSV of MatchRegister traces. |
| Trace "Inspect" Button | Drawer Trigger | Register Tab | Opens drawer displaying complete raw decision parameters. |
