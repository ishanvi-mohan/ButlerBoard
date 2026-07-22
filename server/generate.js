// server/generate.js
// ─────────────────────────────────────────────────────────────────────────────
// Deterministic mock-data generator for ButlerBoard.
//
// Produces ~80 realistic maintenance tickets and writes them to
// server/data/tickets.json. Run with:  node server/generate.js
//
// Design goals (these mirror what a real facilities backlog looks like):
//   • More Open / In Progress than Resolved / Closed  → the board feels "live".
//   • A handful of Critical tickets, a few genuinely breaching SLA.
//   • Some Unassigned tickets (the manager's triage queue).
//   • Category-appropriate titles/descriptions so the data reads as believable.
//   • Dates spread across ~3 months up to "today", with SLA windows scaled to
//     priority (Critical = hours, Low = days). slaBreached is computed truthfully.
//
// A seeded PRNG keeps output stable across runs, so committing tickets.json and
// re-running the script produces a clean, reviewable diff instead of churn.
// ─────────────────────────────────────────────────────────────────────────────

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// "Now" for this dataset. Kept fixed so the committed data is reproducible and
// the relative timestamps in the UI stay sensible against it.
const NOW = new Date('2026-07-23T11:00:00')
const TOTAL = 82

// ─── Seeded PRNG (mulberry32) ────────────────────────────────────────────────
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20260723)

const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const weightedPick = (entries) => {
  // entries: [[value, weight], ...]
  const total = entries.reduce((s, [, w]) => s + w, 0)
  let r = rand() * total
  for (const [value, w] of entries) {
    if ((r -= w) < 0) return value
  }
  return entries[0][0]
}
const chance = (p) => rand() < p

// ─── Reference data ──────────────────────────────────────────────────────────
const PROPERTIES = [
  'Marina Bay Financial Centre',
  'Orchard Business Tower',
  'Raffles Place Hotel',
  'Sentosa Integrated Resort',
  'Changi Logistics Park',
  'Tanjong Pagar Centre',
  'Jurong Innovation Hub',
]

const NAMES = [
  'Rajan Mehta', 'David Lim', 'Ng Wei Ling', 'Ahmad Faiz', 'Priya Subramaniam',
  'Jimmy Tan', 'Kevin Chia', 'Sunita Patel', 'Daniel Woo', 'Lee Chong Wei',
  'Grace Ong', 'Marcus Teo', 'Fatimah Zahra', 'Vincent Koh', 'Aisha Rahman',
  'Benjamin Sng', 'Chloe Goh', 'Hafiz Osman', 'Mei Ling Chua', 'Arjun Nair',
]

const REPORTERS = [
  ...NAMES,
  'FO Reception', 'Security Operations', 'IT Helpdesk', 'Housekeeping',
  'Operations', 'Tenant Relations', 'Night Security', 'Events Coordinator',
  'Level 7 Facilities', 'Leisure Operations', 'HR Operations',
]

