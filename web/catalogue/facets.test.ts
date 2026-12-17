import type { RegistryRecord } from '@datagouv/algos-core'
import { describe, expect, it } from 'vitest'
import { toFacetValues, toFilters } from './facets.ts'
import { exampleRecord as prestagri } from './fixtures/record.ts'

const passCulture: RegistryRecord = {
  ...prestagri,
  'dct:identifier': 'openfisca-france-pass-culture',
  'cv:hasCompetentAuthority': { '@id': 'https://github.com/openfisca/openfisca-france#organisation', 'skos:prefLabel': 'Ministère de la Culture' },
  'cv:thematicArea': 'culture',
  'cprmv:method': 'openfisca',
}

describe('toFilters', () => {
  it('offers each value of the records once, sorted by label', () => {
    const taxRule: RegistryRecord = { ...prestagri, 'dct:identifier': 'impot', 'cv:thematicArea': 'taxation' }
    const filters = toFilters([
      prestagri,
      taxRule,
      { ...prestagri, 'dct:identifier': 'prestagri-quotient-familial' },
    ])
    expect(filters.find(filter => filter.name === 'domaine')).toEqual({
      name: 'domaine',
      label: 'Domaine',
      allLabel: 'Tous les domaines',
      options: [
        { value: 'taxation', label: 'Fiscalité' },
        { value: 'solidarity', label: 'Solidarité' },
      ],
    })
  })

  it('groups the records of an authority by its name', () => {
    const sameAuthority: RegistryRecord = {
      ...prestagri,
      'dct:identifier': 'autre-depot',
      'cv:hasCompetentAuthority': { '@id': 'https://example.org/autre-depot#organisation', 'skos:prefLabel': 'Ministère de l\'Agriculture' },
    }
    const filters = toFilters([prestagri, sameAuthority, passCulture])
    expect(filters.find(filter => filter.name === 'organisme')?.options).toEqual([
      { value: 'Ministère de l\'Agriculture', label: 'Ministère de l\'Agriculture' },
      { value: 'Ministère de la Culture', label: 'Ministère de la Culture' },
    ])
  })

  it('gives no filter for a facet with a single value in the records, and the authority last', () => {
    expect(toFilters([prestagri, passCulture]).map(filter => filter.name)).toEqual(['domaine', 'moteur', 'organisme'])
  })

  it('offers each service once, named in the language of the page, and none for a record without a service', () => {
    const service = {
      '@id': 'https://example.org/services/permis',
      'dct:title': { fr: 'Permis', nl: 'Vergunning' },
    }
    const other = {
      '@id': 'https://example.org/services/melding',
      'dct:title': { nl: 'Melding' },
    }
    const filters = toFilters([
      {
        ...prestagri,
        'cprmv:isOutputOf': [service],
      },
      {
        ...passCulture,
        'cprmv:isOutputOf': [service, other],
      },
      { ...prestagri, 'dct:identifier': 'sans-service' },
    ], 'nl')
    expect(filters.find(filter => filter.name === 'service')).toEqual({
      name: 'service',
      label: 'Dienst',
      allLabel: 'Alle diensten',
      options: [
        { value: 'https://example.org/services/melding', label: 'Melding' },
        { value: 'https://example.org/services/permis', label: 'Vergunning' },
      ],
    })
  })
})

describe('toFacetValues', () => {
  it('gives a record every service it belongs to, and no value when it has none', () => {
    const services: NonNullable<RegistryRecord['cprmv:isOutputOf']> = [
      {
        '@id': 'https://example.org/services/permis',
        'dct:title': { fr: 'Permis' },
      },
      {
        '@id': 'https://example.org/services/melding',
        'dct:title': { nl: 'Melding' },
      },
    ]
    expect(toFacetValues({ ...prestagri, 'cprmv:isOutputOf': services }).service).toEqual(['https://example.org/services/permis', 'https://example.org/services/melding'])
    expect(toFacetValues(prestagri).service).toEqual([])
  })
})
