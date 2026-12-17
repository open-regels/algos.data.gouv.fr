import type { NuxtPage } from 'nuxt/schema'
import type { Locale } from '../i18n/locales'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineNuxtModule, extendPages, getLayerDirectories } from 'nuxt/kit'
import { localizePath, orderLocales, SUPPORTED_LOCALES } from '../i18n/locales'

interface LayerRoutes {
  source: string
  app: string
  routes: Record<string, string>
}

export interface SiteLocaleOptions {
  // the language of the site served without a prefix in the address; the others get theirs, such as /fr or /nl
  default: Locale
}

export default defineNuxtModule<SiteLocaleOptions>({
  meta: { name: 'view-routes', configKey: 'siteLocale' },
  defaults: {
    default: SUPPORTED_LOCALES[0],
  },
  async setup(options, nuxt) {
    if (!SUPPORTED_LOCALES.includes(options.default)) {
      throw new Error(`siteLocale.default is ${options.default}, a site can have ${SUPPORTED_LOCALES.join(', ')}`)
    }
    // i18n/locales.ts reads the default language from this name, in the code of the browser and of the server
    const replaced = JSON.stringify(options.default)
    nuxt.options.vite.define = { ...nuxt.options.vite.define, __SITE_DEFAULT_LOCALE__: replaced }
    nuxt.options.nitro.replace = { ...nuxt.options.nitro.replace, __SITE_DEFAULT_LOCALE__: replaced }
    nuxt.options.app.head.htmlAttrs = { ...nuxt.options.app.head.htmlAttrs, lang: options.default }
    const locales = orderLocales(options.default)
    const pages = localizePages(await readLayerPages(getLayerDirectories()), locales)
    extendPages((existing) => {
      existing.push(...pages)
    })
    // the crawler of the generation starts from the home page, and the language selector of a site may be buttons: each language gets its own starting points
    nuxt.options.nitro.prerender = {
      ...nuxt.options.nitro.prerender,
      routes: [
        ...nuxt.options.nitro.prerender?.routes ?? [],
        ...pages.filter(page => page.meta?.locale !== options.default && !page.path.includes(':')).map(page => page.path),
      ],
    }
  },
})

export async function readLayerPages(directories: { root: string, app: string }[]): Promise<NuxtPage[]> {
  return toPages(await readLayerRoutes(directories))
}

// getLayerDirectories lists the project first: reading the extended layers first makes an error name the layer that redeclares a route
async function readLayerRoutes(directories: { root: string, app: string }[]): Promise<LayerRoutes[]> {
  const layers: LayerRoutes[] = []
  for (const { root, app } of directories.toReversed()) {
    const source = join(root, 'routes.ts')
    if (existsSync(source)) {
      const { routes }: { routes?: Record<string, string> } = await import(pathToFileURL(source).href)
      if (!routes) {
        throw new Error(`${source} exports no routes`)
      }
      layers.push({ source, app, routes })
    }
  }
  return layers
}

// each page in every language: the default one, first in the list, at the declared address, the others under their prefix, with the same view
export function localizePages(pages: NuxtPage[], locales: Locale[]): NuxtPage[] {
  const [defaultLocale] = locales
  return locales.flatMap(locale => pages.map(page => locale === defaultLocale
    ? {
        ...page,
        meta: { ...page.meta, locale },
      }
    : {
        ...page,
        name: `${String(page.name)}___${locale}`,
        path: localizePath(page.path, locale, defaultLocale),
        meta: { ...page.meta, locale },
      }))
}

function toPages(layers: LayerRoutes[]): NuxtPage[] {
  const sources = new Map<NuxtPage, string>()
  for (const { source, app, routes } of layers) {
    for (const [name, path] of Object.entries(routes)) {
      const file = join(app, 'views', `${name[0]!.toUpperCase()}${name.slice(1)}View.vue`)
      const taken = [
        ...sources.keys(),
      ].find(page => page.name === name || page.path === path)
      if (taken) {
        throw new Error(`${source} declares the route ${name} at ${path}, already declared by ${sources.get(taken)} as ${String(taken.name)} at ${taken.path}`)
      }
      sources.set({ name, path, file }, source)
    }
  }
  return [
    ...sources.keys(),
  ]
}
