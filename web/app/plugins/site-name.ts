export default defineNuxtPlugin(() => {
  const { siteName } = useAppConfig()
  const locale = useLocale()
  const localized = useLocalizedText()

  useHead({
    htmlAttrs: { lang: locale },
    titleTemplate: title => title
      ? `${title} - ${localized(siteName)}`
      : localized(siteName),
  })
})