// Per-category realistic titles + a matching description pool.
const CATEGORIES = {
  HVAC: {
    titles: [
      'Chiller unit failure in {loc} server room',
      'Air conditioning not cooling — Meeting rooms {n}A & {n}B',
      'AHU belt worn on Level {n} plant deck',
      'Thermostat unresponsive in {loc} east wing',
      'Cooling tower fan vibration alarm — roof plant',
      'Ductwork condensation dripping onto Level {n} ceiling tiles',
    ],
    desc: [
      'Primary unit has stopped cycling; ambient temperature climbing. Backup fans engaged but insufficient for sustained load. Requires HVAC contractor inspection.',
      'System is running but delivering no cold air despite setpoint at 22°C. Tenants have logged repeated complaints this morning.',
      'Recurring fault flagged by BMS. Needs a scheduled technician visit to inspect and log findings before it escalates.',
    ],
  },
  Electrical: {
    titles: [
      'Power trip on L{n} distribution board',
      'Flickering lights across {loc} lobby',
      'Emergency generator failed weekly test',
      'Exposed wiring in {loc} riser cupboard',
      'UPS battery fault alarm — Level {n} comms room',
      'Socket outlet sparking in pantry L{n}',
    ],
    desc: [
      'Board tripped overnight and was restored manually. Cause unknown — possible overload or loose connection. Electrician to inspect.',
      'Intermittent fault reported by multiple tenants. Needs isolation and testing during off-peak hours to avoid disruption.',
      'Safety-critical: area cordoned off pending a licensed electrician. Do not re-energise until inspected.',
    ],
  },
  Plumbing: {
    titles: [
      'Water leak from ceiling — Room {r}',
      'Blocked drainage at loading bay',
      'Burst pipe in {loc} basement pump room',
      'Low water pressure across Level {n}',
      'Overflowing floor trap in L{n} washroom',
      'Grease trap backup at F&B kitchen',
    ],
    desc: [
      'Water dripping steadily; temporary containment in place. Affected area blocked off pending repair to avoid slip hazard and further damage.',
      'Standing water reported after heavy use. Drain appears blocked with debris. Poses a slip hazard for staff and visitors.',
      'Pressure drop confirmed at multiple fixtures. Booster pump may need servicing; plumber dispatched.',
    ],
  },
  Security: {
    titles: [
      'CCTV camera offline — {loc} entrance',
      'Access card reader error — Staff entrance L{n}',
      'Barrier gate stuck open at carpark {loc}',
      'Intercom fault at loading dock',
      'Turnstile jamming in {loc} lobby',
      'Perimeter door alarm false triggers',
    ],
    desc: [
      'Device has been offline since the weekend. No coverage for that zone — security team flagged this as a compliance gap.',
      'Reader returning error code; multiple staff unable to badge in. Tailgating risk elevated. Vendor support engaged.',
      'Access control fault creating a queue at peak. Needs same-day attention from the security systems vendor.',
    ],
  },
  Cleaning: {
    titles: [
      'Spillage cleanup required — {loc} atrium',
      'Restroom deep-clean overdue — Level {n}',
      'Waste compactor jammed at refuse chute',
      'Carpet staining in {loc} corridor',
      'Pest sighting reported in L{n} pantry',
      'Window cleaning cradle overdue for service',
    ],
    desc: [
      'Reported during morning walkabout. Needs prompt attention to maintain presentation standards in a tenant-facing area.',
      'Scheduled service was missed. Requesting re-attendance and confirmation of the revised cleaning roster.',
      'Hygiene concern raised by tenants. Assign to cleaning supervisor and confirm remediation.',
    ],
  },
  'IT Infrastructure': {
    titles: [
      'Network switch down — Wing {w}, Level {n}',
      'Wi-Fi dead zones — Ballroom & pre-function area',
      'Server room UPS on bypass — {loc}',
      'Fibre uplink degraded to Level {n}',
      'PA system silent in {loc} concourse',
      'Digital signage frozen at main entrance',
    ],
    desc: [
      'Managed switch offline; a block of workstations without connectivity. Vendor dispatched to swap the unit.',
      'Coverage drops reported in a high-traffic event space. Access points likely need repositioning or replacement.',
      'Infrastructure alarm active. Needs an IT technician to investigate before it affects tenant services.',
    ],
  },
  Landscaping: {
    titles: [
      'Garden irrigation overspray on walkway',
      'Fallen tree branch blocking {loc} path',
      'Dead planting beds at main forecourt',
      'Irrigation controller fault — Zone D{n}',
      'Overgrown hedges obscuring signage',
      'Water feature pump not circulating',
    ],
    desc: [
      'Irrigation heads spraying onto a pedestrian path during the morning cycle. Several tenant complaints; timer needs adjustment.',
      'Grounds issue reported by tenant relations. Schedule the landscaping contractor for the next available slot.',
      'Non-urgent but visible in a public area. Assign to grounds team and confirm completion.',
    ],
  },
  'General Maintenance': {
    titles: [
      'Broken floor tile near main entrance lobby',
      "Men's washroom hand dryer defective — Level {n}",
      'Pool pump noise — outdoor pool deck',
      'Loose handrail on {loc} staircase',
      'Door closer failed on Level {n} fire door',
      'Ceiling tile water-stained in {loc} corridor',
    ],
    desc: [
      'Creates a minor trip/safety concern; temporary signage placed. Needs a handyman to repair or replace with matching finish.',
      'Unit shows power but does not operate. Replacement part ordered; awaiting fitting.',
      'Wear-and-tear item logged during inspection. Low urgency but should be closed out to keep the asset register clean.',
    ],
  },
  Elevator: {
    titles: [
      'Lobby lift door sensor malfunction — Unit {u}',
      'Lift {u} stopping between floors',
      'Service lift overload alarm — {loc}',
      'Lift {u} intermittent door reopening',
      'Escalator handrail slippage — {loc}',
      'Lift {u} inspection certificate due',
    ],
    desc: [
      'Door sensor not detecting obstruction; door closes on passengers. Building safety officer has taken the unit offline pending repair.',
      'Passengers reporting jerky travel and mis-levelling. Lift company called for an urgent site attendance.',
      'Safety-related fault; unit isolated. Awaiting the maintenance contractor and a clearance certificate to return to service.',
    ],
  },
  'Fire Safety': {
    titles: [
      'Faulty emergency lighting — {loc} carpark',
      'Sprinkler head weeping in L{n} store room',
      'Fire alarm panel fault — Zone {n}',
      'Blocked fire exit at {loc} rear stair',
      'Smoke detector repeatedly false-alarming L{n}',
      'Extinguisher servicing overdue — {loc}',
    ],
    desc: [
      'Failed during the last test drill. Batteries may need replacement. Regulatory inspection due soon — must be rectified.',
      'Life-safety system fault flagged on the panel. Requires the fire protection contractor before the next occupancy check.',
      'Compliance item logged. Assign and resolve promptly to keep the fire certificate valid.',
    ],
  },
}
const CATEGORY_NAMES = Object.keys(CATEGORIES)

