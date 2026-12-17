import { describe, expect, it } from 'vitest'
import { DEFAULT_LOCALE, localeOfPath, LOCALES, localizedText, localizePath, orderLocales, switchLocalePath, toLocale } from './locales.ts'

describe('localizePath', () => {
  it('keeps the address of a page in the default language, and prefixes it in any other', () => {
    expect(DEFAULT_LOCALE).toBe('fr')
    expect(localizePath('/regles/pass-culture', 'fr')).toBe('/regles/pass-culture')
    expect(localizePath('/regles/pass-culture', 'nl')).toBe('/nl/regles/pass-culture')
  })

  it('gives the home page of a language without a final slash', () => {
    expect(localizePath('/', 'fr')).toBe('/')
    expect(localizePath('/', 'nl')).toBe('/nl')
  })

  it('prefixes French instead on a site whose default language is Dutch', () => {
    expect(localizePath('/regles/dso-267', 'nl', 'nl')).toBe('/regles/dso-267')
    expect(localizePath('/', 'fr', 'nl')).toBe('/fr')
  })
})

describe('orderLocales', () => {
  it('puts the default language of a site first, then the other languages', () => {
    expect(LOCALES).toEqual(['fr', 'nl'])
    expect(orderLocales('nl')).toEqual(['nl', 'fr'])
  })
})

describe('localeOfPath', () => {
  it.each([
    ['/', 'fr'],
    ['/regles/pass-culture', 'fr'],
    ['/nl', 'nl'],
    ['/nl/', 'nl'],
    ['/nl/regles/pass-culture', 'nl'],
    // the default language has no prefix: an address that starts with it is a page of its own
    ['/fr/regles', 'fr'],
    ['/nlx/regles', 'fr'],
  ])('reads the language of %s as %s', (path, locale) => {
    expect(localeOfPath(path)).toBe(locale)
  })
})

describe('switchLocalePath', () => {
  it('gives the address of the same page in each language', () => {
    for (const path of ['/', '/regles/pass-culture']) {
      for (const from of LOCALES) {
        for (const to of LOCALES) {
          expect(switchLocalePath(localizePath(path, from), to)).toBe(localizePath(path, to))
        }
      }
    }
  })
})

describe('localizedText', () => {
  it('gives a text in the language asked for, else in the default language, else in the first language it has', () => {
    expect(localizedText('Registre', 'nl')).toBe('Registre')
    expect(localizedText({ fr: 'Registre', nl: 'Register' }, 'nl')).toBe('Register')
    expect(localizedText({ fr: 'Registre' }, 'nl')).toBe('Registre')
    expect(localizedText({ nl: 'Register' }, 'fr')).toBe('Register')
  })
})

describe('toLocale', () => {
  it('accepts a language of the site and gives the default language for any other value', () => {
    expect(toLocale('nl')).toBe('nl')
    expect(toLocale('de')).toBe('fr')
    expect(toLocale(['nl'])).toBe('fr')
    expect(toLocale(undefined)).toBe('fr')
  })
})
