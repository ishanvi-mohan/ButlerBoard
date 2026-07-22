// The inner content for each dashboard widget. These are pure presentational
// components driven by the fetched tickets + stats; the card shell and drag
// behaviour live in SortableWidget.

import { BRAND } from '../../lib/config'
import { timeAgo } from '../../lib/format'
import type { Ticket, Stats } from '../../lib/types'
import type { WidgetId } from '../../lib/widgets'
import { Icon } from '../Icon'
import { PriorityBadge } from '../badges'

interface WidgetProps {
  tickets: Ticket[]
  stats: Stats | null
}

// ─── Stat card ───────────────────────────────────────────────────────────────
function StatCard({
  value,
  delta,
  color,
}: {
  value: number
  delta: string
  color: string
}) {
  return (
    <div>
      <p className="text-2xl font-bold text-slate-900 leading-none mb-1 tabular-nums">{value}</p>
      <p className="text-xs" style={{ color }}>
        {delta}
      </p>
    </div>
  )
}

// ─── Horizontal bar list (By Category / By Property) ─────────────────────────
function BarList({ data, icon }: { data: [string, number][]; icon?: boolean }) {
  const max = Math.max(1, ...data.map(([, n]) => n))
  return (
    <div className="space-y-2 mt-1">
      {data.map(([label, n]) => (
        <div key={label} className="flex items-center gap-2">
          <span className="text-xs text-slate-600 w-32 truncate flex items-center gap-1.5">
            {icon && (
              <span className="text-slate-400">
                <Icon.Building />
              </span>
            )}
            {label}
          </span>
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${(n / max) * 100}%`, background: BRAND.green }}
            />
          </div>
          <span className="text-xs text-slate-500 tabular-nums w-6 text-right">{n}</span>
        </div>
      ))}
    </div>
  )
}

// ─── SLA at risk ─────────────────────────────────────────────────────────────
function SlaRisk({ tickets }: { tickets: Ticket[] }) {
  const atRisk = tickets
    .filter((t) => t.slaBreached && (t.status === 'Open' || t.status === 'In Progress'))
    .slice(0, 5)

  if (atRisk.length === 0) {
    return <p className="text-xs text-slate-400 mt-2">No open tickets are breaching SLA. 🎉</p>
  }
  return (
    <div className="space-y-1.5 mt-1">
      {atRisk.map((t) => (
        <div key={t.id} className="flex items-center gap-2">
          <span className="text-red-500 flex-shrink-0">
            <Icon.Warning />
          </span>
          <span className="font-mono text-[11px] text-slate-400 flex-shrink-0">{t.id}</span>
          <span className="text-xs text-slate-700 truncate flex-1">{t.title}</span>
          <PriorityBadge priority={t.priority} />
        </div>
      ))}
    </div>
  )
}

// ─── Recently updated ────────────────────────────────────────────────────────
function Recent({ tickets }: { tickets: Ticket[] }) {
  const recent = [...tickets]
    .sort((a, b) => (a.updated < b.updated ? 1 : -1))
    .slice(0, 5)
  return (
    <div className="space-y-1.5 mt-1">
      {recent.map((t) => (
        <div key={t.id} className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-slate-400 flex-shrink-0">{t.id}</span>
          <span className="text-xs text-slate-700 truncate flex-1">{t.title}</span>
          <span className="text-[11px] text-slate-400 flex-shrink-0">{timeAgo(t.updated)}</span>
        </div>
      ))}
    </div>
  )
}

// Accessory shown on the right of a widget's header (a dot for stats, a count
// pill for lists). Returned alongside the body so SortableWidget can place it.
export function widgetAccessory(id: WidgetId, { tickets, stats }: WidgetProps): React.ReactNode {
  const STAT_COLORS: Record<string, string> = {
    'stat-open': '#3B82F6',
    'stat-inprogress': '#F59E0B',
    'stat-resolved': '#18803A',
    'stat-critical': '#EF4444',
  }
  if (id in STAT_COLORS) {
    return <div className="w-2 h-2 rounded-full" style={{ background: STAT_COLORS[id] }} />
  }
  if (id === 'sla-risk') {
    const n = stats?.openSlaBreaches ?? tickets.filter((t) => t.slaBreached).length
    return (
      <span className="text-[11px] font-semibold text-red-600 bg-red-50 rounded-full px-2 py-0.5">{n}</span>
    )
  }
  return null
}

// The body for a widget by id.
export function WidgetContent({ id, tickets, stats }: WidgetProps & { id: WidgetId }) {
  switch (id) {
    case 'stat-open':
      return <StatCard value={stats?.byStatus['Open'] ?? 0} delta="awaiting triage" color="#94a3b8" />
    case 'stat-inprogress':
      return (
        <StatCard value={stats?.byStatus['In Progress'] ?? 0} delta="being worked" color="#94a3b8" />
      )
    case 'stat-resolved':
      return <StatCard value={stats?.byStatus['Resolved'] ?? 0} delta="this period" color="#94a3b8" />
    case 'stat-critical': {
      const breaches = stats?.openSlaBreaches ?? 0
      return (
        <StatCard
          value={stats?.critical ?? 0}
          delta={breaches ? `${breaches} SLA breach${breaches === 1 ? '' : 'es'}` : 'on track'}
          color={breaches ? '#EF4444' : '#94a3b8'}
        />
      )
    }
    case 'sla-risk':
      return <SlaRisk tickets={tickets} />
    case 'recent':
      return <Recent tickets={tickets} />
    case 'by-category': {
      const data = Object.entries(stats?.byCategory ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 6)
      return <BarList data={data} />
    }
    case 'by-property': {
      const data = Object.entries(stats?.byProperty ?? {}).sort((a, b) => b[1] - a[1])
      return <BarList data={data} icon />
    }
    default:
      return null
  }
}
