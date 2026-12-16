import type { SchemaProperty } from '@datagouv/algos-core'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/messages'
import { SCHEMA_PROPERTIES } from '@datagouv/algos-core'
import { DEFAULT_LOCALE } from '../i18n/locales'
import { messagesOf } from '../i18n/messages'

export interface GatheredProperty {
  property: string
  description: string | null
  format: string
  formatValues?: string[]
}

function enumLabels(property: string, { labels }: Messages): Record<string, string> {
  const byProperty: Record<string, Record<string, string>> = {
    'cv:thematicArea': labels.thematicAreas,
    'cprmv:method': labels.methods,
    'source_openness': labels.sourceOpenness,
  }
  return byProperty[property] ?? {}
}

// the description comes from the schema of contract, in French whatever the language of the page
export function toGatheredProperty({ property, description, format }: SchemaProperty, locale: Locale = DEFAULT_LOCALE): GatheredProperty {
  const messages = messagesOf(locale)
  if (format.kind === 'enum') {
    const labels = enumLabels(property, messages)
    return {
      property,
      description,
      format: messages.labels.formats.enum,
      formatValues: format.values.map(value => labels[value] ?? value),
    }
  }
  return { property, description, format: messages.labels.formats[format.kind] }
}

export function gatheredProperties(locale: Locale = DEFAULT_LOCALE): { required: GatheredProperty[], optional: GatheredProperty[] } {
  return {
    required: SCHEMA_PROPERTIES
      .filter(schemaProperty => schemaProperty.required)
      .map(schemaProperty => toGatheredProperty(schemaProperty, locale)),
    optional: SCHEMA_PROPERTIES
      .filter(schemaProperty => !schemaProperty.required)
      .map(schemaProperty => toGatheredProperty(schemaProperty, locale)),
  }
}

export const requiredGatheredProperties: GatheredProperty[] = gatheredProperties().required

export const optionalGatheredProperties: GatheredProperty[] = gatheredProperties().optional
