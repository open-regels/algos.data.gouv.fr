import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  $meta: { name: 'web' },
  compatibilityDate: '2026-10-01',
  app: {
    head: {
      // the default language of the site: modules/view-routes.ts sets it from siteLocale.default; plugins/site-name.ts sets the language of each page
      htmlAttrs: { lang: 'fr' },
    },
  },
  typescript: {
    // vue-tsc accepts an unknown component by default, so a site missing a UI component would pass
    tsConfig: {
      vueCompilerOptions: { checkUnknownComponents: true },
    },
    // the shared project declares no Vue auto-import, so nuxt typecheck rejects a Vue global in the catalogue, the calculation and the messages
    sharedTsConfig: {
      include: ['catalogue', 'calculation', 'i18n'].map(dir => fileURLToPath(new URL(`${dir}/**/*`, import.meta.url))),
    },
  },
  // enable vue-router without scanning app/pages: modules/view-routes.ts adds the routes of each layer
  pages: { enabled: true, pattern: [] },
  nitro: {
    // no page links to the registry file, so the crawler does not find it
    prerender: {
      routes: ['/registry.json'],
    },
  },
})
