// "Columns" dropdown: drag to reorder + eye toggles to show/hide the ticket
// table's columns. State lives in useColumnLayout (persisted); this is the UI.

import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { COLUMN_MAP, type ColumnId } from '../lib/columns'
import type { ColumnState } from '../hooks/useColumnLayout'
import { Icon } from './Icon'

interface ColumnsMenuProps {
  columns: ColumnState[]
  onToggle: (id: ColumnId) => void
  onReorder: (ids: ColumnId[]) => void
  onReset: () => void
}

function SortableRow({
  col,
  onToggle,
}: {
  col: ColumnState
  onToggle: (id: ColumnId) => void
}) {
  const def = COLUMN_MAP[col.id]
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: col.id,
  })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 bg-white"
    >
      <button
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${def.label}`}
        title="Drag to reorder"
        className="text-slate-300 hover:text-slate-600 cursor-grab active:cursor-grabbing rounded"
      >
        <Icon.Grip />
      </button>
      <span className={`text-sm flex-1 ${col.visible ? 'text-slate-700' : 'text-slate-400'}`}>
        {def.label}
      </span>
      {def.canHide ? (
        <button
          onClick={() => onToggle(col.id)}
          aria-label={col.visible ? `Hide ${def.label} column` : `Show ${def.label} column`}
          title={col.visible ? 'Hide column' : 'Show column'}
          className={col.visible ? 'text-green-600' : 'text-slate-300 hover:text-slate-500'}
        >
          {col.visible ? <Icon.Eye /> : <Icon.EyeOff />}
        </button>
      ) : (
        <span className="text-[10px] text-slate-300 uppercase tracking-wide">fixed</span>
      )}
    </div>
  )
}

export function ColumnsMenu({ columns, onToggle, onReorder, onReset }: ColumnsMenuProps) {
  const [open, setOpen] = useState(false)
  const ids = columns.map((c) => c.id)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = ids.indexOf(active.id as ColumnId)
    const newIndex = ids.indexOf(over.id as ColumnId)
    if (oldIndex === -1 || newIndex === -1) return
    onReorder(arrayMove(ids, oldIndex, newIndex))
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        title="Reorder, show or hide table columns"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-2 hover:border-slate-300 transition-colors"
      >
        <Icon.Columns />
        Columns
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-1.5">
            <div className="px-2 pt-1.5 pb-1">
              <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Columns</p>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                Drag to reorder · toggle to show or hide. Saved automatically.
              </p>
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                {columns.map((col) => (
                  <SortableRow key={col.id} col={col} onToggle={onToggle} />
                ))}
              </SortableContext>
            </DndContext>
            <div className="border-t border-slate-100 mt-1 pt-1">
              <button
                onClick={onReset}
                className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-50 transition-colors"
              >
                Reset to default
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
