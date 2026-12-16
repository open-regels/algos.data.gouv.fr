import { describe, expect, it } from 'vitest'
import { LOCALES } from './locales.ts'
import { formatDate, formatShortDate, messagesOf } from './messages.ts'

// every text of a language, by its path in the messages; a function is called with sample values
function texts(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') {
    return [
      [path, value],
    ]
  }
  if (typeof value === 'function') {
    return [
      [
        path,
        String(value('x', 'y')),
      ],
    ]
  }
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => texts(child, `${path}.${key}`))
}

describe('messagesOf', () => {
  it.each(LOCALES)('gives a text for every message in %s', (locale) => {
    const empty = texts(messagesOf(locale)).filter(([, text]) => text.trim() === '')
    expect(empty).toEqual([])
  })

  it('names each language in that language', () => {
    expect(LOCALES.map(locale => messagesOf(locale).name)).toEqual(['Français', 'Nederlands'])
  })
})

describe('formatDate', () => {
  it('writes a date in full in each language, with the French « 1er » for the first day of a month', () => {
    expect(formatDate('2026-03-01', 'fr')).toBe('1er mars 2026')
    expect(formatDate('2026-03-12', 'fr')).toBe('12 mars 2026')
    expect(formatDate('2026-03-01', 'nl')).toBe('1 maart 2026')
  })

  it('writes a short date in each language', () => {
    expect(formatShortDate('2026-03-12', 'fr')).toBe('12 mars 2026')
    expect(formatShortDate('2026-03-12', 'nl')).toBe('12 mrt 2026')
  })
})
