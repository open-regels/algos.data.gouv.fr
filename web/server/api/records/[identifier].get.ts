import { toRecordDetail } from '../../../catalogue/record'
import { toLocale } from '../../../i18n/locales'
import { messagesOf } from '../../../i18n/messages'

export default defineEventHandler(async (event) => {
  const locale = toLocale(getQuery(event).locale)
  const record = (await loadRegistry()).find(getRouterParam(event, 'identifier', { decode: true }) ?? '')
  if (!record) {
    throw createError({ statusCode: 404, statusMessage: messagesOf(locale).record.notFound })
  }
  return toRecordDetail(record, locale)
})
