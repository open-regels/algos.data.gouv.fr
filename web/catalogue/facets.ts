import type { RegistryRecord } from '@datagouv/algos-core'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/messages'
import type { UiFilter, UiFilterOption } from '../shared/types/ui'
import type { Facet } from './labels'
import { DEFAULT_LOCALE, localizedText } from '../i18n/locales'
import { messagesOf } from '../i18n/messages'
import { FACET_NAMES, facetLabels } from './labels'

// the options of a record for each filter: one for most of them, none or several for its services
const FACET_READERS: Record<Facet, (record: RegistryRecord, messages: Messages, locale: Locale) => UiFilterOption[]> = {
  'cv:thematicArea': (record, { labels }) => [
    { value: record['cv:thematicArea'], label: labels.thematicAreas[record['cv:thematicArea']] },
  ],
  'cv:hasCompetentAuthority': record => [
    { value: record['cv:hasCompetentAuthority']['skos:prefLabel'], label: record['cv:hasCompetentAuthority']['skos:prefLabel'] },
  ],
  'cprmv:method': (record, { labels }) => [
    { value: record['cprmv:method'], label: labels.methods[record['cprmv:method']] },
  ],
  'source_openness': (record, { labels }) => [
    { value: record.source_openness, label: labels.sourceOpenness[record.source_openness] },
  ],
  'cprmv:isOutputOf': (record, _messages, locale) => (record['cprmv:isOutputOf'] ?? []).map(service => ({
    value: service['@id'],
    label: localizedText(service['dct:title'], locale),
  })),
}

// the services and the authority come last: they have the most options
const FACETS: Facet[] = [
  'cv:thematicArea',
  'cprmv:method',
  'source_openness',
  'cprmv:isOutputOf',
  'cv:hasCompetentAuthority',
]

export function facetLabel(record: RegistryRecord, facet: Facet, locale: Locale = DEFAULT_LOCALE): string {
  return FACET_READERS[facet](record, messagesOf(locale), locale).map(option => option.label).join(', ')
}

// the values do not depend on the language: an address of the catalogue selects the same cards in every language
export function toFacetValues(record: RegistryRecord): Record<string, string[]> {
  const messages = messagesOf(DEFAULT_LOCALE)
  return Object.fromEntries(FACETS.map(facet => [
    FACET_NAMES[facet],
    FACET_READERS[facet](record, messages, DEFAULT_LOCALE).map(option => option.value),
  ]))
}

export function toFilters(records: RegistryRecord[], locale: Locale = DEFAULT_LOCALE): UiFilter[] {
  const messages = messagesOf(locale)
  return FACETS
    .map(facet => ({
      ...facetLabels(facet, messages),
      options: toOptions(records, facet, messages, locale),
    }))
    .filter(filter => filter.options.length > 1)
}

function toOptions(records: RegistryRecord[], facet: Facet, messages: Messages, locale: Locale): UiFilterOption[] {
  const options = new Map(records.flatMap(record => FACET_READERS[facet](record, messages, locale)).map(option => [option.value, option]))
  return [
    ...options.values(),
  ].sort((a, b) => a.label.localeCompare(b.label, messages.intl))
}
