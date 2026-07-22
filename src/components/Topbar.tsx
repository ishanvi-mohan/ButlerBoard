// Top bar: page title + subtitle, notification bell, primary "New Ticket" CTA.

import { BRAND } from '../lib/config'
import { toast } from '../lib/toast'
import { Icon } from './Icon'

export function Topbar({ subtitle }: { subtitle: string }) {
  return (
    <header className="flex items-center justify-between px-6 py-3.5 bg-white border-b border-slate-200 flex-shrink-0">
      <div>
        <h1 className="text-base font-semibold text-slate-900">Ticket Dashboard</h1>
        <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          className="text-slate-400 hover:text-slate-700 transition-colors rounded-md p-0.5"
          aria-label="Notifications"
          title="Notifications"
          onClick={() => toast('You’re all caught up — no new notifications.')}
        >
          <Icon.Bell />
        </button>
        <button
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-white transition-all hover:brightness-95"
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
