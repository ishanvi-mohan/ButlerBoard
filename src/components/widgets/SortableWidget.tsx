// A single draggable dashboard card. The card shell + header (drag handle,
// title, accessory) are uniform across widgets; the body comes from WidgetContent.

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Ticket, Stats } from '../../lib/types'
import { WIDGET_MAP, type WidgetId } from '../../lib/widgets'
import { Icon } from '../Icon'
import { WidgetContent, widgetAccessory } from './widgetContent'

interface SortableWidgetProps {
  id: WidgetId
  tickets: Ticket[]
  stats: Stats | null
}

export function SortableWidget({ id, tickets, stats }: SortableWidgetProps) {
  const def = WIDGET_MAP[id]
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    gridColumn: `span ${def.span}`,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl border border-slate-200 px-4 py-3.5 group/widget"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder ${def.title}`}
            title="Drag to reorder"
            className="text-slate-300 hover:text-slate-600 cursor-grab active:cursor-grabbing opacity-40 group-hover/widget:opacity-100 transition-opacity -ml-1 rounded"
          >
            <Icon.Grip />
          </button>
          <span className="text-xs text-slate-500 font-medium truncate">{def.title}</span>
        </div>
        {widgetAccessory(id, { tickets, stats })}
      </div>
      <WidgetContent id={id} tickets={tickets} stats={stats} />
    </div>
  )
}
