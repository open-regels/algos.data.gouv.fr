import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { routes } from '../routes.ts'
import { localizePages, readLayerPages } from './view-routes.ts'

function layer(path: string) {
  const root = fileURLToPath(new URL(path, import.meta.url))
  return { root, app: `${root}app/` }
}

const web = layer('../')
const site = (fixture: string) => layer(`fixtures/${fixture}/`)

describe('readLayerPages', () => {
  it('serves a page of the site by the view of the site, next to the pages of the shared layer', async () => {
    const legalNotice = site('legal-notice')
    const pages = await readLayerPages([legalNotice, web])
    expect(pages).toContainEqual({ name: 'legalNotice', path: '/mentions-legales', file: `${legalNotice.app}views/LegalNoticeView.vue` })
    expect(pages.map(page => page.name)).toEqual(expect.arrayContaining(Object.keys(routes)))
  })

  it('rejects a site that redeclares a route name of the shared layer, and names both files', async () => {
    await expect(readLayerPages([
      site('redeclared-name'),
      web,
    ])).rejects.toThrow(
      /fixtures\/redeclared-name\/routes\.ts declares the route catalogue at \/catalogue, already declared by .*web\/routes\.ts as catalogue at \/$/,
    )
  })

  it('rejects a site that redeclares an address of the shared layer', async () => {
    await expect(readLayerPages([
      site('redeclared-path'),
      web,
    ])).rejects.toThrow(/route home at \/, already declared by .*web\/routes\.ts as catalogue/)
  })

  it('rejects a routes.ts that exports its routes under another name', async () => {
    await expect(readLayerPages([
      site('no-routes'),
      web,
    ])).rejects.toThrow(/no-routes\/routes\.ts exports no routes/)
  })
})

describe('localizePages', () => {
  it('serves each page in every language: the default one at its address, any other under its prefix, by the same view', () => {
    const pages = localizePages([
      { name: 'catalogue', path: '/', file: 'CatalogueView.vue' },
      { name: 'record', path: '/regles/:identifier', file: 'RecordView.vue' },
    ], ['fr', 'nl'])
    expect(pages).toEqual([
      {
        name: 'catalogue',
        path: '/',
        file: 'CatalogueView.vue',
        meta: { locale: 'fr' },
      },
      {
        name: 'record',
        path: '/regles/:identifier',
        file: 'RecordView.vue',
        meta: { locale: 'fr' },
      },
      {
        name: 'catalogue___nl',
        path: '/nl',
        file: 'CatalogueView.vue',
        meta: { locale: 'nl' },
      },
      {
        name: 'record___nl',
        path: '/nl/regles/:identifier',
        file: 'RecordView.vue',
        meta: { locale: 'nl' },
      },
    ])
  })

  it('serves a site whose default language is Dutch at its addresses in Dutch, and French under /fr', () => {
    const pages = localizePages([
      { name: 'catalogue', path: '/', file: 'CatalogueView.vue' },
    ], ['nl', 'fr'])
    expect(pages.map(({ name, path, meta }) => ({ name, path, locale: meta?.locale }))).toEqual([
      { name: 'catalogue', path: '/', locale: 'nl' },
      { name: 'catalogue___fr', path: '/fr', locale: 'fr' },
    ])
  })
})
