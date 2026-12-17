export interface UiLink {
  label: string
  to: string
}

// a pictogram named after what it shows: each site draws it with its own icons, or leaves it out
export type UiIcon = 'briefcase' | 'calendar' | 'code' | 'euro' | 'exchange' | 'first-aid' | 'government' | 'heart' | 'home' | 'leaf' | 'palette' | 'scales'

export interface UiLabel {
  label: string
  icon?: UiIcon
}

export interface UiCard {
  title: string
  description: string
  to: string
  detail?: string
  tags?: (string | UiLabel)[]
  features?: UiLabel[]
  badges?: UiBadge[]
  note?: string
}

export interface UiCardListProps {
  cards: UiCard[]
  empty?: { title: string, text: string }
}

export interface UiFilterOption {
  value: string
  label: string
}

export interface UiFilter {
  name: string
  label: string
  allLabel: string
  options: UiFilterOption[]
}

export interface UiCountedOption extends UiFilterOption {
  count: number
}

export interface UiCountedFilter extends Omit<UiFilter, 'options'> {
  options: UiCountedOption[]
}

// models: default (the selection), search (the searched text); emits clear
export interface UiFiltersProps {
  label: string
  filters: UiCountedFilter[]
  searchField?: { label: string, placeholder?: string }
  activeCount?: number
}

export type UiFilterSelection = Record<string, string>

export interface UiFilterableCard {
  card: UiCard
  // the values of each filter: a card has one for most filters, and none or several for some, such as its services
  values: Record<string, string[]>
  text?: string
  ranks?: Record<string, number>
}

export interface UiSortOption {
  value: string
  label: string
}

export interface UiListCriteria {
  selection: UiFilterSelection
  search: string
  sort: string
}

export interface UiActiveFilter {
  name: string
  label: string
}

// model: sort; emits remove(name)
export interface UiListToolbarProps {
  count: number
  countLabel: string
  sortLabel: string
  sorts: UiSortOption[]
  active: UiActiveFilter[]
}

export interface UiBreadcrumbProps {
  links: UiLink[]
  current: string
}

export interface UiPageHeaderProps {
  title: string
  lead?: string
  breadcrumb?: UiBreadcrumbProps
}

export interface UiBadge {
  label: string
  qualifier?: string
  tone: 'neutral' | 'success' | 'warning' | 'muted'
}

// slots: aside (side column), default (main column)
export interface UiListPageProps {
  title: string
  lead?: string
}

// slots: default (main column), aside (side column)
export interface UiDetailPageProps {
  title: string
  breadcrumb?: UiBreadcrumbProps
  details?: string[]
  badges?: UiBadge[]
}

// slot: default
export interface UiSectionProps {
  title: string
}

export interface UiDefinitionValue {
  label: string
  href?: string
  code?: boolean
}

export interface UiDefinition {
  term: string
  values: UiDefinitionValue[]
}

export interface UiDefinitionListProps {
  title: string
  definitions: UiDefinition[]
}

export interface UiField {
  name: string
  label: string | null
  type: string | null
  required: boolean
  description: string | null
  choices: string[]
  fields: UiField[]
}

export interface UiFieldListProps {
  fields: UiField[]
}

export type UiCodeLanguage = 'json'

export interface UiCodeBlockProps {
  code: string
  language: UiCodeLanguage
  label: string
}
