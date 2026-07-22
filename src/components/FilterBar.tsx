// Filter row: search + status pill group + category + priority + sort + count.
// All wired to the client-side filtered list for instant response.

import { ALL_STATUSES, ALL_PRIORITIES, ALL_CATEGORIES, BRAND } from '../lib/config'
import type { Status, Priority, Category } from '../lib/types'
import { Icon } from './Icon'

export type SortKey = 'created' | 'updated' | 'priority'

export interface FilterState {
  search: string
  status: Status | 'All'
  category: Category | 'All'
  priority: Priority | 'All'
  sort: SortKey
}

interface FilterBarProps {
  filters: FilterState
  onChange: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void
  onClear: () => void
  count: number
  /** Optional trailing controls (e.g. the Columns menu), rendered before the count. */
  trailing?: React.ReactNode
}

export function FilterBar({ filters, onChange, onClear, count, trailing }: FilterBarProps) {
  const isDirty =
    filters.search !== '' ||
    filters.status !== 'All' ||
    filters.category !== 'All' ||
    filters.priority !== 'All'

  const selectClass =
    'bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 focus:outline-none focus:border-green-500 transition-colors'

  return (
    <div className="flex items-center gap-3 mb-4 flex-wrap">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-xs">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Icon.Search />
        </span>
        <input
          type="text"
          aria-label="Search tickets"
          placeholder="Search tickets, properties…"
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
          className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-green-500 transition-colors"
        />
        {filters.search && (
          <button
            onClick={() => onChange('search', '')}
            aria-label="Clear search"
            title="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-0.5 rounded"
          >
            <Icon.X />
          </button>
        )}
      </div>

      {/* Status pill group */}
      <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-1 py-1">
        {(['All', ...ALL_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => onChange('status', s)}
            className="px-2.5 py-1 rounded-md text-xs font-medium transition-all"
            style={filters.status === s ? { background: BRAND.green, color: 'white' } : { color: '#64748b' }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Category */}
      <select
        aria-label="Filter by category"
        value={filters.category}
        onChange={(e) => onChange('category', e.target.value as Category | 'All')}
        className={selectClass}
      >
        <option value="All">All Categories</option>
        {ALL_CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>

      {/* Priority */}
      <select
        aria-label="Filter by priority"
        value={filters.priority}
        onChange={(e) => onChange('priority', e.target.value as Priority | 'All')}
        className={selectClass}
      >
        <option value="All">All Priorities</option>
        {ALL_PRIORITIES.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>

      {/* Sort */}
      <div className="flex items-center gap-1.5 ml-auto text-xs text-slate-500">
        <Icon.Sort />
        <select
          aria-label="Sort tickets"
          value={filters.sort}
          onChange={(e) => onChange('sort', e.target.value as SortKey)}
          className="bg-transparent text-xs text-slate-600 font-medium focus:outline-none"
        >
          <option value="created">Newest</option>
          <option value="updated">Recently Updated</option>
          <option value="priority">Priority</option>
        </select>
      </div>

      {isDirty && (
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <Icon.X />
          Clear
        </button>
      )}

      {trailing}

      <span className="text-xs text-slate-400 tabular-nums">{count} tickets</span>
    </div>
  )
}
