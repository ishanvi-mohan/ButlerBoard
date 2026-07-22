// Thin API client. All calls hit /api/* which Vite proxies to the Express
// server in dev (see vite.config.ts).

import type { Ticket, Stats } from './types'

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed (${res.status}) for ${url}`)
  return res.json() as Promise<T>
}

export function fetchTickets(): Promise<Ticket[]> {
  return getJSON<Ticket[]>('/api/tickets')
}

export function fetchTicket(id: string): Promise<Ticket> {
  return getJSON<Ticket>(`/api/tickets/${encodeURIComponent(id)}`)
}

export function fetchStats(): Promise<Stats> {
  return getJSON<Stats>('/api/tickets/stats')
}
