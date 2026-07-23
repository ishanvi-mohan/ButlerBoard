// ─────────────────────────────────────────────────────────────────────────────
// Recurring-issue detection — "institutional memory" in miniature.
//
// The same category of fault hitting the same property again and again isn't a
// stack of unrelated tickets — it's one systemic problem (a dying chiller, a
// chronic leak, a flaky access-control panel). Surfacing those clusters lets a
// manager fix the *cause* instead of repeatedly closing the *symptom*, which is
// exactly the "buildings remember" idea Butler is built around.
//
// Grouping key is property + category, within a recent window. Pure + testable.
// ─────────────────────────────────────────────────────────────────────────────

import type { Ticket } from './types'

const DAY = 86_400_000

export interface Cluster {
  key: string
  property: string
  category: string
  count: number
  openCount: number // Open + In Progress within the cluster
  tickets: Ticket[] // newest first
  lastSeen: string // created timestamp of the most recent ticket
}

export interface RecurringOptions {
  /** How many occurrences before a pattern counts as "recurring". */
  minCount?: number
  /** Only consider tickets created within this many days. */
  windowDays?: number
}

function parse(iso: string): number {
  return new Date(iso.replace(' ', 'T')).getTime()
}

/**
 * All recurring clusters, most frequent first. A cluster is a property+category
 * pair with at least `minCount` tickets in the last `windowDays`.
 */
export function findRecurring(
  tickets: Ticket[],
  { minCount = 3, windowDays = 90 }: RecurringOptions = {},
  now: number = Date.now(),
): Cluster[] {
  const cutoff = now - windowDays * DAY
  const groups = new Map<string, Ticket[]>()

  for (const t of tickets) {
    if (parse(t.created) < cutoff) continue
    const key = `${t.property}||${t.category}`
    const arr = groups.get(key)
    if (arr) arr.push(t)
    else groups.set(key, [t])
  }

  const clusters: Cluster[] = []
  for (const [key, group] of groups) {
    if (group.length < minCount) continue
    const sorted = [...group].sort((a, b) => parse(b.created) - parse(a.created))
    const [property, category] = key.split('||')
    clusters.push({
      key,
      property,
      category,
      count: sorted.length,
      openCount: sorted.filter((t) => t.status === 'Open' || t.status === 'In Progress').length,
      tickets: sorted,
      lastSeen: sorted[0].created,
    })
  }

  // Most frequent first; break ties by how many are still open (more urgent).
  return clusters.sort((a, b) => b.count - a.count || b.openCount - a.openCount)
}

/**
 * The recurring cluster a given ticket belongs to, or null if its pattern isn't
 * recurring. Powers the "this has happened before" callout on the detail panel.
 */
export function recurringForTicket(
  ticket: Ticket,
  all: Ticket[],
  opts: RecurringOptions = {},
  now: number = Date.now(),
): Cluster | null {
  const key = `${ticket.property}||${ticket.category}`
  return findRecurring(all, opts, now).find((c) => c.key === key) ?? null
}
