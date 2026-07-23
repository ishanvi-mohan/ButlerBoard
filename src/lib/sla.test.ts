import { describe, it, expect } from 'vitest'
import { slaStatus, slaSummary, slaAttention, SLA_TARGET_HOURS } from './sla'
import type { Ticket, Status } from './types'

const NOW = new Date('2026-07-23T12:00:00').getTime()

// Build a "created" timestamp `hours` before NOW, in the app's stored format.
function ago(hours: number): string {
  const d = new Date(NOW - hours * 3_600_000)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function ticket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: 'BT-1',
    title: 'Test',
    description: '',
    status: 'Open',
    priority: 'Critical',
    category: 'HVAC',
    property: 'Tower A',
    assignee: 'A',
    reporter: 'B',
    created: ago(1),
    updated: ago(1),
    slaDeadline: '',
    slaBreached: false,
    comments: 0,
    ...overrides,
  }
}

describe('slaStatus', () => {
  it('derives the deadline from priority target hours', () => {
    const t = ticket({ priority: 'High', created: ago(0) })
    const s = slaStatus(t, NOW)
    const expected = NOW + SLA_TARGET_HOURS.High * 3_600_000
    expect(s.deadline.getTime()).toBe(expected)
  })

  it('is on-track when plenty of the window remains', () => {
    // Critical target = 4h; 1h elapsed leaves 75% → on-track.
    expect(slaStatus(ticket({ priority: 'Critical', created: ago(1) }), NOW).bucket).toBe('on-track')
  })

  it('is at-risk once <=25% of the window remains', () => {
    // 3.5h of a 4h window elapsed → 12.5% left → at-risk.
    expect(slaStatus(ticket({ priority: 'Critical', created: ago(3.5) }), NOW).bucket).toBe('at-risk')
  })

  it('is breached once the deadline has passed', () => {
    expect(slaStatus(ticket({ priority: 'Critical', created: ago(5) }), NOW).bucket).toBe('breached')
  })

  it('does not track resolved or closed tickets', () => {
    for (const status of ['Resolved', 'Closed'] as Status[]) {
      expect(slaStatus(ticket({ status, created: ago(100) }), NOW).bucket).toBe('not-tracked')
    }
  })

  it('scales the window by priority', () => {
    // 30h elapsed: breaches a 24h High target but not a 72h Medium target.
    expect(slaStatus(ticket({ priority: 'High', created: ago(30) }), NOW).bucket).toBe('breached')
    expect(slaStatus(ticket({ priority: 'Medium', created: ago(30) }), NOW).bucket).toBe('on-track')
  })
})

describe('slaSummary + slaAttention', () => {
  const tickets: Ticket[] = [
    ticket({ id: 'A', priority: 'Critical', created: ago(5) }), // breached
    ticket({ id: 'B', priority: 'Critical', created: ago(3.75) }), // at-risk
    ticket({ id: 'C', priority: 'Low', created: ago(1) }), // on-track
    ticket({ id: 'D', priority: 'Critical', created: ago(10), status: 'Resolved' }), // ignored
  ]

  it('counts the three live buckets and ignores closed work', () => {
    expect(slaSummary(tickets, NOW)).toEqual({ breached: 1, atRisk: 1, onTrack: 1 })
  })

  it('lists only breached + at-risk, most overdue first', () => {
    const list = slaAttention(tickets, NOW)
    expect(list.map((x) => x.ticket.id)).toEqual(['A', 'B'])
    expect(list[0].sla.msRemaining).toBeLessThan(list[1].sla.msRemaining)
  })
})
