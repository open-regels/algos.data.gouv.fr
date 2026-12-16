import type { Messages } from './fr'
import type { Locale } from './locales'
import { fr } from './fr'
import { nl } from './nl'

export type { Messages } from './fr'

const MESSAGES: Record<Locale, Messages> = { fr, nl }

export function messagesOf(locale: Locale): Messages {
  return MESSAGES[locale]
}

// a date of a record (YYYY-MM-DD), written in full in a language
export function formatDate(date: string, locale: Locale): string {
  const messages = messagesOf(locale)
  const format = new Intl.DateTimeFormat(messages.intl, { dateStyle: 'long', timeZone: 'UTC' })
  return messages.longDate(format.format(new Date(date)))
}

export function formatShortDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(messagesOf(locale).intl, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))
}
