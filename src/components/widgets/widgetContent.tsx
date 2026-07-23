// The inner content for each dashboard widget. These are pure presentational
// components driven by the fetched tickets + stats; the card shell and drag
// behaviour live in SortableWidget.

import { BRAND } from '../../lib/config'
import { timeAgo } from '../../lib/format'
import { slaSummary, slaAttention } from '../../lib/sla'
import { findRecurring } from '../../lib/recurring'
import type { Ticket, Stats } from '../../lib/types'
import type { WidgetId } from '../../lib/widgets'
import { Icon } from '../Icon'

interface WidgetProps {
  tickets: Ticket[]
  stats: Stats | null
}

// ─── Stat card ───────────────────────────────────────────────────────────────
function StatCard({ value, delta, color }: { value: number; delta: string; color: string }) {
  return (
    <div>
      <p
        className="font-display text-[28px] font-extrabold leading-none mb-1 tabular-nums"
        style={{ color: '#2F6B45' }}
      >
        {value}
      </p>
      <p className="text-[10px] uppercase tracking-wider font-mono mt-1.5" style={{ color }}>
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
          <span className="text-xs text-stone-600 w-32 truncate flex items-center gap-1.5">
            {icon && (
              <span className="text-stone-400">
                <Icon.Building />
              </span>
            )}
            {label}
          </span>
          <div className="flex-1 h-2 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${(n / max) * 100}%`, background: BRAND.green }}
            />
          </div>
          <span className="text-xs text-stone-500 tabular-nums w-6 text-right">{n}</span>
        </div>
      ))}
    </div>
  )
}

