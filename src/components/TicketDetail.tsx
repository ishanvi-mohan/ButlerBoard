// Slide-out detail panel: metadata grid, description, activity timeline, actions.

import { useEffect } from 'react'
import { BRAND } from '../lib/config'
import { formatDate, timeAgo, initials } from '../lib/format'
import { toast } from '../lib/toast'
import type { Ticket } from '../lib/types'
import { Icon } from './Icon'
import { StatusBadge, PriorityBadge } from './badges'

function buildActivity(ticket: Ticket) {
  const worked = ticket.status !== 'Open'
  const done = ticket.status === 'Resolved' || ticket.status === 'Closed'
  return [
    { actor: ticket.reporter, action: 'opened this ticket', time: ticket.created },
    ...(worked && ticket.assignee !== 'Unassigned'
      ? [{ actor: ticket.assignee, action: 'assigned and started investigation', time: ticket.updated }]
      : []),
    ...(done && ticket.assignee !== 'Unassigned'
      ? [{ actor: ticket.assignee, action: 'marked as resolved', time: ticket.updated }]
      : []),
  ]
}

export function TicketDetail({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  // ESC closes the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const metadata: { label: string; value: string }[] = [
    { label: 'Property', value: ticket.property },
    { label: 'Category', value: ticket.category },
    { label: 'Assignee', value: ticket.assignee },
    { label: 'Reporter', value: ticket.reporter },
    { label: 'Created', value: formatDate(ticket.created) },
    { label: 'Last Updated', value: formatDate(ticket.updated) },
    { label: 'SLA Deadline', value: formatDate(ticket.slaDeadline) },
    { label: 'Comments', value: String(ticket.comments) },
  ]
  const activity = buildActivity(ticket)

  return (
    <div
      role="dialog"
      aria-label={`Ticket ${ticket.id} details`}
      className="flex flex-col h-full bg-white border-l border-slate-200 w-full max-w-[440px] flex-shrink-0 overflow-hidden shadow-2xl lg:shadow-none"
    >
      {/* Header */}
      <div className="flex items-start justify-between p-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-slate-400 tracking-wide">{ticket.id}</span>
            {ticket.slaBreached && (
              <span className="inline-flex items-center gap-1 text-red-600 bg-red-50 px-2 py-0.5 rounded text-xs font-medium">
                <Icon.Warning /> SLA Breached
              </span>
            )}
          </div>
          <h2 className="text-sm font-semibold text-slate-900 leading-snug max-w-[340px]">{ticket.title}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 transition-colors p-1 -mr-1 mt-0.5 rounded-md"
          aria-label="Close panel (Esc)"
          title="Close (Esc)"
        >
          <Icon.X />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* Status row */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>

        {/* Metadata grid */}
        <div className="px-5 py-4 border-b border-slate-100 grid grid-cols-2 gap-4">
          {metadata.map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-slate-400 mb-0.5">{label}</p>
              <p className="text-sm text-slate-800 font-medium leading-snug">{value}</p>
            </div>
          ))}
        </div>

        {/* Description */}
        <div className="px-5 py-4 border-b border-slate-100">
          <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-medium">Description</p>
          <p className="text-sm text-slate-700 leading-relaxed">{ticket.description}</p>
        </div>

        {/* Activity timeline */}
        <div className="px-5 py-4">
          <p className="text-xs text-slate-400 mb-3 uppercase tracking-wider font-medium">Activity</p>
          <div className="space-y-3">
            {activity.map((entry, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-semibold flex-shrink-0">
                    {initials(entry.actor)}
                  </div>
                  {i < activity.length - 1 && (
                    <div className="w-px flex-1 bg-slate-100 mt-1" style={{ minHeight: 12 }} />
                  )}
                </div>
                <div className="pb-3">
                  <p className="text-xs text-slate-700">
                    <span className="font-medium">{entry.actor}</span>{' '}
                    <span className="text-slate-500">{entry.action}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{timeAgo(entry.time)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="p-4 border-t border-slate-100 flex gap-2">
        <button
          className="flex-1 py-2 rounded-lg text-sm font-medium text-white transition-all hover:brightness-95"
          style={{ background: BRAND.green }}
          onClick={() => toast(`${ticket.id} — status update queued (demo, not persisted).`, 'success')}
        >
          Update Status
        </button>
        <button
          className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          onClick={() => toast(`${ticket.id} — reassignment isn’t wired up in this demo.`)}
        >
          Reassign
        </button>
      </div>
    </div>
  )
}
