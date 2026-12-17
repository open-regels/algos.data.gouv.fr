// Writes the records of the cprmv-nl site to data/: the DSO rule sets of some organisations, grouped by the activity they serve,
// read through the CPRMV API where it can (dso/records.ts says what comes from where).
//
// Run it by hand, on a machine that holds a DSO API key (in ~/.config/dso/api-key, or the file DSO_API_KEY_FILE names); it is not
// part of the build, and never runs in CI:
//
//     node sites/cprmv-nl/scripts/fetch-dso.ts [--oin <OIN>]... [--date YYYY-MM-DD] [--gap <seconds>]
//
// Fair use (https://developer.omgevingswet.overheid.nl/services/fair-use-policy/): one request at a time, at least --gap seconds
// apart (2 by default), and every answer is kept in .cache/dso: a cached answer is never requested again. Delete the folder to
// read everything again.
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { diskCache, dsoClient } from '../dso/client.ts'
import { dsoRecords, recordPath, UTRECHT } from '../dso/records.ts'

function say(line: string): void {
  process.stdout.write(`${line}\n`)
}

const site = fileURLToPath(new URL('..', import.meta.url))
const data = join(site, 'data')

const { values } = parseArgs({
  options: {
    oin: { type: 'string', multiple: true },
    date: {
      type: 'string',
      default: new Date().toISOString().slice(0, 10),
    },
    gap: { type: 'string', default: '2' },
  },
})

const get = await dsoClient({
  gap: Number(values.gap) * 1000,
  cache: diskCache(join(site, '.cache', 'dso')),
})
const { records, notes } = await dsoRecords(get, {
  oins: values.oin ?? [UTRECHT],
  date: values.date,
  checkRuleSets: true,
  progress: say,
})

await rm(data, { recursive: true, force: true })
for (const record of records) {
  const path = join(data, recordPath(record))
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, `${JSON.stringify(record, null, 2)}\n`, 'utf8')
}
const services = new Set(records.map(record => (record['cprmv:isOutputOf'] as { '@id': string }[])[0]!['@id']))
say(`${records.length} records, ${services.size} services, ${get.requests()} requests; written to ${data}`)
for (const note of notes) {
  say(`  note: ${note}`)
}
