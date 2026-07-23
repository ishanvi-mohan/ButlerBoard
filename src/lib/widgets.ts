// Registry of dashboard widgets. This is the single source of truth for which
// widgets exist, their titles, default visibility and grid span. The layout
// hook reconciles persisted state against this list, so adding a widget here is
// all it takes to make it available in the "Customize" menu.

export type WidgetId =
  | 'stat-open'
  | 'stat-inprogress'
  | 'stat-resolved'
  | 'stat-critical'
  | 'sla-triage'
  | 'recurring'
  | 'by-category'
  | 'by-property'
  | 'recent'

export interface WidgetDef {
  id: WidgetId
  title: string
  /** How many columns of the 4-col grid this widget spans. */
  span: 1 | 2
  defaultVisible: boolean
}

export const WIDGETS: WidgetDef[] = [
  { id: 'stat-open', title: 'Open', span: 1, defaultVisible: true },
  { id: 'stat-inprogress', title: 'In Progress', span: 1, defaultVisible: true },
  { id: 'stat-resolved', title: 'Resolved', span: 1, defaultVisible: true },
  { id: 'stat-critical', title: 'Critical', span: 1, defaultVisible: true },
  { id: 'sla-triage', title: 'SLA Triage', span: 2, defaultVisible: true },
  { id: 'recurring', title: 'Recurring Hotspots', span: 2, defaultVisible: true },
  { id: 'recent', title: 'Recently Updated', span: 2, defaultVisible: false },
  { id: 'by-category', title: 'By Category', span: 2, defaultVisible: false },
  { id: 'by-property', title: 'By Property', span: 2, defaultVisible: false },
]

export const WIDGET_MAP: Record<WidgetId, WidgetDef> = Object.fromEntries(
  WIDGETS.map((w) => [w.id, w]),
) as Record<WidgetId, WidgetDef>
