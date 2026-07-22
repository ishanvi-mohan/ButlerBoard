// Central config: status/priority colour maps and the canonical option lists.
// Keeping these in one place means badges, filters and widgets all stay in sync.

import type { Status, Priority, Category } from './types'

export const STATUS_CONFIG: Record<Status, { color: string; dot: string; bg: string }> = {
  Open: { color: 'text-blue-700', dot: 'bg-blue-500', bg: 'bg-blue-50' },
  'In Progress': { color: 'text-amber-700', dot: 'bg-amber-500', bg: 'bg-amber-50' },
  Resolved: { color: 'text-green-700', dot: 'bg-green-500', bg: 'bg-green-50' },
  Closed: { color: 'text-slate-500', dot: 'bg-slate-400', bg: 'bg-slate-100' },
}

export const PRIORITY_CONFIG: Record<Priority, { color: string; bg: string; bar: string }> = {
  Critical: { color: 'text-red-700', bg: 'bg-red-50', bar: 'bg-red-500' },
  High: { color: 'text-orange-700', bg: 'bg-orange-50', bar: 'bg-orange-400' },
  Medium: { color: 'text-yellow-700', bg: 'bg-yellow-50', bar: 'bg-yellow-400' },
  Low: { color: 'text-slate-500', bg: 'bg-slate-50', bar: 'bg-slate-300' },
}

// Priority rank for sorting (Critical first).
export const PRIORITY_ORDER: Priority[] = ['Critical', 'High', 'Medium', 'Low']

export const ALL_STATUSES: Status[] = ['Open', 'In Progress', 'Resolved', 'Closed']
export const ALL_PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low']
export const ALL_CATEGORIES: Category[] = [
  'HVAC',
  'Electrical',
  'Plumbing',
  'Security',
  'Cleaning',
  'IT Infrastructure',
  'Landscaping',
  'General Maintenance',
  'Elevator',
  'Fire Safety',
]

// Brand palette (kept as constants for the few places that need inline styles
// because the values sit outside Tailwind's default scale).
export const BRAND = {
  green: '#18803A',
  accentGreen: '#4ade80',
  sidebar: '#0C0F14',
  appBg: '#F4F6F9',
  rowHover: '#FAFAFA',
  rowSelected: '#F0FDF4',
} as const
