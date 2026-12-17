import type { UiCard, UiCountedFilter, UiFilter, UiFilterableCard, UiListCriteria } from '../../shared/types/ui'

export function selectCards(cards: UiFilterableCard[], criteria: UiListCriteria): UiCard[] {
  return sortCards(keepSelected(cards, criteria), criteria.sort).map(({ card }) => card)
}

export function countOptions(filters: UiFilter[], cards: UiFilterableCard[], criteria: UiListCriteria): UiCountedFilter[] {
  return filters.map((filter) => {
    const others = keepSelected(cards, {
      ...criteria,
      selection: { ...criteria.selection, [filter.name]: '' },
    })
    return {
      ...filter,
      options: filter.options.map(option => ({
        ...option,
        count: others.filter(({ values }) => values[filter.name]?.includes(option.value)).length,
      })),
    }
  })
}

function keepSelected(cards: UiFilterableCard[], { selection, search }: UiListCriteria): UiFilterableCard[] {
  const searched = fold(search.trim())
  return cards.filter(({ values, text }) =>
    Object.entries(selection).every(([name, choice]) => choice === '' || values[name]?.includes(choice))
    && (searched === '' || (text !== undefined && fold(text).includes(searched))),
  )
}

function sortCards(cards: UiFilterableCard[], sort: string): UiFilterableCard[] {
  const rank = (card: UiFilterableCard) => card.ranks?.[sort] ?? Number.POSITIVE_INFINITY
  return [...cards].sort((a, b) => {
    if (rank(a) === rank(b)) {
      return 0
    }
    return rank(a) < rank(b)
      ? -1
      : 1
  })
}

function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
