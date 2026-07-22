// Reusable status / priority / SLA indicators — preserved from the Figma design.

import { STATUS_CONFIG, PRIORITY_CONFIG } from '../lib/config'
import type { Status, Priority } from '../lib/types'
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

export function SLAIndicator({ slaBreached, deadline }: { slaBreached: boolean; deadline: string }) {
  if (slaBreached) {
    return (
      <span className="inline-flex items-center gap-1 text-red-600 text-xs font-medium">
        <Icon.Warning />
        Breached
      </span>
    )
  }
  const [, time] = deadline.split(' ')
  return (
    <span className="inline-flex items-center gap-1 text-slate-400 text-xs">
      <Icon.Clock />
      {time}
    </span>
  )
}
