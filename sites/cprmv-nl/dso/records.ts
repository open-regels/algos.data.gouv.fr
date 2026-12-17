// the records of the cprmv-nl site: the DSO rule sets of some organisations, grouped by the activity they serve, read through the
// CPRMV API where it can. Used by scripts/fetch-dso.ts, which writes them to data/, and by the live mode of the development server.
//
// What comes from where, for each organisation (by OIN):
// 1. its DSO rule sets valid on a date: the DSO API "Uitvoeren gegevens toepasbare regels", page by page (CPRMV cannot list them
//    yet: open-regels/cprmv#80);
// 2. each activity they serve, with its name: the DSO API "RTR gegevens" (CPRMV does not give the name of an activity);
// 3. the organisation, with its TOOI URI and name: the CPRMV API, `/rules/ROO.oin=<oin>` (the ROO method);
// 4. optionally, each rule set: the CPRMV API, `/rules/DSO_<id>_<date>_0` (the dso method), to check the competent authority
//    CPRMV gives it against ROO.
// An activity is a service: its rule sets (conclusion, measures, submission requirements) are the rule sets of the service.

// a GET that sends the DSO API key and gives the parsed answer, or { error } for an HTTP error
export type Get = (url: string, accept: string) => Promise<unknown>

export const UTRECHT = '00000001002220647000'

const DSO = 'https://service.omgevingswet.overheid.nl/publiek/toepasbare-regels/api'
export const RULE_SETS = `${DSO}/toepasbareregelsuitvoerengegevens/v1/toepasbareRegels`
export const ACTIVITIES = `${DSO}/rtrgegevens/v2/activiteiten`
export const CPRMV = 'https://acc.cprmv.open-regels.nl'
const C = 'https://standaarden.open-regels.nl/standards/cprmv/0.4.4#'
const CPSV = 'http://purl.org/vocab/cpsv#'

// the functioneleStructuurRef of a rule set: the kind of rule set, then the activity it serves
const REFERENCE = /\/id\/concept\/(?<kind>[A-Z]+?)(?<activity>nl\.imow-[a-z0-9]+\.activiteit\..+)$/i

interface DsoRuleSet {
  identifier: number
  oin: string
  functioneleStructuurRef?: string
  begindatum?: string
  einddatum?: string
  laatsteWijzigingDatum?: string
  sttrVersie?: number
}

interface DsoPage {
  _embedded?: { toepasbareRegels?: DsoRuleSet[] }
  page: { totalPages: number, totalElements: number }
}

interface DsoActivity {
  urn: string
  omschrijving?: string
}

export interface Organisation {
  uri: string
  label: string
}

export interface DsoRecords {
  records: Record<string, unknown>[]
  notes: string[]
}

export interface DsoOptions {
  oins: string[]
  // the date the rule sets are valid on, YYYY-MM-DD
  date: string
  // also read each rule set through CPRMV, to compare the competent authority it gives with ROO: one request per rule set
  checkRuleSets?: boolean
  progress?: (message: string) => void
}

export async function dsoRecords(get: Get, { oins, date, checkRuleSets = false, progress = () => {} }: DsoOptions): Promise<DsoRecords> {
  const records: Record<string, unknown>[] = []
  const notes: string[] = []
  const activities = new Map<string, DsoActivity | null>()
  for (const oin of oins) {
    const organisation = await rooOrganisation(get, oin)
    if (organisation === null) {
      notes.push(`no organisation in ROO for OIN ${oin}`)
      continue
    }
    const ruleSets = await listRuleSets(get, oin, date)
    progress(`${organisation.label}: ${ruleSets.length} rule sets`)
    for (const ruleSet of ruleSets) {
      const match = REFERENCE.exec(ruleSet.functioneleStructuurRef ?? '')
      if (!match?.groups) {
        notes.push(`rule set ${ruleSet.identifier}: no activity in its functioneleStructuurRef`)
        continue
      }
      const { kind, activity: urn } = match.groups as { kind: string, activity: string }
      if (!activities.has(urn)) {
        activities.set(urn, await readActivity(get, urn, date))
      }
      const activity = activities.get(urn)
      if (!activity) {
        notes.push(`rule set ${ruleSet.identifier}: the RTR API does not know activity ${urn} on ${date}`)
        continue
      }
      if (checkRuleSets) {
        const authority = await cprmvAuthority(get, ruleSet.identifier, date)
        if (authority !== organisation.uri) {
          notes.push(`rule set ${ruleSet.identifier}: CPRMV gives the authority ${authority ?? 'none'}, ROO ${organisation.uri}`)
        }
      }
      records.push(toRecord(ruleSet, kind, activity, organisation, date))
    }
  }
  return { records, notes }
}

