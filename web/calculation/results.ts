import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/messages'
import type { JsonSchemaObject } from './service'
import { DEFAULT_LOCALE } from '../i18n/locales'
import { messagesOf } from '../i18n/messages'

export interface CalculationResult {
  label: string
  value: string
}

export function presentResults(outputSchema: JsonSchemaObject | undefined, output: Record<string, unknown>, locale: Locale = DEFAULT_LOCALE): CalculationResult[] {
  const messages = messagesOf(locale)
  return Object.entries(outputSchema?.properties ?? {})
    .filter(([name, schema]) => schema.title && output[name] !== undefined)
    .map(([name, schema]) => ({
      label: schema.title!,
      value: format(output[name], messages),
    }))
}

function format(value: unknown, messages: Messages): string {
  if (typeof value === 'boolean') {
    return value
      ? messages.calculation.yes
      : messages.calculation.no
  }
  if (typeof value === 'number') {
    return value.toLocaleString(messages.intl)
  }
  return String(value)
}
