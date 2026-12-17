// The live mode: while the development server runs, the records come from the DSO and the CPRMV API at the moment a page asks
// for them, instead of from data/. Only in development, and only on request, so that no build and no CI run ever uses the key:
//
//     CPRMV_LIVE=1 mise run site-cprmv-nl:dev
//
// CPRMV_LIVE_OIN chooses the organisations (OINs, separated by commas; Utrecht by default). The answers are kept in memory for
// an hour; within it, a page asks the APIs nothing. The requests go one at a time, CPRMV_LIVE_GAP milliseconds apart (250).
import process from 'node:process'
import { dsoClient, hasKey, keyFile, memoryCache } from '../../dso/client.ts'
import { dsoRecords, recordPath, UTRECHT } from '../../dso/records.ts'

// a record file as the registry reads it (RecordFile of @datagouv/algos-core)
interface RecordFile {
  path: string
  content: unknown
}

const LIFETIME = 60 * 60 * 1000

export default defineNitroPlugin(() => {
  if (!import.meta.dev || process.env.CPRMV_LIVE !== '1') {
    return
  }
  if (!hasKey()) {
    console.warn(`[cprmv-nl] live mode off: no DSO API key in ${keyFile()}`)
    return
  }
  const oins = (process.env.CPRMV_LIVE_OIN ?? UTRECHT).split(',').map(oin => oin.trim()).filter(Boolean)
  const client = dsoClient({
    gap: Number(process.env.CPRMV_LIVE_GAP ?? 250),
    cache: memoryCache(LIFETIME),
  })
  let files: Promise<RecordFile[]> | undefined
  let at = 0

  async function read(): Promise<RecordFile[]> {
    const get = await client
    const date = new Date().toISOString().slice(0, 10)
    const before = get.requests()
    const { records, notes } = await dsoRecords(get, { oins, date })
    console.warn(`[cprmv-nl] live: ${records.length} records, ${get.requests() - before} requests${notes.length > 0
      ? `, ${notes.length} notes:`
      : ''}`)
    for (const note of notes) {
      console.warn(`[cprmv-nl]   ${note}`)
    }
    return records.map(record => ({
      path: recordPath(record),
      content: record,
    }))
  }

  setRecordSource(() => {
    // one reading at a time, shared by the requests that come while it runs, and again once the answers are an hour old
    if (!files || Date.now() - at > LIFETIME) {
      at = Date.now()
      files = read().catch((error: unknown) => {
        files = undefined
        throw error
      })
    }
    return files
  })
  console.warn(`[cprmv-nl] live mode on: the records of ${oins.join(', ')} come from the DSO and the CPRMV API`)
})
