// The customisable overview: a 4-column grid of draggable widgets plus a
// "Customize" menu to show/hide them. Order + visibility are owned by
// useDashboardLayout and persisted to localStorage.

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { useDashboardLayout } from '../hooks/useDashboardLayout'
import { WIDGET_MAP, type WidgetId } from '../lib/widgets'
import type { Ticket, Stats } from '../lib/types'
import { Icon } from './Icon'
import { SortableWidget } from './widgets/SortableWidget'
import { WidgetContent, widgetAccessory } from './widgets/widgetContent'

interface DashboardGridProps {
  tickets: Ticket[]
  stats: Stats | null
}

export function DashboardGrid({ tickets, stats }: DashboardGridProps) {
  const { layout, setOrder, toggle, reset } = useDashboardLayout()
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeId, setActiveId] = useState<WidgetId | null>(null)

  const sensors = useSensors(
    // A small activation distance so clicks on the handle don't immediately drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const visibleIds = layout.filter((w) => w.visible).map((w) => w.id)

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as WidgetId)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null)
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = visibleIds.indexOf(active.id as WidgetId)
    const newIndex = visibleIds.indexOf(over.id as WidgetId)
    if (oldIndex === -1 || newIndex === -1) return
    const reordered = arrayMove(visibleIds, oldIndex, newIndex)
    // Persist the new order, keeping hidden widgets after the visible ones.
    const hidden = layout.filter((w) => !w.visible).map((w) => w.id)
    setOrder([...reordered, ...hidden])
  }

  return (
    <div className="mb-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Overview</h2>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Drag to rearrange · Customize to add or hide
          </span>
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="true"
            aria-expanded={menuOpen}
            title="Show, hide or reset dashboard widgets"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 hover:border-slate-300 transition-colors"
          >
            <Icon.Sliders />
            Customize
          </button>

          {menuOpen && (
            <>
              {/* click-away backdrop */}
              <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-1.5">
                <div className="px-2 pt-1.5 pb-1">
                  <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Widgets</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Toggle what shows. Drag cards on the board to reorder — your layout is saved.
                  </p>
                </div>
                {layout.map((w) => {
                  const def = WIDGET_MAP[w.id]
                  return (
                    <button
                      key={w.id}
                      onClick={() => toggle(w.id)}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <span className={w.visible ? '' : 'text-slate-400'}>{def.title}</span>
                      <span className={w.visible ? 'text-green-600' : 'text-slate-300'}>
                        {w.visible ? <Icon.Eye /> : <Icon.EyeOff />}
                      </span>
                    </button>
                  )
                })}
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    onClick={reset}
                    className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    Reset to default
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Grid */}
      {visibleIds.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-xl py-8 text-center text-sm text-slate-400">
          No widgets shown. Use “Customize” to add some.
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <SortableContext items={visibleIds} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-start">
              {visibleIds.map((id) => (
                <SortableWidget key={id} id={id} tickets={tickets} stats={stats} />
              ))}
            </div>
          </SortableContext>

          {/* Floating preview of the widget being dragged. */}
          <DragOverlay>
            {activeId ? (
              <div className="bg-white rounded-xl border border-slate-200 shadow-xl px-4 py-3.5 cursor-grabbing">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-500 font-medium">{WIDGET_MAP[activeId].title}</span>
                  {widgetAccessory(activeId, { tickets, stats })}
                </div>
                <WidgetContent id={activeId} tickets={tickets} stats={stats} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  )
}
