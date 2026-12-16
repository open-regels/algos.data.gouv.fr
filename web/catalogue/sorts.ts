import type { RegistryRecord } from '@datagouv/algos-core'
import type { Locale } from '../i18n/locales'
import type { UiSortOption } from '../shared/types/ui'
import { DEFAULT_LOCALE } from '../i18n/locales'
import { messagesOf } from '../i18n/messages'

type SortValue = 'recent' | 'alpha'

interface Sort {
  value: SortValue
  compare: (a: RegistryRecord, b: RegistryRecord) => number
}

// the first sort is the default one
const SORTS: Sort[] = [
  {
    value: 'recent',
    // an empty text, for a record without date, comes before every date
    compare: (a, b) => compareTexts(lastChange(b) ?? '', lastChange(a) ?? ''),
  },
  {
    value: 'alpha',
    // the titles of the records are in French, whatever the language of the page
    compare: (a, b) => a['dct:title'].fr.localeCompare(b['dct:title'].fr, 'fr'),
  },
]

export function sortOptions(locale: Locale = DEFAULT_LOCALE): UiSortOption[] {
  const { sorts } = messagesOf(locale)
  return SORTS.map(({ value }) => ({ value, label: sorts[value] }))
}

// for each record, its position in the order of each sort
export function toRanks(records: RegistryRecord[]): Record<string, number>[] {
  const orders = SORTS.map(({ value, compare }) => ({
    value,
    order: [...records].sort(compare),
  }))
  return records.map(record => Object.fromEntries(orders.map(({ value, order }) => [
    value,
    order.indexOf(record),
  ])))
}

export function lastChange(record: RegistryRecord): string | null {
  return record['dct:modified'] ?? record['dct:created']
}

function compareTexts(a: string, b: string): number {
  if (a === b) {
    return 0
  }
  return a < b
    ? -1
    : 1
}
