import type { RegistryRecord } from '@datagouv/algos-core'
import { describe, expect, it } from 'vitest'
import { exampleRecord } from './fixtures/record.ts'
import { sortOptions, toRanks } from './sorts.ts'

function record(title: string, dates: Partial<Pick<RegistryRecord, 'dct:created' | 'dct:modified'>> = {}): RegistryRecord {
  return {
    ...exampleRecord,
    'dct:identifier': title,
    'dct:title': { fr: title },
    ...dates,
  }
}

function order(records: RegistryRecord[], sort: string): string[] {
  const ranks = toRanks(records)
  return records
    .map((item, index) => ({ title: item['dct:title'].fr ?? '', rank: ranks[index]![sort]! }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ title }) => title)
}

describe('toRanks', () => {
  it('offers the most recent change first, as the default sort, then the alphabetical order', () => {
    expect(sortOptions().map(({ value }) => value)).toEqual(['recent', 'alpha'])
  })

  it('ranks a record changed later before a record changed earlier, the creation standing for a missing change, and a record without date last', () => {
    expect(order([
      record('sans date'),
      record('modifiée en mars', { 'dct:created': '2026-01-01', 'dct:modified': '2026-03-10' }),
      record('créée en juin', { 'dct:created': '2026-06-02' }),
      record('modifiée en février', { 'dct:modified': '2026-02-20' }),
    ], 'recent')).toEqual([
      'créée en juin',
      'modifiée en mars',
      'modifiée en février',
      'sans date',
    ])
  })

  it('ranks the titles in the order of French', () => {
    expect(order([
      record('Zone'),
      record('Éligibilité'),
      record('aide'),
      record('Droit'),
    ], 'alpha')).toEqual(['aide', 'Droit', 'Éligibilité', 'Zone'])
  })

  it('keeps the order of the records that a sort does not tell apart', () => {
    expect(order([
      record('b'),
      record('a'),
    ], 'recent')).toEqual(['b', 'a'])
  })
})
