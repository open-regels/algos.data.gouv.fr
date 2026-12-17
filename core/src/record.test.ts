import { assert, describe, expect, it } from 'vitest'
import exampleRecord from '../fixtures/record.json' with { type: 'json' }
import { readRecord } from './record.ts'

describe('readRecord', () => {
  it('reads the record of a valid file', () => {
    const result = readRecord(exampleRecord)
    assert(result.valid)
    expect(result.record['dct:identifier']).toBe('prestagri-aide-scolarite')
    expect(result.record['cprmv:validFrom']).toBeNull()
  })

  it('reports an optional field missing from a record', () => {
    const { 'cprmv:validFrom': validFrom, ...incomplete } = exampleRecord
    expect(readRecord(incomplete)).toEqual(gaps('cprmv:validFrom'))
  })

  it('reports a field outside the schema', () => {
    expect(readRecord({ ...exampleRecord, extra: 1 })).toEqual(gaps('extra'))
  })

  it('reports a value outside the format of its field', () => {
    expect(readRecord({ ...exampleRecord, '@id': 'not a uri' })).toEqual(gaps('@id'))
  })

  it('reports the top-level field of a gap inside a nested object', () => {
    expect(readRecord({
      ...exampleRecord,
      'dct:title': { de: 'Schulbeihilfe' },
    })).toEqual(gaps('dct:title'))
  })

  it('accepts a title in any one of the languages of the contract, and refuses a title in none', () => {
    expect(readRecord({
      ...exampleRecord,
      'dct:title': { nl: 'Schooltoelage' },
    }).valid).toBe(true)
    expect(readRecord({ ...exampleRecord, 'dct:title': {} })).toEqual(gaps('dct:title'))
  })

  it('accepts the services a rule set belongs to, each with an address and a name', () => {
    const service = {
      '@id': 'https://example.org/services/permis',
      'dct:title': { nl: 'Vergunning' },
    }
    expect(readRecord({
      ...exampleRecord,
      'cprmv:isOutputOf': [service],
    }).valid).toBe(true)
    expect(readRecord({
      ...exampleRecord,
      'cprmv:isOutputOf': [
        { '@id': service['@id'] },
      ],
    })).toEqual(gaps('cprmv:isOutputOf'))
    expect(readRecord({ ...exampleRecord, 'cprmv:isOutputOf': [] })).toEqual(gaps('cprmv:isOutputOf'))
  })

  it('reports a legal resource that has no address', () => {
    const incomplete = {
      ...exampleRecord,
      'cprmv:isBasedOn': [
        { 'eli:title': 'Code électoral, article L.2' },
      ],
    }
    expect(readRecord(incomplete)).toEqual(gaps('cprmv:isBasedOn'))
  })

  it('reports a file that contains a list of records', () => {
    expect(readRecord([exampleRecord])).toEqual(gaps(null))
  })
})

function gaps(...fields: (string | null)[]) {
  return {
    valid: false,
    gaps: fields.map(field => expect.objectContaining({ field })),
  }
}
