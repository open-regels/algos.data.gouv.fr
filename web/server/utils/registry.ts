import type { RecordFile, Registry, RegistryGap } from '@datagouv/algos-core'
import { buildRegistry } from '@datagouv/algos-core'

// where the records come from: the record folder (records.dir), unless a site gives another source in a Nitro plugin, such as
// the live mode of cprmv-nl, which reads them from APIs while the development server runs
let recordSource: () => Promise<RecordFile[]> = readRecordFolder

export function setRecordSource(source: () => Promise<RecordFile[]>): void {
  recordSource = source
}

export async function loadRegistry(): Promise<Registry> {
  const result = buildRegistry(await recordSource())
  if (!result.valid) {
    throw createError({ statusCode: 500, statusMessage: `Invalid records: ${result.gaps.map(describeGap).join('; ')}` })
  }
  return result.registry
}

function describeGap(gap: RegistryGap): string {
  const location = [gap.path]
  if (gap.field !== null) {
    location.push(gap.field)
  }
  return `${location.join(', ')}: ${gap.message}`
}

async function readRecordFolder(): Promise<RecordFile[]> {
  const storage = useStorage('assets:records')
  const keys = (await storage.getKeys()).filter(key => key.endsWith('.json'))
  return Promise.all(keys.map(async key => ({
    // unstorage separates the levels of a key with colons; the path is relative to the record folder
    path: key.replaceAll(':', '/'),
    content: await storage.getItem(key),
  })))
}
