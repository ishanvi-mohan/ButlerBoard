import { describe, it, expect } from 'vitest'
import { findRecurring, recurringForTicket } from './recurring'
import type { Ticket, Category } from './types'

const NOW = new Date('2026-07-23T12:00:00').getTime()

function daysAgo(days: number): string {
  const d = new Date(NOW - days * 86_400_000)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

let seq = 0
function ticket(property: string, category: Category, days: number, status: Ticket['status'] = 'Open'): Ticket {
  return {
    id: `BT-${++seq}`,
    title: 'Test',
    description: '',
    status,
    priority: 'Medium',
    category,
    property,
    assignee: 'A',
    reporter: 'B',
    created: daysAgo(days),
    updated: daysAgo(days),
    slaDeadline: '',
    slaBreached: false,
    comments: 0,
  }
}

describe('findRecurring', () => {
  it('flags a property+category with >= minCount tickets in the window', () => {
    const tickets = [
      ticket('Tower A', 'HVAC', 1),
      ticket('Tower A', 'HVAC', 5),
      ticket('Tower A', 'HVAC', 20, 'Resolved'),
      ticket('Tower B', 'Plumbing', 2), // singleton, ignored
    ]
    const clusters = findRecurring(tickets, { minCount: 3, windowDays: 90 }, NOW)
    expect(clusters).toHaveLength(1)
    expect(clusters[0]).toMatchObject({ property: 'Tower A', category: 'HVAC', count: 3, openCount: 2 })
  })

  it('excludes tickets older than the window', () => {
    const tickets = [
      ticket('Tower A', 'HVAC', 1),
      ticket('Tower A', 'HVAC', 5),
      ticket('Tower A', 'HVAC', 200), // outside 90-day window
    ]
    expect(findRecurring(tickets, { minCount: 3, windowDays: 90 }, NOW)).toHaveLength(0)
  })

  it('sorts clusters by frequency, most frequent first', () => {
    const tickets = [
      ticket('Tower A', 'HVAC', 1),
      ticket('Tower A', 'HVAC', 2),
      ticket('Tower A', 'HVAC', 3),
      ticket('Tower B', 'Electrical', 1),
      ticket('Tower B', 'Electrical', 2),
      ticket('Tower B', 'Electrical', 3),
      ticket('Tower B', 'Electrical', 4),
    ]
    const clusters = findRecurring(tickets, { minCount: 3, windowDays: 90 }, NOW)
    expect(clusters.map((c) => c.count)).toEqual([4, 3])
    expect(clusters[0].property).toBe('Tower B')
  })
})

describe('recurringForTicket', () => {
  it('returns the cluster a ticket belongs to, or null', () => {
    const a1 = ticket('Tower A', 'HVAC', 1)
    const tickets = [a1, ticket('Tower A', 'HVAC', 2), ticket('Tower A', 'HVAC', 3)]
    const lonely = ticket('Tower Z', 'Security', 1)

    expect(recurringForTicket(a1, tickets, { minCount: 3 }, NOW)?.property).toBe('Tower A')
    expect(recurringForTicket(lonely, [...tickets, lonely], { minCount: 3 }, NOW)).toBeNull()
  })
})
