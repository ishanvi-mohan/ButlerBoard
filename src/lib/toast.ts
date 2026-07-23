// A tiny toast store — no dependencies, no context plumbing. Any component can
// call `toast(...)`; the <Toaster/> mounted once in App subscribes and renders.

import { useEffect, useState } from 'react'

export type ToastKind = 'info' | 'success'

export interface Toast {
  id: number
  message: string
  kind: ToastKind
}

let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<(t: Toast[]) => void>()

function emit() {
  for (const l of listeners) l(toasts)
}

export function toast(message: string, kind: ToastKind = 'info') {
  const t: Toast = { id: nextId++, message, kind }
  toasts = [...toasts, t]
  emit()
  // Auto-dismiss after a few seconds.
  setTimeout(() => dismiss(t.id), 3200)
}

export function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

/** Subscribe a component to the current toast list. */
export function useToasts(): Toast[] {
  const [current, setCurrent] = useState<Toast[]>(toasts)
  useEffect(() => {
    listeners.add(setCurrent)
    return () => {
      listeners.delete(setCurrent)
    }
  }, [])
  return current
}
