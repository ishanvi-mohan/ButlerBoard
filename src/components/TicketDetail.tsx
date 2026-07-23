// Slide-out detail panel: metadata grid, description, activity timeline, actions.

import { useEffect } from 'react'
import { BRAND } from '../lib/config'
import { formatDate, timeAgo, initials } from '../lib/format'
import { slaDeadline as computeDeadline } from '../lib/sla'
import { recurringForTicket } from '../lib/recurring'
import { toast } from '../lib/toast'
import type { Ticket } from '../lib/types'
import { Icon } from './Icon'
import { StatusBadge, PriorityBadge, SlaBadge } from './badges'

// Format a Date back into the "DD Mon · HH:MM" style used across the UI.
function fmtDeadline(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  const iso = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
  return formatDate(iso)
}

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

export function TicketDetail({
  ticket,
  allTickets,
  onClose,
}: {
  ticket: Ticket
  allTickets: Ticket[]
  onClose: () => void
}) {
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
    { label: 'SLA Deadline', value: fmtDeadline(computeDeadline(ticket)) },
    { label: 'Comments', value: String(ticket.comments) },
  ]
  const activity = buildActivity(ticket)
  // Does this ticket belong to a recurring pattern? (Butler's "institutional memory".)
  const recurring = recurringForTicket(ticket, allTickets, { minCount: 3, windowDays: 90 })

  return (
    <div
      role="dialog"
      aria-label={`Ticket ${ticket.id} details`}
      className="flex flex-col h-full bg-white border-l border-stone-200 w-full max-w-[440px] flex-shrink-0 overflow-hidden shadow-2xl lg:shadow-none"
    >
      {/* Header */}
      <div className="flex items-start justify-between p-5 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-stone-400 tracking-wide">{ticket.id}</span>
          </div>
          <h2 className="font-display text-[17px] font-bold text-stone-900 leading-snug max-w-[340px]">{ticket.title}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-stone-400 hover:text-stone-700 transition-colors p-1 -mr-1 mt-0.5 rounded-md"
          aria-label="Close panel (Esc)"
          title="Close (Esc)"
        >
          <Icon.X />
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* Status row */}
        <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2 flex-wrap">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          <SlaBadge ticket={ticket} />
        </div>

        {/* Institutional memory — flag when this ticket is part of a recurring pattern. */}
        {recurring && (
          <div className="px-5 pt-4">
            <div
              className="rounded-xl border p-3"
              style={{ borderColor: 'rgba(226,102,75,0.35)', background: 'rgba(226,102,75,0.06)' }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span style={{ color: BRAND.coral }}>
                  <Icon.Warning />
                </span>
                <span className="eyebrow" style={{ color: BRAND.coral }}>
                  Recurring issue
                </span>
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">
                <span className="font-semibold">
                  {recurring.count} {recurring.category} tickets
                </span>{' '}
                logged at <span className="font-semibold">{recurring.property}</span> in the last 90 days
                {recurring.openCount > 0 ? `, ${recurring.openCount} still open.` : '.'}
              </p>
              <p className="text-[11px] text-stone-500 mt-1">
                Likely a systemic fault worth a root-cause fix, not another one-off close.
              </p>
            </div>
          </div>
        )}

        {/* Metadata grid */}
        <div className="px-5 py-4 border-b border-stone-100 grid grid-cols-2 gap-4">
          {metadata.map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-stone-400 mb-0.5">{label}</p>
              <p className="text-sm text-stone-800 font-medium leading-snug">{value}</p>
            </div>
          ))}
        </div>

        {/* Description */}
        <div className="px-5 py-4 border-b border-stone-100">
          <p className="eyebrow mb-2">Description</p>
          <p className="text-sm text-stone-700 leading-relaxed">{ticket.description}</p>
        </div>

        {/* Activity timeline */}
        <div className="px-5 py-4">
          <p className="eyebrow mb-3">Activity</p>
          <div className="space-y-3">
            {activity.map((entry, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 text-xs font-semibold flex-shrink-0">
                    {initials(entry.actor)}
                  </div>
                  {i < activity.length - 1 && (
                    <div className="w-px flex-1 bg-stone-100 mt-1" style={{ minHeight: 12 }} />
                  )}
                </div>
                <div className="pb-3">
                  <p className="text-xs text-stone-700">
                    <span className="font-medium">{entry.actor}</span>{' '}
                    <span className="text-stone-500">{entry.action}</span>
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">{timeAgo(entry.time)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="p-4 border-t border-stone-100 flex gap-2">
        <button
          className="flex-1 py-2 rounded-full text-sm font-semibold text-white transition-all hover:brightness-95"
          style={{ background: BRAND.green }}
          onClick={() => toast(`${ticket.id} — status update queued (demo, not persisted).`, 'success')}
        >
          Update Status
        </button>
        <button
          className="px-4 py-2 rounded-full text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 transition-colors"
          onClick={() => toast(`${ticket.id} — reassignment isn’t wired up in this demo.`)}
        >
          Reassign
        </button>
      </div>
    </div>
  )
}