// ─── SLA triage ──────────────────────────────────────────────────────────────
// Live status against a deadline derived from priority + created time. The three
// summary chips answer "how healthy are we?"; the list is the "deal with these
// first" queue, most overdue at the top.
function SlaTriage({ tickets }: { tickets: Ticket[] }) {
  const summary = slaSummary(tickets)
  const attention = slaAttention(tickets).slice(0, 5)

  return (
    <div className="mt-1">
      <div className="flex items-center gap-1.5 mb-2.5">
        <Chip label="Breached" n={summary.breached} tone="red" />
        <Chip label="At risk" n={summary.atRisk} tone="amber" />
        <Chip label="On track" n={summary.onTrack} tone="green" />
      </div>

      {attention.length === 0 ? (
        <p className="text-xs text-stone-400">Every open ticket is comfortably within SLA.</p>
      ) : (
        <div className="space-y-1.5">
          {attention.map(({ ticket, sla }) => {
            const breached = sla.bucket === 'breached'
            return (
              <div key={ticket.id} className="flex items-center gap-2">
                <span className={breached ? 'text-red-500' : 'text-amber-500'}>
                  {breached ? <Icon.Warning /> : <Icon.Clock />}
                </span>
                <span className="font-mono text-[11px] text-stone-400 flex-shrink-0">{ticket.id}</span>
                <span className="text-xs text-stone-700 truncate flex-1">{ticket.title}</span>
                <span
                  className={`text-[10px] font-mono font-medium rounded-full px-2 py-0.5 flex-shrink-0 ${
                    breached ? 'text-red-700 bg-red-50' : 'text-amber-700 bg-amber-50'
                  }`}
                >
                  {sla.label}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Chip({ label, n, tone }: { label: string; n: number; tone: 'red' | 'amber' | 'green' }) {
  const tones = {
    red: 'text-red-700 bg-red-50',
    amber: 'text-amber-700 bg-amber-50',
    green: 'text-emerald-700 bg-emerald-50',
  }
  return (
    <span className={`inline-flex items-baseline gap-1 rounded-full px-2 py-0.5 ${tones[tone]}`}>
      <span className="text-xs font-bold tabular-nums">{n}</span>
      <span className="text-[10px] uppercase tracking-wide font-mono">{label}</span>
    </span>
  )
}

// ─── Recurring hotspots ──────────────────────────────────────────────────────
// property + category pairs that keep coming back — the systemic problems worth
// a root-cause fix rather than another close-and-forget.
function RecurringHotspots({ tickets }: { tickets: Ticket[] }) {
  const clusters = findRecurring(tickets, { minCount: 3, windowDays: 90 }).slice(0, 5)

  if (clusters.length === 0) {
    return <p className="text-xs text-stone-400 mt-1">No recurring patterns in the last 90 days.</p>
  }
  return (
    <div className="space-y-1.5 mt-1">
      {clusters.map((c) => (
        <div key={c.key} className="flex items-center gap-2">
          <span
            className="text-[11px] font-bold tabular-nums rounded-md px-1.5 py-0.5 flex-shrink-0"
            style={{ color: BRAND.coral, background: 'rgba(226,102,75,0.10)' }}
          >
            ×{c.count}
          </span>
          <span className="text-xs text-stone-700 truncate flex-1">
            <span className="font-medium">{c.category}</span>
            <span className="text-stone-400"> · {c.property}</span>
          </span>
          {c.openCount > 0 && (
            <span className="text-[10px] font-mono text-stone-500 flex-shrink-0">
              {c.openCount} open
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Recently updated ────────────────────────────────────────────────────────
function Recent({ tickets }: { tickets: Ticket[] }) {
  const recent = [...tickets].sort((a, b) => (a.updated < b.updated ? 1 : -1)).slice(0, 5)
  return (
    <div className="space-y-1.5 mt-1">
      {recent.map((t) => (
        <div key={t.id} className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-stone-400 flex-shrink-0">{t.id}</span>
          <span className="text-xs text-stone-700 truncate flex-1">{t.title}</span>
          <span className="text-[11px] text-stone-400 flex-shrink-0">{timeAgo(t.updated)}</span>
        </div>
      ))}
    </div>
  )
}

// Accessory shown on the right of a widget's header (a dot for stats, a count
// pill for lists). Returned alongside the body so SortableWidget can place it.
export function widgetAccessory(id: WidgetId, { tickets }: WidgetProps): React.ReactNode {
  const STAT_COLORS: Record<string, string> = {
    'stat-open': '#3B82F6',
    'stat-inprogress': '#F59E0B',
    'stat-resolved': '#2F6B45',
    'stat-critical': '#EF4444',
  }
  if (id in STAT_COLORS) {
    return <div className="w-2 h-2 rounded-full" style={{ background: STAT_COLORS[id] }} />
  }
  if (id === 'sla-triage') {
    const n = slaSummary(tickets).breached
    return (
      <span className="text-[11px] font-semibold text-red-600 bg-red-50 rounded-full px-2 py-0.5">
        {n} breached
      </span>
    )
  }
  if (id === 'recurring') {
    const n = findRecurring(tickets, { minCount: 3, windowDays: 90 }).length
    return (
      <span
        className="text-[11px] font-semibold rounded-full px-2 py-0.5"
        style={{ color: BRAND.coral, background: 'rgba(226,102,75,0.10)' }}
      >
        {n} hotspots
      </span>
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
      return <StatCard value={stats?.byStatus['In Progress'] ?? 0} delta="being worked" color="#94a3b8" />
    case 'stat-resolved':
      return <StatCard value={stats?.byStatus['Resolved'] ?? 0} delta="this period" color="#94a3b8" />
    case 'stat-critical': {
      const breaches = slaSummary(tickets).breached
      return (
        <StatCard
          value={stats?.critical ?? 0}
          delta={breaches ? `${breaches} SLA breach${breaches === 1 ? '' : 'es'}` : 'on track'}
          color={breaches ? '#EF4444' : '#94a3b8'}
        />
      )
    }
    case 'sla-triage':
      return <SlaTriage tickets={tickets} />
    case 'recurring':
      return <RecurringHotspots tickets={tickets} />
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