// SLA resolution windows by priority, in hours (Critical = same-day, Low = a week).
const SLA_HOURS = { Critical: 8, High: 24, Medium: 72, Low: 168 }

// ─── Helpers ─────────────────────────────────────────────────────────────────
const pad = (x) => String(x).padStart(2, '0')
function fmt(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
function fillTemplate(str) {
  return str
    .replace('{loc}', pick(['north', 'south', 'east', 'west', 'central', 'annex']))
    .replace('{n}', String(1 + Math.floor(rand() * 18)))
    .replace('{r}', String(200 + Math.floor(rand() * 600)))
    .replace('{u}', pick(['A1', 'A2', 'B1', 'B2', 'C1', 'C3']))
    .replace('{w}', pick(['A', 'B', 'C', 'D']))
}

// ─── Generate ────────────────────────────────────────────────────────────────
const tickets = []

for (let i = 0; i < TOTAL; i++) {
  const id = `BT-${1042 - i}` // newest first, descending IDs

  const category = pick(CATEGORY_NAMES)
  const cat = CATEGORIES[category]

  // Status skewed toward active work.
  const status = weightedPick([
    ['Open', 32],
    ['In Progress', 30],
    ['Resolved', 24],
    ['Closed', 14],
  ])

  // Priority skewed toward the middle; a few Critical.
  const priority = weightedPick([
    ['Critical', 10],
    ['High', 28],
    ['Medium', 40],
    ['Low', 22],
  ])

  // created: age depends on status. A live backlog is mostly recent — old items
  // have usually been resolved or closed — so Open/In Progress cluster near "now"
  // while Resolved/Closed reach back across the ~3-month window. Computing the
  // timestamp as NOW minus an offset guarantees every date is in the past.
  const HOUR = 3600 * 1000
  const DAY = 24 * HOUR
  let ageMs
  switch (status) {
    case 'Open':
      ageMs = Math.pow(rand(), 3.0) * 5 * DAY // heavily clustered in the last day or two
      break
    case 'In Progress':
      ageMs = Math.pow(rand(), 2.4) * 8 * DAY
      break
    case 'Resolved':
      ageMs = (3 + rand() * 45) * DAY
      break
    default: // Closed
      ageMs = (14 + rand() * 78) * DAY
  }
  const created = new Date(NOW.getTime() - ageMs)

  // updated: between created and now. Open tickets are often untouched since
  // creation; worked tickets have moved more recently.
  let updated = new Date(created)
  if (status !== 'Open' || chance(0.4)) {
    updated = new Date(created.getTime() + rand() * (NOW.getTime() - created.getTime()))
  }

  // SLA deadline = created + window for the priority.
  const slaDeadline = new Date(created.getTime() + SLA_HOURS[priority] * 3600 * 1000)

  // Breached only matters while still actionable (Open / In Progress) and past deadline.
  const stillOpen = status === 'Open' || status === 'In Progress'
  const slaBreached = stillOpen && NOW.getTime() > slaDeadline.getTime()

  // Assignee: Open tickets are more likely Unassigned (triage queue).
  let assignee
  if (status === 'Open' && chance(0.35)) assignee = 'Unassigned'
  else if (status === 'Open' && chance(0.15)) assignee = 'Unassigned'
  else assignee = pick(NAMES)

  const title = fillTemplate(pick(cat.titles))
  const description = pick(cat.desc)
  const property = pick(PROPERTIES)
  let reporter = pick(REPORTERS)
  if (reporter === assignee) reporter = pick(REPORTERS)

  // Comments: closed/resolved tend to have more discussion history.
  const base = status === 'Resolved' || status === 'Closed' ? 3 : 0
  const comments = Math.min(10, base + Math.floor(rand() * 8))

  tickets.push({
    id,
    title,
    description,
    status,
    priority,
    category,
    property,
    assignee,
    reporter,
    created: fmt(created),
    updated: fmt(updated),
    slaDeadline: fmt(slaDeadline),
    slaBreached,
    comments,
  })
}

// Sort newest-created first for a sensible default order.
tickets.sort((a, b) => (a.created < b.created ? 1 : -1))

const outPath = join(__dirname, 'data', 'tickets.json')
mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify(tickets, null, 2) + '\n')

// Quick summary so the run is self-documenting.
const by = (key) =>
  tickets.reduce((m, t) => ((m[t[key]] = (m[t[key]] || 0) + 1), m), {})
console.log(`Generated ${tickets.length} tickets → ${outPath}`)
console.log('By status:  ', by('status'))
console.log('By priority:', by('priority'))
console.log('SLA breached (open):', tickets.filter((t) => t.slaBreached).length)
console.log('Unassigned: ', tickets.filter((t) => t.assignee === 'Unassigned').length)
