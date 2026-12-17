import type { RegistryRecord } from '@datagouv/algos-core'
import type { Locale } from '../i18n/locales'
import type { Messages } from '../i18n/messages'
import type { UiBadge, UiBreadcrumbProps, UiCard, UiDefinition, UiDefinitionValue, UiField, UiFilter, UiFilterableCard, UiLabel, UiSortOption } from '../shared/types/ui'
import { DEFAULT_LOCALE, localizedText, localizePath } from '../i18n/locales'
import { formatDate, formatShortDate, messagesOf } from '../i18n/messages'
import { recordPath, routes } from '../routes'
import { facetLabel, toFacetValues, toFilters } from './facets'
import { toFields } from './fields'
import { FACET_NAMES, SOURCE_OPENNESS_TONES, THEMATIC_AREA_ICONS } from './labels'
import { lastChange, sortOptions, toRanks } from './sorts'

export interface CataloguePage {
  title: string
  lead: string
  filters: UiFilter[]
  sorts: UiSortOption[]
  cards: UiFilterableCard[]
}

export interface ExternalLink {
  label: string
  href: string | null
}

// a service of the record, with the other rule sets of the same service in the catalogue
export interface RecordService {
  title: string
  // the catalogue filtered on the service
  to: string
  intro: string
  ruleSets: { label: string, to: string }[]
}

export interface RecordDetail {
  title: string
  breadcrumb: UiBreadcrumbProps
  details: string[]
  badges: UiBadge[]
  description: string
  inputs: UiField[]
  sampleInput: string | null
  outputs: UiField[]
  legalResources: ExternalLink[]
  services: RecordService[]
  summary: UiDefinition[]
}

const WEB_PROTOCOLS = new Set(['http:', 'https:'])

// the address of a repository, without the .git suffix or the final slash that may follow it
const GITHUB_REPOSITORY = /^https:\/\/github\.com\/[^/]+\/[^/]+?(?=(?:\.git)?\/?$)/

// the title and the description of a record are in the language of the page when the record has it, else in another one it has
export function toRecordCard(record: RegistryRecord, locale: Locale = DEFAULT_LOCALE): UiCard {
  const messages = messagesOf(locale)
  return {
    title: localizedText(record['dct:title'], locale),
    description: localizedText(record['dct:description'], locale),
    to: localizePath(recordPath(record['dct:identifier']), locale),
    detail: record['cv:hasCompetentAuthority']['skos:prefLabel'],
    tags: [
      {
        label: facetLabel(record, 'cv:thematicArea', locale),
        icon: THEMATIC_AREA_ICONS[record['cv:thematicArea']],
      },
    ],
    features: toFeatures(record, messages),
    badges: toBadges(record, messages),
    ...toNote(record, locale),
  }
}

export function toCataloguePage(records: RegistryRecord[], locale: Locale = DEFAULT_LOCALE): CataloguePage {
  const ranks = toRanks(records)
  const { catalogue } = messagesOf(locale)
  return {
    title: catalogue.title,
    lead: catalogue.lead,
    filters: toFilters(records, locale),
    sorts: sortOptions(locale),
    cards: records.map((record, index) => ({
      card: toRecordCard(record, locale),
      values: toFacetValues(record),
      text: toSearchedText(record, locale),
      ranks: ranks[index],
    })),
  }
}

function toSearchedText(record: RegistryRecord, locale: Locale): string {
  return [
    localizedText(record['dct:title'], locale),
    localizedText(record['dct:description'], locale),
    record['cv:hasCompetentAuthority']['skos:prefLabel'],
    facetLabel(record, 'cv:thematicArea', locale),
    facetLabel(record, 'cprmv:isOutputOf', locale),
    ...(record['dct:subject'] ?? []),
  ].filter(part => part !== '').join(' ')
}

// the other records of the catalogue tell which rule sets share a service with this one
export function toRecordDetail(record: RegistryRecord, locale: Locale = DEFAULT_LOCALE, catalogue: RegistryRecord[] = []): RecordDetail {
  const title = localizedText(record['dct:title'], locale)
  const messages = messagesOf(locale)
  return {
    title,
    breadcrumb: catalogueBreadcrumb(title, locale),
    details: [
      record['cv:hasCompetentAuthority']['skos:prefLabel'],
      facetLabel(record, 'cv:thematicArea', locale),
    ],
    badges: toBadges(record, messages),
    description: localizedText(record['dct:description'], locale),
    inputs: toFields(record.input_schema, locale),
    sampleInput: toSampleInput(record),
    outputs: toFields(record.output_schema, locale),
    legalResources: (record['cprmv:isBasedOn'] ?? []).map(resource => externalLink(resource['schema:url'], resource['eli:title'])),
    services: toServices(record, catalogue, locale),
    summary: toSummary(record, locale),
  }
}

