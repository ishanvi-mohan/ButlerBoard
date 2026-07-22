// Owns the ticket table's column order + visibility and persists it to
// localStorage, mirroring useDashboardLayout. Saved state is reconciled against
// the column registry so adding/removing a column stays forward-compatible.

import { useCallback, useEffect, useState } from 'react'
import { COLUMNS, COLUMN_MAP, type ColumnId } from '../lib/columns'

const STORAGE_KEY = 'butlerboard.columns.v1'

export interface ColumnState {
  id: ColumnId
  visible: boolean
}

function defaultLayout(): ColumnState[] {
  return COLUMNS.map((c) => ({ id: c.id, visible: c.defaultVisible }))
}

function reconcile(saved: ColumnState[]): ColumnState[] {
  const known = new Set(COLUMNS.map((c) => c.id))
  const kept = saved.filter((s) => known.has(s.id))
  const seen = new Set(kept.map((s) => s.id))
  const added = COLUMNS.filter((c) => !seen.has(c.id)).map((c) => ({
    id: c.id,
    visible: c.defaultVisible,
  }))
  // Non-hideable columns can never be persisted as hidden.
  return [...kept, ...added].map((s) => (COLUMN_MAP[s.id].canHide ? s : { ...s, visible: true }))
}

function load(): ColumnState[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultLayout()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return defaultLayout()
    return reconcile(parsed as ColumnState[])
  } catch {
    return defaultLayout()
  }
}

export function useColumnLayout() {
  const [columns, setColumns] = useState<ColumnState[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(columns))
    } catch {
      /* non-fatal */
    }
  }, [columns])

  const setOrder = useCallback((ids: ColumnId[]) => {
    setColumns((prev) => {
      const byId = new Map(prev.map((c) => [c.id, c]))
      return ids.map((id) => byId.get(id)!).filter(Boolean)
    })
  }, [])

  const toggle = useCallback((id: ColumnId) => {
    if (!COLUMN_MAP[id].canHide) return
    setColumns((prev) => prev.map((c) => (c.id === id ? { ...c, visible: !c.visible } : c)))
  }, [])

  const reset = useCallback(() => setColumns(defaultLayout()), [])

  // Ordered list of currently-visible column ids — what the table renders.
  const visibleColumns = columns.filter((c) => c.visible).map((c) => c.id)

  return { columns, visibleColumns, setOrder, toggle, reset }
}
