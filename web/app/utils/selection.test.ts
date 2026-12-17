import type { UiFilter, UiFilterableCard, UiFilterSelection, UiListCriteria } from '../../shared/types/ui'
import { describe, expect, it } from 'vitest'
import { countOptions, selectCards } from './selection.ts'

function filterableCard(title: string, values: Record<string, string | string[]>): UiFilterableCard {
  return {
    card: { title, description: '', to: `/${title}` },
    values: Object.fromEntries(Object.entries(values).map(([name, value]) => [
      name,
      typeof value === 'string'
        ? [value]
        : value,
    ])),
  }
}

const cards = [
  filterableCard('a', { area: 'culture', engine: 'openfisca' }),
  filterableCard('b', { area: 'solidarity', engine: 'catala' }),
  filterableCard('c', { area: 'solidarity', engine: 'openfisca' }),
]

function criteria(selection: UiFilterSelection, rest: Partial<UiListCriteria> = {}): UiListCriteria {
  return {
    selection,
    search: '',
    sort: '',
    ...rest,
  }
}

function selectedTitles(selection: UiFilterSelection, rest?: Partial<UiListCriteria>, among = cards): string[] {
  return selectCards(among, criteria(selection, rest)).map(card => card.title)
}

describe('selectCards', () => {
  it('keeps every card when no choice is made', () => {
    expect(selectedTitles({ area: '', engine: '' })).toEqual(['a', 'b', 'c'])
  })

  it('keeps the cards that have the chosen value', () => {
    expect(selectedTitles({ area: 'solidarity', engine: '' })).toEqual(['b', 'c'])
  })

  it('keeps the cards that have the chosen value of every filter', () => {
    expect(selectedTitles({ area: 'solidarity', engine: 'openfisca' })).toEqual(['c'])
    expect(selectedTitles({ area: 'culture', engine: 'catala' })).toEqual([])
  })

  it('keeps a card with several values when one of them is chosen, and drops a card with none', () => {
    const withServices = [
      filterableCard('d', {
        service: ['permit', 'notice'],
      }),
      filterableCard('e', {
        service: ['notice'],
      }),
      filterableCard('f', { service: [] }),
    ]
    expect(selectCards(withServices, criteria({ service: 'permit' })).map(card => card.title)).toEqual(['d'])
    expect(selectCards(withServices, criteria({ service: 'notice' })).map(card => card.title)).toEqual(['d', 'e'])
  })

  describe('with a search', () => {
    const searched = [
      {
        ...filterableCard('a', { area: 'culture' }),
        text: 'Pass Culture Ministère de la Culture',
      },
      {
        ...filterableCard('b', { area: 'solidarity' }),
        text: 'Aide à la scolarité Ministère de l\'Agriculture',
      },
      filterableCard('c', { area: 'solidarity' }),
    ]

    it('keeps the cards whose text contains the search, whatever the case, the accents and the spaces around it', () => {
      expect(selectedTitles({}, { search: '  SCOLARITE ' }, searched)).toEqual(['b'])
      expect(selectedTitles({}, { search: 'ministère' }, searched)).toEqual(['a', 'b'])
    })

    it('keeps every card for an empty search, and a card without text for an empty search only', () => {
      expect(selectedTitles({}, { search: ' ' }, searched)).toEqual(['a', 'b', 'c'])
      expect(selectedTitles({}, { search: 'c' }, searched)).toEqual(['a', 'b'])
    })

    it('keeps the cards that match the search and the choices', () => {
      expect(selectedTitles({ area: 'solidarity' }, { search: 'ministère' }, searched)).toEqual(['b'])
    })
  })

  describe('with a sort', () => {
    const ranked = [
      {
        ...filterableCard('a', {}),
        ranks: { recent: 2, alpha: 0 },
      },
      filterableCard('b', {}),
      {
        ...filterableCard('c', {}),
        ranks: { recent: 0, alpha: 1 },
      },
      {
        ...filterableCard('d', {}),
        ranks: { recent: 0 },
      },
      filterableCard('e', {}),
    ]

    it('orders the cards by their rank for the sort, the cards without rank last, and keeps the order of arrival otherwise', () => {
      expect(selectedTitles({}, { sort: 'recent' }, ranked)).toEqual(['c', 'd', 'a', 'b', 'e'])
      expect(selectedTitles({}, { sort: 'alpha' }, ranked)).toEqual(['a', 'c', 'b', 'd', 'e'])
      expect(selectedTitles({}, { sort: 'unknown' }, ranked)).toEqual(['a', 'b', 'c', 'd', 'e'])
    })
  })
})

describe('countOptions', () => {
  const filters: UiFilter[] = [
    {
      name: 'area',
      label: 'Domaine',
      allLabel: 'Tous les domaines',
      options: [
        { value: 'culture', label: 'Culture' },
        { value: 'solidarity', label: 'Solidarité' },
      ],
    },
    {
      name: 'engine',
      label: 'Moteur',
      allLabel: 'Tous les moteurs',
      options: [
        { value: 'catala', label: 'Catala' },
        { value: 'openfisca', label: 'OpenFisca' },
      ],
    },
  ]

  function counts(selection: UiFilterSelection, rest?: Partial<UiListCriteria>, among = cards): Record<string, number[]> {
    return Object.fromEntries(countOptions(filters, among, criteria(selection, rest)).map(filter => [
      filter.name,
      filter.options.map(option => option.count),
    ]))
  }

  it('counts the cards that have each value when no choice is made', () => {
    expect(counts({})).toEqual({
      area: [1, 2],
      engine: [1, 2],
    })
  })

  it('counts with the choices of the other filters, and without the choice of the filter itself', () => {
    expect(counts({ area: 'solidarity', engine: '' })).toEqual({
      area: [1, 2],
      engine: [1, 1],
    })
    expect(counts({ area: 'culture', engine: 'openfisca' })).toEqual({
      area: [1, 1],
      engine: [0, 1],
    })
  })

  it('counts the cards that match the search', () => {
    const searched = cards.map(card => ({ ...card, text: card.card.title }))
    expect(counts({ area: 'culture', engine: '' }, { search: 'C' }, searched)).toEqual({
      area: [0, 1],
      engine: [0, 0],
    })
  })

  it.each<UiFilterSelection>([
    { area: 'solidarity', engine: '' },
    { area: 'solidarity', engine: 'openfisca' },
    { area: 'culture', engine: 'catala' },
  ])('counts for the current choice of a filter the cards that the selection %o keeps', (selection) => {
    expect.hasAssertions()
    const kept = selectCards(cards, criteria(selection)).length
    for (const filter of countOptions(filters, cards, criteria(selection))) {
      const current = filter.options.find(option => option.value === selection[filter.name])
      if (current) {
        expect(current.count).toBe(kept)
      }
    }
  })
})
