# ButlerBoard

A maintenance ticket dashboard a building/facilities manager opens each morning to see what needs attention at a glance — what's critical, what's breaching SLA, what's still open, and workload by property/category — with a fast, filterable ticket list and a slide-out detail view.

Built as a **React 19 + TypeScript + Tailwind v4** frontend (Vite) talking to a separate **Node.js + Express** API. Data is served from a JSON file — no database.

---

## Quick start

You need **two processes**: the API (port `4000`) and the Vite dev client (port `5173`). The client proxies `/api/*` to the API, so you only ever open one URL in the browser.

```bash
npm install          # install client + server deps (one package.json)
npm run generate     # (optional) regenerate server/data/tickets.json
npm run dev          # runs API + client together via concurrently
```

Then open **http://localhost:5173**.

Prefer separate terminals? Run them independently:

```bash
npm run dev:server   # Express API on http://localhost:4000
npm run dev:client   # Vite dev server on http://localhost:5173
```

Other scripts:

```bash
npm run build        # production build of the client
npm run preview      # preview the production build
npm run typecheck    # tsc --noEmit
npm test             # unit tests for the SLA + recurring logic (Vitest)
```

### Ports & proxy

| Process | Port | Notes |
| :------ | :--- | :---- |
| Express API | `4000` | serves `/api/*`; CORS enabled |
| Vite client | `5173` | `vite.config.ts` proxies `/api` → `http://localhost:4000` |

The dev proxy means the browser only talks to one origin, so there are no CORS surprises in normal use; CORS is still enabled on the server so the API is usable standalone.

---

## API

| Endpoint | Description |
| :------- | :---------- |
| `GET /api/tickets` | All tickets. Optional server-side filters: `?status=Open&priority=Critical&category=HVAC&property=...&q=chiller`. |
| `GET /api/tickets/:id` | A single ticket (feeds the detail panel). `404` if not found. |
| `GET /api/tickets/stats` | Aggregate counts by status/priority/category/property, plus Critical count, open-SLA-breach count, and the oldest open ticket. Feeds the stat cards / widgets. |
| `GET /api/health` | Liveness check. |

---

## Customization

The dashboard is customisable in two independent, persistent ways — this is what lets a manager shape the board around how *they* work. Both remember their state across refresh (via `localStorage`), per browser.

**Dashboard widgets** — the *Overview* row.

- **Reorder:** hover a widget, grab the ⋮⋮ handle (top-left) and drag. A floating preview follows the cursor; the grid reflows around it.
- **Show / hide:** click **Customize** (top-right of Overview) and toggle any widget. Hidden widgets stay in the menu to add back.
- **Reset:** *Reset to default* in the same menu.

**Ticket-table columns.**

- Click **Columns** in the filter row. Drag rows to reorder, and use the eye toggle to show/hide Status, Priority, Property, Assignee or Updated. *Ticket* is the fixed anchor and can't be hidden.
- **Reset:** *Reset to default* in the same menu.

Both are keyboard-accessible (Tab to a handle, Space to pick up, arrow keys to move, Space to drop).

---

## Project structure

```
butlerboard/
├── server/
│   ├── index.js          # Express app — 3 endpoints, in-memory, reads tickets.json at boot
│   ├── generate.js       # seeded generator → ~80 realistic records
│   └── data/tickets.json # generated data (committed)
├── src/
│   ├── lib/              # types, config, format, api, toast, widgets/columns registries,
│   │                     # sla.ts + recurring.ts (pure feature logic, unit-tested)
│   ├── hooks/            # useTickets (fetch API), useDashboardLayout + useColumnLayout (localStorage)
│   ├── components/       # Sidebar, Topbar, FilterBar, ColumnsMenu, TicketTable, TicketDetail,
│   │                     # badges, Icon, Toaster, DashboardGrid + widgets/ (SortableWidget, widgetContent)
│   ├── App.tsx           # composition only — state + layout, no inline data
│   └── main.tsx
├── index.html
└── package.json          # one manifest for client + server
```