async function listRuleSets(get: Get, oin: string, date: string): Promise<DsoRuleSet[]> {
  const ruleSets: DsoRuleSet[] = []
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({
      oin,
      datum: dsoDate(date),
      pageSize: '500',
      page: String(page),
    })
    const answer = await get(`${RULE_SETS}?${query}`, 'application/hal+json') as DsoPage | { error: string }
    if ('error' in answer) {
      throw new Error(`the DSO refused the list of ${oin}: ${answer.error}`)
    }
    ruleSets.push(...answer._embedded?.toepasbareRegels ?? [])
    if (page >= answer.page.totalPages) {
      return ruleSets
    }
  }
}

async function readActivity(get: Get, urn: string, date: string): Promise<DsoActivity | null> {
  const answer = await get(`${ACTIVITIES}/${encodeURIComponent(urn)}?datum=${dsoDate(date)}`, 'application/hal+json') as DsoActivity | { error: string }
  return 'error' in answer
    ? null
    : answer
}

async function rooOrganisation(get: Get, oin: string): Promise<Organisation | null> {
  const answer = await get(`${CPRMV}/rules/ROO.oin=${oin}`, 'application/json') as Record<string, unknown>
  const parts = (answer[`${C}hasPart`] ?? {}) as Record<string, Record<string, unknown>>
  const definition = (name: string) => parts[name]?.[`${C}definition`]
  const uri = definition('uri')
  const label = definition('label')
  return typeof uri === 'string' && typeof label === 'string'
    ? { uri, label }
    : null
}

async function cprmvAuthority(get: Get, identifier: number, date: string): Promise<string | null> {
  const answer = await get(`${CPRMV}/rules/DSO_${identifier}_${date}_0`, 'application/json') as Record<string, unknown>
  const service = answer[`${C}isOutputOf`]
  if (typeof service !== 'object' || service === null) {
    return null
  }
  const authority = (service as Record<string, unknown>)[`${CPSV}has_competent_authority`] as Record<string, unknown> | undefined
  const label = authority?.[`${CPSV}preferredLabel`]
  return typeof label === 'string'
    ? label
    : null
}

function toRecord(ruleSet: DsoRuleSet, kind: string, activity: DsoActivity, organisation: Organisation, date: string): Record<string, unknown> {
  const name = activity.omschrijving ?? activity.urn
  const words = kindWords(kind)
  const changed = isoDate(ruleSet.laatsteWijzigingDatum)
  return {
    '@id': `${RULE_SETS}/${ruleSet.identifier}`,
    'dct:identifier': `dso-${ruleSet.identifier}`,
    'schema:version': changed ?? String(ruleSet.sttrVersie ?? ''),
    'dct:title': { nl: `${name}: ${words}` },
    'dct:description': {
      nl: `De toepasbare regels (${words}) van ${organisation.label} voor de activiteit "${name}" in het Digitaal Stelsel Omgevingswet, gelezen via de CPRMV API.`,
    },
    'cprmv:validFrom': isoDate(ruleSet.begindatum),
    'cprmv:validUntil': isoDate(ruleSet.einddatum),
    'dct:subject': ['omgevingswet', 'dso', words],
    'dct:source': `${CPRMV}/rules/DSO_${ruleSet.identifier}_${date}_0`,
    'source_commit': null,
    'dct:created': null,
    'dct:modified': changed,
    'cv:hasCompetentAuthority': { '@id': organisation.uri, 'skos:prefLabel': organisation.label },
    'cv:thematicArea': 'environment',
    'cprmv:method': 'sttr',
    'source_openness': 'open',
    'cprmv:isBasedOn': null,
    'cprmv:isOutputOf': [
      {
        '@id': `${ACTIVITIES}/${activity.urn}`,
        'dct:title': { nl: name },
      },
    ],
  }
}

// the folder of a record in data/: its authority, then its activity
export function recordPath(record: Record<string, unknown>): string {
  const authority = (record['cv:hasCompetentAuthority'] as { '@id': string })['@id'].replace(/\/$/, '').split('/').at(-1)
  const service = (record['cprmv:isOutputOf'] as { '@id': string }[])[0]!['@id'].split('.').at(-1)
  return `${authority}/${service}/${String(record['dct:identifier'])}.json`
}

// IndieningsvereistenVergunning gives "indieningsvereisten vergunning"
export function kindWords(kind: string): string {
  return kind.replace(/(?<!^)(?=[A-Z])/g, ' ').toLowerCase()
}

// DSO writes dates as dd-MM-yyyy, sometimes followed by a time
export function isoDate(date: string | undefined): string | null {
  if (!date) {
    return null
  }
  const [day, month, year] = date.slice(0, 10).split('-')
  return `${year}-${month}-${day}`
}

function dsoDate(date: string): string {
  const [year, month, day] = date.split('-')
  return `${day}-${month}-${year}`
}
