// Renders active toasts in the bottom-right. Mounted once in App.

import { useToasts, dismiss } from '../lib/toast'
import { Icon } from './Icon'

export function Toaster() {
  const toasts = useToasts()
  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[320px] max-w-[calc(100vw-2rem)]"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-2.5 bg-white border border-slate-200 rounded-xl shadow-lg px-3.5 py-3 animate-[fadeIn_0.15s_ease-out]"
        >
          <span
            className="mt-0.5 flex-shrink-0"
            style={{ color: t.kind === 'success' ? '#18803A' : '#3B82F6' }}
          >
            {t.kind === 'success' ? <Icon.Check /> : <Icon.Info />}
          </span>
          <p className="text-sm text-slate-700 leading-snug flex-1">{t.message}</p>
          <button
            onClick={() => dismiss(t.id)}
            className="text-slate-400 hover:text-slate-700 transition-colors flex-shrink-0 mt-0.5"
            aria-label="Dismiss notification"
          >
            <Icon.X />
          </button>
        </div>
      ))}
    </div>
  )
}