function toServices(record: RegistryRecord, catalogue: RegistryRecord[], locale: Locale): RecordService[] {
  const { record: texts } = messagesOf(locale)
  return (record['cprmv:isOutputOf'] ?? []).map((service) => {
    const ruleSets = catalogue
      .filter(other => other['dct:identifier'] !== record['dct:identifier'] && (other['cprmv:isOutputOf'] ?? []).some(({ '@id': id }) => id === service['@id']))
      .map(other => ({
        label: localizedText(other['dct:title'], locale),
        to: localizePath(recordPath(other['dct:identifier']), locale),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, messagesOf(locale).intl))
    return {
      title: localizedText(service['dct:title'], locale),
      to: `${localizePath(routes.catalogue, locale)}?${new URLSearchParams({ [FACET_NAMES['cprmv:isOutputOf']]: service['@id'] })}`,
      intro: texts.serviceRuleSets(ruleSets.length),
      ruleSets,
    }
  })
}

function toSampleInput(record: RegistryRecord): string | null {
  const sample = record.sample_input ?? null
  return sample === null
    ? null
    : JSON.stringify(sample, null, 2)
}

function toBadges(record: RegistryRecord, { record: texts, labels }: Messages): UiBadge[] {
  return [
    {
      qualifier: texts.badges.openness,
      label: labels.sourceOpennessBadges[record.source_openness],
      tone: SOURCE_OPENNESS_TONES[record.source_openness],
    },
    {
      qualifier: texts.badges.method,
      label: labels.methodBadges[record['cprmv:method']],
      tone: 'neutral',
    },
  ]
}

function toFeatures(record: RegistryRecord, { record: { features: texts } }: Messages): UiLabel[] {
  const features: UiLabel[] = []
  if ((record.input_schema ?? record.output_schema ?? null) !== null) {
    features.push({ label: texts.fields, icon: 'exchange' })
  }
  if (record['dct:source'] !== null) {
    features.push({ label: texts.source, icon: 'code' })
  }
  if ((record['cprmv:isBasedOn'] ?? []).length > 0) {
    features.push({ label: texts.legalBasis, icon: 'scales' })
  }
  return features
}

function toNote(record: RegistryRecord, locale: Locale): Pick<UiCard, 'note'> {
  const date = lastChange(record)
  const parts = [
    /^\d/.test(record['schema:version'])
      ? `v${record['schema:version']}`
      : null,
    date === null
      ? null
      : messagesOf(locale).record.updated(formatShortDate(date, locale)),
  ].filter(part => part !== null)
  return parts.length === 0
    ? {}
    : {
        note: parts.join(' · '),
      }
}

function toSummary(record: RegistryRecord, locale: Locale): UiDefinition[] {
  const authority = record['cv:hasCompetentAuthority']
  const { terms } = messagesOf(locale).record
  return [
    {
      term: terms.authority,
      values: [
        linkValue(authority['@id'], authority['skos:prefLabel']),
      ],
    },
    {
      term: terms.identifier,
      values: [
        { label: record['dct:identifier'], code: true },
      ],
    },
    {
      term: terms.version,
      values: textValues(record['schema:version']),
    },
    {
      term: terms.validity,
      values: textValues(describeValidity(record['cprmv:validFrom'], record['cprmv:validUntil'], locale)),
    },
    {
      term: terms.source,
      values: sourceValues(record['dct:source'], record.source_commit),
    },
    {
      term: terms.subjects,
      values: (record['dct:subject'] ?? []).flatMap(textValues),
    },
    {
      term: terms.lastChange,
      values: textValues(formatOptionalDate(lastChange(record), locale)),
    },
  ].filter(definition => definition.values.length > 0)
}

function textValues(label: string | null): UiDefinitionValue[] {
  return label === null
    ? []
    : [
        { label },
      ]
}

function sourceValues(repository: string | null, commit: string | null): UiDefinitionValue[] {
  if (repository === null) {
    return []
  }
  const address = linkValue(repository, repository.replace(/^https?:\/\//, ''))
  return commit === null
    ? [address]
    : [
        address,
        commitValue(repository, commit),
      ]
}

// GitHub serves the tree of a repository at a commit under /tree/<hash>; any other address keeps the commit as text
function commitValue(repository: string, commit: string): UiDefinitionValue {
  const value = {
    label: commit.slice(0, 7),
    code: true,
  }
  const [address] = repository.match(GITHUB_REPOSITORY) ?? []
  return address === undefined
    ? value
    : { ...value, href: `${address}/tree/${encodeURIComponent(commit)}` }
}

export function catalogueBreadcrumb(current: string, locale: Locale = DEFAULT_LOCALE): UiBreadcrumbProps {
  return {
    links: [
      {
        label: messagesOf(locale).catalogue.title,
        to: localizePath(routes.catalogue, locale),
      },
    ],
    current,
  }
}

// the schema accepts any URI scheme, javascript: included, so only web addresses become links
function externalLink(url: string, label = url): ExternalLink {
  const href = WEB_PROTOCOLS.has(URL.parse(url)?.protocol ?? '')
    ? url
    : null
  return { label, href }
}

function linkValue(url: string, label: string): UiDefinitionValue {
  const { href } = externalLink(url)
  return href === null
    ? { label }
    : { label, href }
}

function describeValidity(from: string | null, to: string | null, locale: Locale): string | null {
  const { validity } = messagesOf(locale).record
  if (from && to) {
    return validity.between(formatDate(from, locale), formatDate(to, locale))
  }
  if (from) {
    return validity.from(formatDate(from, locale))
  }
  if (to) {
    return validity.until(formatDate(to, locale))
  }
  return null
}

function formatOptionalDate(date: string | null, locale: Locale): string | null {
  return date === null
    ? null
    : formatDate(date, locale)
}
