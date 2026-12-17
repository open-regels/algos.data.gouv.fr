// the languages a site can have; French comes first, as the default of a site that names none
export const SUPPORTED_LOCALES = ['fr', 'nl'] as const

export type Locale = typeof SUPPORTED_LOCALES[number]

// the default language of the site being built, served without a prefix in the address: a site names it in its nuxt.config.ts
// (siteLocale.default), and the build replaces this name by it in the code of the site; tests and tools see no value
declare const __SITE_DEFAULT_LOCALE__: string | undefined

export const DEFAULT_LOCALE: Locale = toSupportedLocale(typeof __SITE_DEFAULT_LOCALE__ === 'string'
  ? __SITE_DEFAULT_LOCALE__
  : undefined)

// the languages of the site, its default one first
export const LOCALES: readonly Locale[] = orderLocales(DEFAULT_LOCALE)

export function orderLocales(defaultLocale: Locale): Locale[] {
  return [
    defaultLocale,
    ...SUPPORTED_LOCALES.filter(locale => locale !== defaultLocale),
  ]
}

function toSupportedLocale(value: string | undefined): Locale {
  return SUPPORTED_LOCALES.includes(value as Locale)
    ? value as Locale
    : SUPPORTED_LOCALES[0]
}

// a text given in some of the languages of the site, such as a site name or a navigation link set in app.config.ts
export type LocalizedText = string | Partial<Record<Locale, string>>

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale)
}

// the language of an address: its first segment when it names a language other than the default one
export function localeOfPath(path: string): Locale {
  const [segment] = path.split('/').filter(Boolean)
  return isLocale(segment) && segment !== DEFAULT_LOCALE
    ? segment
    : DEFAULT_LOCALE
}

// the address of a page of the site in a language: the default one keeps the address, any other prefixes it
export function localizePath(path: string, locale: Locale, defaultLocale: Locale = DEFAULT_LOCALE): string {
  if (locale === defaultLocale) {
    return path
  }
  return path === '/'
    ? `/${locale}`
    : `/${locale}${path}`
}

// the address of the same page in another language
export function switchLocalePath(path: string, locale: Locale): string {
  const current = localeOfPath(path)
  const unprefixed = current === DEFAULT_LOCALE
    ? path
    : path.slice(current.length + 1) || '/'
  return localizePath(unprefixed, locale)
}

// a text in the language asked for, else in the default language, else in the first language it has
export function localizedText(text: LocalizedText, locale: Locale): string {
  if (typeof text === 'string') {
    return text
  }
  return text[locale] ?? text[DEFAULT_LOCALE] ?? Object.values(text).find(value => value !== undefined) ?? ''
}

// the language a value names, such as the locale parameter of a request; any other value gives the default language
export function toLocale(value: unknown): Locale {
  return isLocale(value)
    ? value
    : DEFAULT_LOCALE
}
