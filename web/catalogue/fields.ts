import type { RegistryRecord } from '@datagouv/algos-core'
import type { Locale } from '../i18n/locales'
import type { UiField } from '../shared/types/ui'
import { DEFAULT_LOCALE } from '../i18n/locales'
import { messagesOf } from '../i18n/messages'

type RecordSchema = RegistryRecord['input_schema'] | RegistryRecord['output_schema']

export function toFields(schema: RecordSchema, locale: Locale = DEFAULT_LOCALE): UiField[] {
  return readFields(schema, messagesOf(locale).labels.schemaTypes)
}

type TypeLabels = Record<string, string>

// the generated type leaves the nested schemas unknown, so each level is read as an unknown value
function readFields(schema: unknown, types: TypeLabels): UiField[] {
  if (!isObject(schema) || !isObject(schema.properties)) {
    return []
  }
  const required = Array.isArray(schema.required)
    ? schema.required
    : []
  return Object.entries(schema.properties).map(([name, property]) => toField(name, property, required.includes(name), types))
}

function toField(name: string, property: unknown, required: boolean, types: TypeLabels): UiField {
  const schema = isObject(property)
    ? property
    : {}
  const type = readType(schema.type)
  return {
    name,
    label: readText(schema.title),
    type: type === null
      ? null
      : types[type] ?? null,
    required,
    description: readText(schema.description),
    choices: Array.isArray(schema.enum)
      ? schema.enum.map(String)
      : [],
    fields: type === 'array'
      ? readFields(schema.items, types)
      : readFields(schema, types),
  }
}

// a nullable field lists its type with "null": the field keeps the other type
function readType(type: unknown): string | null {
  const types = Array.isArray(type)
    ? type
    : [type]
  return types.find((value): value is string => typeof value === 'string' && value !== 'null') ?? null
}

function readText(value: unknown): string | null {
  return typeof value === 'string'
    ? value
    : null
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
