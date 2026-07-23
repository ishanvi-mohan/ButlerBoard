// App composition. State lives here (filters, sort, selection); data comes from
// the API via useTickets; everything below is presentational. No inline data,
// no 900-line blob.

import { useMemo, useState } from 'react'
import { useTickets } from './hooks/useTickets'
import { useColumnLayout } from './hooks/useColumnLayout'
import { PRIORITY_ORDER, BRAND } from './lib/config'
import type { Ticket } from './lib/types'
import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { DashboardGrid } from './components/DashboardGrid'
import { FilterBar, type FilterState } from './components/FilterBar'
import { ColumnsMenu } from './components/ColumnsMenu'
import { TicketTable } from './components/TicketTable'
import { TicketDetail } from './components/TicketDetail'
import { Toaster } from './components/Toaster'

const INITIAL_FILTERS: FilterState = {
  search: '',
  status: 'All',
  category: 'All',
  priority: 'All',
  sort: 'created',
}

export default function App() {
  const { tickets, stats, loading, error, reload } = useTickets()
  const { columns, visibleColumns, setOrder, toggle, reset } = useColumnLayout()
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS)
  const [selected, setSelected] = useState<Ticket | null>(null)

  const setFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
    setFilters((f) => ({ ...f, [key]: value }))

  // Client-side filtering + sorting: instant, since the dataset is small.
  const filtered = useMemo(() => {
    let list = [...tickets]
    const { search, status, category, priority, sort } = filters

    if (search) {
      const q = search.toLowerCase()
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.property.toLowerCase().includes(q) ||
          t.assignee.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q),
      )
    }
    if (status !== 'All') list = list.filter((t) => t.status === status)
    if (category !== 'All') list = list.filter((t) => t.category === category)
    if (priority !== 'All') list = list.filter((t) => t.priority === priority)

    if (sort === 'priority') {
      list.sort((a, b) => PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority))
    } else {
      list.sort((a, b) => (a[sort] < b[sort] ? 1 : -1))
    }
    return list
  }, [tickets, filters])

  const subtitle = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif", background: BRAND.appBg }}
    >
      <Sidebar activeNav="tickets" ticketCount={stats?.byStatus['Open'] ?? tickets.length} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar subtitle={`All properties · ${subtitle}`} />

        <div className="flex flex-1 min-h-0 overflow-hidden">
          <div className="flex-1 min-w-0 flex flex-col overflow-y-auto p-6">
            {error ? (
              <ErrorState message={error} onRetry={reload} />
            ) : loading ? (
              <LoadingState />
            ) : (
              <>
                <DashboardGrid tickets={tickets} stats={stats} />

                <FilterBar
                  filters={filters}
                  onChange={setFilter}
                  onClear={() => setFilters(INITIAL_FILTERS)}
                  count={filtered.length}
                  trailing={
                    <ColumnsMenu
                      columns={columns}
                      onToggle={toggle}
                      onReorder={setOrder}
                      onReset={reset}
                    />
                  }
                />

                <TicketTable
                  tickets={filtered}
                  columns={visibleColumns}
                  selectedId={selected?.id ?? null}
                  onSelect={(t) => setSelected((cur) => (cur?.id === t.id ? null : t))}
                  hasActiveFilters={
                    filters.search !== '' ||
                    filters.status !== 'All' ||
                    filters.category !== 'All' ||
                    filters.priority !== 'All'
                  }
                  onClearFilters={() => setFilters(INITIAL_FILTERS)}
                />
              </>
            )}
          </div>

          {selected && (
            <>
              {/* Dim + click-away backdrop, only when the panel overlays (small screens). */}
              <div
                className="lg:hidden fixed inset-0 bg-black/30 z-40"
                onClick={() => setSelected(null)}
                aria-hidden="true"
              />
              {/* Overlay from the right below lg; in-flow side panel at lg+. */}
              <div className="fixed inset-y-0 right-0 z-50 flex lg:static lg:z-auto">
                <TicketDetail ticket={selected} allTickets={tickets} onClose={() => setSelected(null)} />
              </div>
            </>
          )}
        </div>
      </div>

      <Toaster />
    </div>
  )
}

// ─── Loading / error states ──────────────────────────────────────────────────
function LoadingState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-stone-400 gap-3">
      <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-400 rounded-full animate-spin" />
      <p className="text-sm">Loading tickets…</p>
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 px-6">
      <p className="text-sm text-stone-700 font-medium max-w-md">{message}</p>
      <button
        onClick={onRetry}
        className="text-sm font-semibold text-white rounded-full px-5 py-2"
        style={{ background: BRAND.green }}
      >
        Retry
      </button>
    </div>
  )
}
