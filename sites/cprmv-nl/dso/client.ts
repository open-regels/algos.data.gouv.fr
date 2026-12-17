import type { Get } from './records.ts'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

// where a client keeps the answers it got: a cached answer is never requested again
export interface AnswerCache {
  read: (url: string) => Promise<unknown | undefined>
  write: (url: string, body: unknown) => Promise<void>
}

export interface ClientOptions {
  // the shortest time between two requests, in milliseconds: one request at a time, as the fair use policy of the DSO asks
  gap: number
  cache: AnswerCache
}

// the DSO API key: never printed, logged or written anywhere else; sent in the x-api-key header to the DSO and to the CPRMV API,
// which passes it on to the DSO
export function keyFile(): string {
  return process.env.DSO_API_KEY_FILE ?? join(homedir(), '.config', 'dso', 'api-key')
}

export function hasKey(): boolean {
  return existsSync(keyFile())
}

export async function dsoClient({ gap, cache }: ClientOptions): Promise<Get & { requests: () => number }> {
  const key = (await readFile(keyFile(), 'utf8')).trim()
  let queue: Promise<unknown> = Promise.resolve()
  let last = 0
  let requests = 0

  async function request(url: string, accept: string): Promise<unknown> {
    const wait = gap - (Date.now() - last)
    if (wait > 0) {
      await new Promise(resolve => setTimeout(resolve, wait))
    }
    try {
      const response = await fetch(url, {
        headers: { 'x-api-key': key, 'Accept': accept, 'User-Agent': 'algos-cprmv-nl' },
      })
      return response.ok
        ? await response.json()
        : { error: `HTTP ${response.status}` }
    }
    finally {
      last = Date.now()
      requests++
    }
  }

  const get = async (url: string, accept: string): Promise<unknown> => {
    const cached = await cache.read(url)
    if (cached !== undefined) {
      return cached
    }
    // one request at a time: each waits for the one before it
    const answer = queue.then(() => request(url, accept))
    queue = answer.catch(() => {})
    const body = await answer
    await cache.write(url, body)
    return body
  }
  return Object.assign(get, {
    requests: () => requests,
  })
}

// on disk, for the script: one file per address, the same files as the first, Python version of the script
export function diskCache(folder: string): AnswerCache {
  const file = (url: string) => join(folder, `${createHash('sha256').update(url).digest('hex').slice(0, 24)}.json`)
  return {
    read: async (url) => {
      const path = file(url)
      return existsSync(path)
        ? (JSON.parse(await readFile(path, 'utf8')) as { body: unknown }).body
        : undefined
    },
    write: async (url, body) => {
      await mkdir(folder, { recursive: true })
      await writeFile(file(url), JSON.stringify({ url, body }), 'utf8')
    },
  }
}

// in memory, for the live mode: an answer is kept for a while, then asked again
export function memoryCache(lifetime: number): AnswerCache {
  const answers = new Map<string, { at: number, body: unknown }>()
  return {
    read: async (url) => {
      const answer = answers.get(url)
      return answer && Date.now() - answer.at < lifetime
        ? answer.body
        : undefined
    },
    write: async (url, body) => {
      answers.set(url, {
        at: Date.now(),
        body,
      })
    },
  }
}
