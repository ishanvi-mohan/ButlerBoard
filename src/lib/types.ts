// Shared domain types — the shape the API serves and the UI consumes.

export type Status = 'Open' | 'In Progress' | 'Resolved' | 'Closed'

export type Priority = 'Critical' | 'High' | 'Medium' | 'Low'

export type Category =
  | 'HVAC'
  | 'Electrical'
  | 'Plumbing'
  | 'Security'
  | 'Cleaning'
  | 'IT Infrastructure'
  | 'Landscaping'
  | 'General Maintenance'
  | 'Elevator'
  | 'Fire Safety'

export interface Ticket {
  id: string
  title: string
  description: string
  status: Status
  priority: Priority
  category: Category
  property: string
  assignee: string
  reporter: string
  created: string
  updated: string
  slaDeadline: string
  slaBreached: boolean
  comments: number
}

/** Aggregate shape returned by GET /api/tickets/stats. */
export interface Stats {
  total: number
  byStatus: Record<string, number>
  byPriority: Record<string, number>
  byCategory: Record<string, number>
  byProperty: Record<string, number>
  critical: number
  openSlaBreaches: number
  oldestOpen: { id: string; title: string; created: string } | null
}
