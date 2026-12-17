import type { RegistryRecord } from '@datagouv/algos-core'
import type { Messages } from '../i18n/messages'
import type { UiBadge, UiIcon } from '../shared/types/ui'

// the texts of these values are in the messages of each language (web/i18n); what follows is the same in every language

export const THEMATIC_AREA_ICONS: Record<RegistryRecord['cv:thematicArea'], UiIcon> = {
  solidarity: 'heart',
  taxation: 'euro',
  employment: 'briefcase',
  retirement: 'calendar',
  housing: 'home',
  culture: 'palette',
  health: 'first-aid',
  citizenship: 'government',
  environment: 'leaf',
}

export const SOURCE_OPENNESS_TONES: Record<RegistryRecord['source_openness'], UiBadge['tone']> = {
  open: 'success',
  hybrid: 'warning',
  closed: 'muted',
}

// the name of each filter in the address of the catalogue: one name for every language, so that an address keeps working in another one
export const FACET_NAMES = {
  'cv:thematicArea': 'domaine',
  'cv:hasCompetentAuthority': 'organisme',
  'cprmv:method': 'moteur',
  'source_openness': 'code',
  'cprmv:isOutputOf': 'service',
} as const

export type Facet = keyof typeof FACET_NAMES

export function facetLabels(facet: Facet, messages: Messages): { name: string, label: string, allLabel: string } {
  return { name: FACET_NAMES[facet], ...messages.labels.facets[facet] }
}
