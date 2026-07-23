// Fixed left rail: logo, nav with a count badge, and the user footer.

import { BRAND } from '../lib/config'
import { Icon } from './Icon'

interface SidebarProps {
  activeNav: string
  ticketCount: number
}

export function Sidebar({ activeNav, ticketCount }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Icon.Dashboard },
    { id: 'tickets', label: 'Tickets', icon: Icon.Tickets, badge: ticketCount },
    { id: 'properties', label: 'Properties', icon: Icon.Properties },
    { id: 'reports', label: 'Reports', icon: Icon.Reports },
    { id: 'settings', label: 'Settings', icon: Icon.Settings },
  ]

  return (
    <aside className="flex flex-col w-[220px] flex-shrink-0 h-full" style={{ background: BRAND.sidebar }}>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/[0.07]">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: BRAND.coral }}
          >
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
              <path d="M3 7c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="7" cy="7" r="1.5" fill="white" />
            </svg>
          </div>
          <div>
            <p className="font-display text-white font-bold text-[15px] leading-none tracking-tight">Butler</p>
            <p className="text-white/40 text-[10px] mt-1 tracking-[0.12em] uppercase font-mono">Asia Operations</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ id, label, icon: NavIcon, badge }) => {
          const active = id === activeNav
          return (
            <button
              key={id}
              aria-current={active ? 'page' : undefined}
              title={label}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-all group hover:bg-white/[0.04]"
              style={
                active
                  ? { background: 'rgba(47,107,69,0.22)', color: BRAND.accentGreen }
                  : { color: 'rgba(255,255,255,0.5)' }
              }
            >
              <span className="flex items-center gap-2.5">
                <NavIcon />
                <span className="text-sm font-medium">{label}</span>
              </span>
              {badge ? (
                <span
                  className="text-[10px] font-semibold rounded-full px-1.5 py-0.5 leading-none"
                  style={{ background: BRAND.green, color: 'white' }}
                >
                  {badge}
                </span>
              ) : null}
            </button>
          )
        })}
      </nav>

      {/* User */}
      <div className="px-4 py-4 border-t border-white/[0.07]">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
            style={{ background: BRAND.green }}
          >
            SL
          </div>
          <div className="min-w-0">
            <p className="text-white/90 text-xs font-medium truncate">Sarah Lim</p>
            <p className="text-white/40 text-[10px]">Facilities Manager</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
