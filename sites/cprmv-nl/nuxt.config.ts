// the rule sets of the Dutch environment law system (DSO), as the CPRMV API serves them, on the white-label site in Dutch
export default defineNuxtConfig({
  $meta: { name: 'cprmv-nl' },
  extends: ['../white-label'],
  siteLocale: { default: 'nl' },
  // the records written by scripts/fetch-dso.ts; with CPRMV_LIVE=1, the development server reads them from the APIs instead (server/plugins/dso-live.ts)
  records: { dir: 'data' },
})