---

## Architecture & decisions

**Two services (Vite + Express), kept separate.** The brief asks for a "React frontend + Node.js backend", so they're genuinely separate processes rather than one server rendering both. It reads the brief literally, mirrors how this would be deployed (static frontend + API), and keeps the API independently testable (`curl localhost:4000/api/tickets`). A single `package.json` and `npm run dev` keep the dev experience to one command.

**Client-side filtering, server-side capable.** The dataset is ~80 records, so the client fetches everything once (`useTickets`) and filters/sorts in memory for instant, zero-latency interactions. The server *also* implements the same filters (`?status=&priority=&category=&q=`) — this shows the API thinking and keeps the endpoint useful on its own, but the UI deliberately doesn't round-trip on every keystroke. Not over-engineered for the data size; the seam to move filtering server-side (for pagination later) is already there.

**dnd-kit for the customisable dashboard — in two places.** Both the dashboard *widgets* and the ticket-table *columns* are user-customisable, built on `@dnd-kit/core` + `@dnd-kit/sortable`. dnd-kit is the current, actively-maintained, accessible (keyboard + pointer sensors) choice — `react-beautiful-dnd` is deprecated, so it's avoided deliberately.

- **Widgets** (four stat cards plus *SLA Triage*, *Recurring Hotspots*, *Recently Updated*, *By Category*, *By Property*) are a reorderable grid; drag to rearrange, show/hide via **Customize**, with a floating drag preview (`DragOverlay`). Persisted by `useDashboardLayout`.
- **Columns** (Status, Priority, Property, Assignee, Updated — Ticket is the fixed anchor) can be reordered and shown/hidden from the **Columns** menu. Persisted by `useColumnLayout`.

Both persist **order + visibility to `localStorage`**, so a manager's setup survives a refresh, and both hooks reconcile saved state against a registry — adding a widget or column later never breaks an old saved layout. This is what satisfies the brief's "user can choose what to show on their dashboard".

**Richer data model than the minimum, on purpose.** Each ticket carries `property`, `assignee`/`reporter`, `category`, `slaDeadline`/`slaBreached`, `priority`, and `comments`. For a facilities manager overseeing multiple buildings this is what makes the board *actionable*: SLA breach tells them what's already late, property/category reveal where the load is concentrated, and assignee (including `"Unassigned"`) surfaces the triage queue. The stat cards and widgets are all derived from these fields.

**How the mock data is generated.** `server/generate.js` is a seeded generator (deterministic, so re-running produces a clean diff). It builds ~80 tickets with category-appropriate titles/descriptions and a believable spread: more Open/In Progress than Closed, a handful of Critical, some genuine SLA breaches, and some Unassigned. Crucially, open tickets cluster near "now" while resolved/closed reach back across ~3 months — a live backlog is mostly recent, because old items have usually been closed out — and `slaBreached` is computed truthfully against each ticket's priority-scaled deadline. Committing both the script and its output documents *how* the data was approached, per the brief.

**Brand aligned to Butler, on purpose.** The UI is styled to match Butler's own identity (meetbutler.ai): a warm cream canvas, deep forest green as the primary, terracotta/coral accents, a warm-navy rail, chunky grotesk (Hanken Grotesk) display type and monospace data labels. Understanding who uses the tool — and the company it's for — is part of the brief's "design mindset", so mirroring their visual language was a deliberate choice rather than a generic theme. It sits on a clean refactor of the original 900-line `App.tsx` into small components + hooks + a `lib` layer.

### UX & design decisions (for the walkthrough)

A few deliberate choices that go beyond "make it work", framed around the facilities manager who opens this each morning:

