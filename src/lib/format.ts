// Small date/time formatting helpers used across the UI.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-07-22 10:31" → "22 Jul · 10:31" */
export function formatDate(iso: string): string {
  const [date, time] = iso.split(' ')
  const [, m, d] = date.split('-')
  return `${d} ${MONTHS[parseInt(m, 10) - 1]} · ${time}`
}

/** Relative "2h ago" style timestamp, measured from the current time. */
export function timeAgo(iso: string): string {
  const then = new Date(iso.replace(' ', 'T'))
  const diffMins = Math.floor((Date.now() - then.getTime()) / 60000)
  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHrs = Math.floor(diffMins / 60)
  if (diffHrs < 24) return `${diffHrs}h ago`
  return `${Math.floor(diffHrs / 24)}d ago`
}

/** Initials for an avatar, e.g. "Rajan Mehta" → "RM". */
export function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
