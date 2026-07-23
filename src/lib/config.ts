// Central config: status/priority colour maps and the canonical option lists.
// Keeping these in one place means badges, filters and widgets all stay in sync.

import type { Status, Priority, Category } from './types'

export const STATUS_CONFIG: Record<Status, { color: string; dot: string; bg: string }> = {
  Open: { color: 'text-sky-700', dot: 'bg-sky-500', bg: 'bg-sky-100/70' },
  'In Progress': { color: 'text-amber-700', dot: 'bg-amber-500', bg: 'bg-amber-100/70' },
  Resolved: { color: 'text-emerald-700', dot: 'bg-emerald-500', bg: 'bg-emerald-100/70' },
  Closed: { color: 'text-stone-500', dot: 'bg-stone-400', bg: 'bg-stone-200/70' },
}

export const PRIORITY_CONFIG: Record<Priority, { color: string; bg: string; bar: string }> = {
  Critical: { color: 'text-red-700', bg: 'bg-red-100/70', bar: 'bg-red-500' },
  High: { color: 'text-orange-700', bg: 'bg-orange-100/70', bar: 'bg-orange-400' },
  Medium: { color: 'text-amber-700', bg: 'bg-amber-100/60', bar: 'bg-amber-400' },
  Low: { color: 'text-stone-500', bg: 'bg-stone-100', bar: 'bg-stone-300' },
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

// Brand palette (mirrors meetbutler.ai): warm cream canvas, deep forest green as
// the primary, terracotta/coral as the accent, and a warm dark navy for the rail.
export const BRAND = {
  green: '#2F6B45',       // forest green — primary actions, assignee chips
  accentGreen: '#7FBF9B', // soft green for the dark sidebar active state
  coral: '#E2664B',       // terracotta accent — logo mark, highlights
  sidebar: '#141C24',     // warm dark navy rail
  appBg: '#F4F0E9',       // warm cream app background
  card: '#FFFFFF',
  rowHover: '#FAF7F1',
  rowSelected: '#EFF5EF', // faint forest tint
} as const
