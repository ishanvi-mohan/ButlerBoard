// Top bar: page title + subtitle, notification bell, primary "New Ticket" CTA.

import { BRAND } from '../lib/config'
import { toast } from '../lib/toast'
import { Icon } from './Icon'

export function Topbar({ subtitle }: { subtitle: string }) {
  return (
    <header className="flex items-center justify-between px-6 py-3.5 bg-white border-b border-stone-200 flex-shrink-0">
      <div>
        <h1 className="text-xl font-bold text-stone-900 tracking-tight">Ticket Dashboard</h1>
        <p className="text-xs text-stone-400 mt-0.5">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          className="text-stone-400 hover:text-stone-700 transition-colors rounded-md p-0.5"
          aria-label="Notifications"
          title="Notifications"
          onClick={() => toast('You’re all caught up — no new notifications.')}
        >
          <Icon.Bell />
        </button>
        <button
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-white transition-all hover:brightness-95 shadow-sm"
          style={{ background: BRAND.green }}
          title="Create a new ticket"
          onClick={() => toast('“New Ticket” would open a create form here — not wired up in this demo.')}
        >
          <Icon.Plus />
          New Ticket
        </button>
      </div>
    </header>
  )
}
