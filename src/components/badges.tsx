// Reusable status / priority / SLA indicators — preserved from the Figma design.

import { STATUS_CONFIG, PRIORITY_CONFIG } from '../lib/config'
import { slaStatus } from '../lib/sla'
import type { Status, Priority, Ticket } from '../lib/types'
import { Icon } from './Icon'

export function StatusBadge({ status }: { status: Status }) {
  const c = STATUS_CONFIG[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${c.color} ${c.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const c = PRIORITY_CONFIG[priority]
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${c.color} ${c.bg}`}>
      {priority}
    </span>
  )
}

// Live SLA badge — computes status from priority + created time (see lib/sla),
// so it reflects the deadline at the moment of viewing rather than a stored flag.
export function SlaBadge({ ticket }: { ticket: Ticket }) {
  const s = slaStatus(ticket)
  if (s.bucket === 'not-tracked') return null
  const tone =
    s.bucket === 'breached'
      ? 'text-red-700 bg-red-50'
      : s.bucket === 'at-risk'
        ? 'text-amber-700 bg-amber-50'
        : 'text-emerald-700 bg-emerald-50'
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${tone}`}
    >
      {s.bucket === 'breached' ? <Icon.Warning /> : <Icon.Clock />}
      {s.label}
    </span>
  )
}
