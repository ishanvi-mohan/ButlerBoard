// Owns the dashboard's widget order + visibility and persists it to
// localStorage, so a facilities manager's customised layout survives a refresh.
//
// The persisted value is reconciled against the widget registry on load: any
// widget added to the registry later appears (using its default visibility),
// and any id no longer in the registry is dropped. This keeps old saved layouts
// forward-compatible instead of breaking when the widget set changes.

import { useCallback, useEffect, useState } from 'react'
import { WIDGETS, type WidgetId } from '../lib/widgets'

const STORAGE_KEY = 'butlerboard.dashboard.v1'

export interface WidgetState {
  id: WidgetId
  visible: boolean
}

function defaultLayout(): WidgetState[] {
  return WIDGETS.map((w) => ({ id: w.id, visible: w.defaultVisible }))
}

function reconcile(saved: WidgetState[]): WidgetState[] {
  const known = new Set(WIDGETS.map((w) => w.id))
  // Keep saved order for still-valid widgets...
  const kept = saved.filter((s) => known.has(s.id))
  const seen = new Set(kept.map((s) => s.id))
  // ...then append any newly-registered widgets at the end.
  const added = WIDGETS.filter((w) => !seen.has(w.id)).map((w) => ({
    id: w.id,
    visible: w.defaultVisible,
  }))
  return [...kept, ...added]
}

function load(): WidgetState[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultLayout()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return defaultLayout()
    return reconcile(parsed as WidgetState[])
  } catch {
    return defaultLayout()
  }
}

export function useDashboardLayout() {
  const [layout, setLayout] = useState<WidgetState[]>(load)

  // Persist on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(layout))
    } catch {
      /* storage full or unavailable — non-fatal, layout just won't persist */
    }
  }, [layout])

  const setOrder = useCallback((ids: WidgetId[]) => {
    setLayout((prev) => {
      const byId = new Map(prev.map((w) => [w.id, w]))
      return ids.map((id) => byId.get(id)!).filter(Boolean)
    })
  }, [])

  const toggle = useCallback((id: WidgetId) => {
    setLayout((prev) => prev.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w)))
  }, [])

  const reset = useCallback(() => setLayout(defaultLayout()), [])

  return { layout, setOrder, toggle, reset }
}
