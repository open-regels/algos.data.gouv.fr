import { toCataloguePage } from '../../../catalogue/record'
import { toLocale } from '../../../i18n/locales'

export default defineEventHandler(async (event) => {
  return toCataloguePage((await loadRegistry()).records, toLocale(getQuery(event).locale))
})
