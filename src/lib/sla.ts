// ─────────────────────────────────────────────────────────────────────────────
// SLA tracking — live, derived, and forward-looking.
//
// We DERIVE each ticket's deadline from its priority and creation time rather
// than trusting a stored `slaBreached` flag. A stored boolean is stale the moment
// it's written; the whole point of SLA tracking is to catch a breach *before* it
// happens, so status has to be computed against "now" every time it's viewed.
//
// These are pure functions with an injectable `now` — trivial to unit-test and
// equally usable on the server if we later move this to the API.
// ─────────────────────────────────────────────────────────────────────────────

import type { Ticket, Priority } from './types'

const HOUR = 3_600_000

// Resolution targets (hours) per priority — tight for life-safety / critical
// work, looser for routine upkeep. These are the knobs a facilities lead tunes.
export const SLA_TARGET_HOURS: Record<Priority, number> = {
  Critical: 4,
  High: 24,
  Medium: 72,
  Low: 168, // 7 days
}

// A ticket is flagged "at risk" once 75% of its window has elapsed — enough lead
// time to still act before it breaches.
const AT_RISK_FRACTION = 0.25

export type SlaBucket = 'breached' | 'at-risk' | 'on-track' | 'not-tracked'

export interface SlaStatus {
  bucket: SlaBucket
  deadline: Date
  msRemaining: number // negative once overdue
  target: number // full window, in ms
  label: string // e.g. "3h over", "due in 2h", "5h left"
}

function parse(iso: string): Date {
  // Stored as "YYYY-MM-DD HH:MM"; normalise to ISO for Date parsing.
  return new Date(iso.replace(' ', 'T'))
}

/** Compact duration label from a millisecond span. */
function fmtDur(ms: number): string {
  const mins = Math.round(ms / 60000)
  if (mins < 60) return `${mins}m`
  const hrs = Math.round(mins / 60)
  if (hrs < 48) return `${hrs}h`
  return `${Math.round(hrs / 24)}d`
}

export function slaDeadline(ticket: Ticket): Date {
  return new Date(parse(ticket.created).getTime() + SLA_TARGET_HOURS[ticket.priority] * HOUR)
}

export function slaStatus(ticket: Ticket, now: number = Date.now()): SlaStatus {
  const target = SLA_TARGET_HOURS[ticket.priority] * HOUR
  const deadline = slaDeadline(ticket)
  const msRemaining = deadline.getTime() - now

  // Resolved / closed tickets are off the clock.
  if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
    return { bucket: 'not-tracked', deadline, msRemaining, target, label: 'closed' }
  }
  if (msRemaining < 0) {
    return { bucket: 'breached', deadline, msRemaining, target, label: `${fmtDur(-msRemaining)} over` }
  }
  if (msRemaining <= target * AT_RISK_FRACTION) {
    return { bucket: 'at-risk', deadline, msRemaining, target, label: `due in ${fmtDur(msRemaining)}` }
  }
  return { bucket: 'on-track', deadline, msRemaining, target, label: `${fmtDur(msRemaining)} left` }
}

export interface SlaSummary {
  breached: number
  atRisk: number
  onTrack: number
}

/** Roll open tickets up into the three live buckets. */
export function slaSummary(tickets: Ticket[], now: number = Date.now()): SlaSummary {
  const s: SlaSummary = { breached: 0, atRisk: 0, onTrack: 0 }
  for (const t of tickets) {
    const bucket = slaStatus(t, now).bucket
    if (bucket === 'breached') s.breached++
    else if (bucket === 'at-risk') s.atRisk++
    else if (bucket === 'on-track') s.onTrack++
  }
  return s
}

/**
 * The morning triage list: open tickets that are breached or at risk, ordered
 * by urgency (most overdue first). This is what a facilities lead needs at a
 * glance — "what do I deal with before anything else?"
 */
export function slaAttention(
  tickets: Ticket[],
  now: number = Date.now(),
): { ticket: Ticket; sla: SlaStatus }[] {
  return tickets
    .map((ticket) => ({ ticket, sla: slaStatus(ticket, now) }))
    .filter((x) => x.sla.bucket === 'breached' || x.sla.bucket === 'at-risk')
    .sort((a, b) => a.sla.msRemaining - b.sla.msRemaining)
}
