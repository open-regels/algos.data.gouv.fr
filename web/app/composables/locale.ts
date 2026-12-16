import type { Locale, LocalizedText } from '../../i18n/locales'
import type { Messages } from '../../i18n/messages'
import { localeOfPath, LOCALES, localizedText, localizePath, switchLocalePath } from '../../i18n/locales'
import { messagesOf } from '../../i18n/messages'

export interface LanguageLink {
  locale: Locale
  // the name of the language, in that language
  label: string
  // the address of the current page in that language, with its query and its fragment
  to: string
  current: boolean
}

// the language of the page, read from its address, so that the error page has one too
export function useLocale(): ComputedRef<Locale> {
  const route = useRoute()
  return computed(() => localeOfPath(route.path))
}

export function useMessages(): ComputedRef<Messages> {
  const locale = useLocale()
  return computed(() => messagesOf(locale.value))
}

// the address of a page of the site in the language of the current page
export function useLocalePath(): (path: string) => string {
  const locale = useLocale()
  return path => localizePath(path, locale.value)
}

// a text of app.config.ts, in the language of the page
export function useLocalizedText(): (text: LocalizedText) => string {
  const locale = useLocale()
  return text => localizedText(text, locale.value)
}

export function useLanguageLinks(): ComputedRef<LanguageLink[]> {
  const route = useRoute()
  const locale = useLocale()
  return computed(() => LOCALES.map(target => ({
    locale: target,
    label: messagesOf(target).name,
    // the full address is the path, then the query and the fragment
    to: `${switchLocalePath(route.path, target)}${route.fullPath.slice(route.path.length)}`,
    current: target === locale.value,
  })))
}
