// The ticket list, rendered as a CSS grid "table". Which columns show, and in
// what order, is driven by `columns` (an ordered list of visible column ids) so
// the user can customise it. Rows are clickable/keyboard-operable and open the
// detail panel.

import { BRAND } from '../lib/config'
import { COLUMN_MAP, type ColumnId } from '../lib/columns'
import { timeAgo, initials } from '../lib/format'
import type { Ticket } from '../lib/types'
import { Icon } from './Icon'
import { StatusBadge, PriorityBadge } from './badges'

interface TicketTableProps {
  tickets: Ticket[]
  columns: ColumnId[]
  selectedId: string | null
  onSelect: (ticket: Ticket) => void
  hasActiveFilters?: boolean
  onClearFilters?: () => void
}

// Per-column cell renderer. `hovered` lets the last column show its chevron cue.
function renderCell(col: ColumnId, ticket: Ticket) {
  switch (col) {
    case 'ticket':
      return (
        <div className="flex flex-col justify-center min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-mono text-[11px] text-stone-400">{ticket.id}</span>
            {ticket.slaBreached && (
              <span className="text-red-500" title="SLA breached">
                <Icon.Warning />
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-stone-800 truncate leading-snug">{ticket.title}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[11px] text-stone-400">{ticket.category}</span>
            {ticket.comments > 0 && (
              <span className="flex items-center gap-1 text-[11px] text-stone-400">
                <Icon.Comment />
                {ticket.comments}
              </span>
            )}
          </div>
        </div>
      )
    case 'status':
      return <StatusBadge status={ticket.status} />
    case 'priority':
      return <PriorityBadge priority={ticket.priority} />
    case 'property':
      return <span className="text-sm text-stone-600 truncate">{ticket.property}</span>
    case 'assignee':
      return ticket.assignee === 'Unassigned' ? (
        <span className="text-sm text-stone-400 italic">Unassigned</span>
      ) : (
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white flex-shrink-0"
            style={{ background: BRAND.green }}
          >
            {initials(ticket.assignee)}
          </div>
          <span className="text-sm text-stone-600 truncate">{ticket.assignee.split(' ')[0]}</span>
        </div>
      )
    case 'updated':
      return (
        <div className="flex items-center justify-between gap-1 w-full">
          <span className="text-xs text-stone-400">{timeAgo(ticket.updated)}</span>
          <span className="text-stone-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <Icon.ChevronRight />
          </span>
        </div>
      )
  }
}

export function TicketTable({
  tickets,
  columns,
  selectedId,
  onSelect,
  hasActiveFilters,
  onClearFilters,
}: TicketTableProps) {
  const gridTemplate = columns.map((id) => `${COLUMN_MAP[id].span}fr`).join(' ')

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_1px_2px_rgba(60,50,40,0.04)]">
      {/* Header — sticks to the top of the scrolling content column. */}
      <div
        className="grid text-[10px] font-mono font-medium text-stone-400 uppercase tracking-[0.14em] border-b border-stone-100 sticky top-0 bg-white z-10 rounded-t-2xl"
        style={{ gridTemplateColumns: gridTemplate }}
      >
        {columns.map((id) => (
          <div key={id} className="px-4 py-3">
            {COLUMN_MAP[id].label}
          </div>
        ))}
      </div>

      {/* Rows — clip the bottom corners without trapping the sticky header. */}
      <div className="overflow-hidden rounded-b-xl">
        {tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-14 text-center px-6">
            <span className="text-stone-300">
              <Icon.Search />
            </span>
            <p className="text-sm text-stone-500 font-medium">No tickets match your filters</p>
            <p className="text-xs text-stone-400">Try a different search or loosen the filters above.</p>
            {hasActiveFilters && onClearFilters && (
              <button
                onClick={onClearFilters}
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-white rounded-full px-4 py-1.5"
                style={{ background: BRAND.green }}
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          tickets.map((ticket) => {
            const isSelected = selectedId === ticket.id
            return (
              <div
                key={ticket.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${ticket.id}: ${ticket.title}`}
                onClick={() => onSelect(ticket)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelect(ticket)
                  }
                }}
                className="grid cursor-pointer transition-colors border-b border-stone-50 last:border-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-inset relative"
                style={{
                  gridTemplateColumns: gridTemplate,
                  background: isSelected ? BRAND.rowSelected : undefined,
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) (e.currentTarget as HTMLElement).style.background = BRAND.rowHover
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) (e.currentTarget as HTMLElement).style.background = ''
                }}
              >
                {isSelected && (
                  <span className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: BRAND.green }} />
                )}
                {columns.map((id) => (
                  <div key={id} className="px-4 py-3 flex items-center min-w-0">
                    {renderCell(id, ticket)}
                  </div>
                ))}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
