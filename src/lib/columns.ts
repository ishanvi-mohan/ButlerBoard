// Registry of ticket-table columns. Single source of truth for which columns
// exist, their labels, grid width (in fr units) and whether they can be hidden.
// The column-layout hook reconciles persisted state against this list.

export type ColumnId = 'ticket' | 'status' | 'priority' | 'property' | 'assignee' | 'updated'

export interface ColumnDef {
  id: ColumnId
  label: string
  /** Grid track width in fr units. */
  span: number
  defaultVisible: boolean
  /** The Ticket column is the anchor and can't be hidden. */
  canHide: boolean
}

export const COLUMNS: ColumnDef[] = [
  { id: 'ticket', label: 'Ticket', span: 2.2, defaultVisible: true, canHide: false },
  { id: 'status', label: 'Status', span: 1, defaultVisible: true, canHide: true },
  { id: 'priority', label: 'Priority', span: 0.9, defaultVisible: true, canHide: true },
  { id: 'property', label: 'Property', span: 1.1, defaultVisible: true, canHide: true },
  { id: 'assignee', label: 'Assignee', span: 1, defaultVisible: true, canHide: true },
  { id: 'updated', label: 'Updated', span: 0.7, defaultVisible: true, canHide: true },
]

export const COLUMN_MAP: Record<ColumnId, ColumnDef> = Object.fromEntries(
  COLUMNS.map((c) => [c.id, c]),
) as Record<ColumnId, ColumnDef>
