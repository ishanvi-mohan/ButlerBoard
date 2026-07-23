// server/index.js
// ─────────────────────────────────────────────────────────────────────────────
// ButlerBoard API — a deliberately small Express service.
//
// It reads the committed tickets.json once at boot and serves three endpoints.
// The dataset is ~80 records, so everything is in-memory; no DB needed.
//
//   GET /api/tickets            → all tickets (optional server-side filtering)
//   GET /api/tickets/stats      → aggregate counts for the stat cards / widgets
//   GET /api/tickets/:id        → a single ticket for the detail panel
//
// Note the route order: /stats is registered BEFORE /:id so "stats" isn't
// swallowed as an :id param.
// ─────────────────────────────────────────────────────────────────────────────

import express from 'express'
import cors from 'cors'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 4000

// Load data once at startup.
const DATA_PATH = join(__dirname, 'data', 'tickets.json')
let tickets = []
try {
  tickets = JSON.parse(readFileSync(DATA_PATH, 'utf-8'))
} catch {
  console.error(
    `\n[ButlerBoard] Could not read ${DATA_PATH}.\n` +
      `Run "npm run generate" first to create the mock data.\n`,
  )
  process.exit(1)
}

const app = express()
app.use(cors()) // allow the Vite dev server (and its proxy) to call us
app.use(express.json())

// ─── Filtering helper ────────────────────────────────────────────────────────
// The client filters locally for instant response (see README), but the server
// supports the same filters to show clean API thinking and to keep the endpoint
// useful on its own.
function applyFilters(list, query) {
  const { status, priority, category, property, q } = query
  let out = list
  if (status) out = out.filter((t) => t.status === status)
  if (priority) out = out.filter((t) => t.priority === priority)
  if (category) out = out.filter((t) => t.category === category)
  if (property) out = out.filter((t) => t.property === property)
  if (q) {
    const needle = String(q).toLowerCase()
    out = out.filter(
      (t) =>
        t.title.toLowerCase().includes(needle) ||
        t.id.toLowerCase().includes(needle) ||
        t.property.toLowerCase().includes(needle) ||
        t.assignee.toLowerCase().includes(needle) ||
        t.category.toLowerCase().includes(needle),
    )
  }
  return out
}

// ─── Routes ──────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ ok: true, count: tickets.length }))

app.get('/api/tickets', (req, res) => {
  res.json(applyFilters(tickets, req.query))
})

app.get('/api/tickets/stats', (_req, res) => {
  const countBy = (key) =>
    tickets.reduce((m, t) => ((m[t[key]] = (m[t[key]] || 0) + 1), m), {})

  const openSlaBreaches = tickets.filter(
    (t) => t.slaBreached && (t.status === 'Open' || t.status === 'In Progress'),
  ).length

  // Oldest still-open ticket — the one that's been waiting longest.
  const openTickets = tickets
    .filter((t) => t.status === 'Open' || t.status === 'In Progress')
    .sort((a, b) => (a.created < b.created ? -1 : 1))
  const oldestOpen = openTickets[0] || null

  res.json({
    total: tickets.length,
    byStatus: countBy('status'),
    byPriority: countBy('priority'),
    byCategory: countBy('category'),
    byProperty: countBy('property'),
    critical: tickets.filter((t) => t.priority === 'Critical').length,
    openSlaBreaches,
    oldestOpen: oldestOpen
      ? { id: oldestOpen.id, title: oldestOpen.title, created: oldestOpen.created }
      : null,
  })
})

app.get('/api/tickets/:id', (req, res) => {
  const ticket = tickets.find((t) => t.id.toLowerCase() === req.params.id.toLowerCase())
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' })
  res.json(ticket)
})

// Only start a listener when run directly (local dev / `npm run server`).
// On Vercel the app is imported by api/[...path].js and invoked per-request,
// so we must NOT call listen() there.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  app.listen(PORT, () => {
    console.log(`[ButlerBoard] API running on http://localhost:${PORT}  (${tickets.length} tickets)`)
  })
}

export default app