- **The morning scan comes first.** The layout answers "what needs me now?" before "let me search": critical count + SLA-breach callout live in the stat cards, and the *SLA Triage* widget lists the actual breaching/at-risk tickets up top, most-overdue first. Priority/status use colour **and** text (never colour alone), so the triage read works for colour-blind users too.
- **Customisation is discoverable, not hidden.** Drag handles sit at low opacity at rest (not invisible-until-hover), a one-line hint under *Overview* names the two gestures, and both menus explain themselves and say state is saved. A powerful feature the user never finds is worth nothing.
- **Every action gives feedback.** Stubbed actions (New Ticket, Update Status, Reassign) fire a toast instead of doing nothing silently, so the UI never feels broken. Rows show a hover chevron + selected accent so it's obvious they're interactive.
- **Instant, forgiving filtering.** Filtering/sorting is client-side (zero latency on ~80 rows), active filters are always visible with one-click clear, and the empty state offers a "Clear all filters" escape hatch rather than a dead end.
- **Keyboard + accessibility throughout.** Rows are real buttons (Tab / Enter / Space), the detail panel closes on Esc, drag-and-drop has keyboard sensors, everything has a visible focus ring and ARIA labels, and `prefers-reduced-motion` is respected.
- **Restraint.** One accent colour, one font pair, consistent spacing and the same card language reused across widgets, columns menu and detail panel. The customisation adds capability without adding visual noise.

### A note on tooling versions

The Figma export shipped with `vite@8` (which uses the native `rolldown` bundler). This project pins **`vite@7` + `@vitejs/plugin-react@5`** (esbuild-based) for maximum portability and reproducible builds across environments, while keeping **React 19** and **Tailwind CSS v4** exactly as specified. Bumping back to Vite 8 is a one-line change in `package.json` if desired.

---

## Two features that go beyond the brief

The brief is a display-and-filter dashboard; these two features turn it from a list into a decision tool, and map directly to language on Butler's own site ("SLA tracking", buildings that "remember"). Both are **pure, unit-tested logic** in `src/lib`, rendered as first-class draggable widgets and surfaced in the ticket detail panel.

**1. Live SLA triage** — `lib/sla.ts`

Rather than trusting the stored `slaBreached` boolean, each ticket's deadline is **derived** from its priority and creation time (Critical 4h → Low 7 days) and evaluated against *now* on every render. Open tickets bucket into **breached / at-risk / on-track**, where "at-risk" means ≥75% of the window has elapsed — because the point of SLA tracking is catching a breach *before* it happens, not logging it after. The *SLA Triage* widget shows the three live counts plus a "deal with these first" queue ordered by most-overdue; the detail panel shows a live badge (`3h over`, `due in 2h`). A stored flag is stale the moment it's written; a derived one is always correct.

**2. Recurring-issue detection** — `lib/recurring.ts`

The same category of fault recurring at the same property isn't eight unrelated tickets — it's one systemic problem. Grouping by `property + category` within a 90-day window flags clusters of ≥3 (e.g. *5× IT Infrastructure at Changi Logistics Park*). The *Recurring Hotspots* widget ranks them, and the detail panel calls it out inline ("6 HVAC tickets logged at Marina Bay Financial Centre in the last 90 days, 3 still open"). This is the "institutional memory" idea in miniature — surface the pattern so a manager fixes the cause, not the symptom.

Both use an injectable clock (`now` argument) so the time-based logic is deterministic under test — see `src/lib/sla.test.ts` and `src/lib/recurring.test.ts`, run with `npm test`.

---

## If I had more time

- **Auth** (login + role-based access — a manager vs. a technician see different things).
- **A real database** (Postgres/SQLite) behind the same API, plus pagination on `/api/tickets` for when the backlog outgrows "fetch everything".
- **Writes**: the *Update Status* / *Reassign* actions are currently stubbed — I'd wire `PATCH /api/tickets/:id` with **optimistic updates** and rollback on error.
- **Real-time updates** (SSE/WebSocket) so the board reflects new tickets without a refresh.
- **More tests**: the SLA and recurring logic are unit-tested (`npm test`); next I'd cover the filter/sort reducer and add component/interaction tests for the drag-and-drop and detail panel.
- **Per-widget config** (e.g. choose which properties a widget covers) and a resizable grid.
instance
