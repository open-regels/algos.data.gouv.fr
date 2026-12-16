<script setup lang="ts">
import type { Locale } from '@datagouv/algos-web/i18n/locales'
import type { DsfrLanguageSelectorElement } from '@gouvminint/vue-dsfr'
import { routes } from '@datagouv/algos-web/routes'
import { DsfrFooter, DsfrHeader, DsfrNavigation, DsfrSkipLinks } from '@gouvminint/vue-dsfr'

const { siteName, navigation } = useAppConfig()
const locale = useLocale()
const messages = useMessages()
const localePath = useLocalePath()
const localized = useLocalizedText()
const languages = useLanguageLinks()

// the marque de l'État is written in French in every language
const logoText = ['République', 'Française']
const skipLinks = computed(() => [
  { id: 'content', text: messages.value.site.skipToContent },
  { id: 'footer', text: messages.value.site.skipToFooter },
])
const navItems = computed(() => (navigation ?? []).map(link => ({
  ...link,
  text: localized(link.text),
  to: typeof link.to === 'string'
    ? localePath(link.to)
    : link.to,
})))
const languageSelector = computed(() => ({
  languages: languages.value.map(language => ({ codeIso: language.locale, label: language.label })),
  currentLanguage: locale.value,
  title: messages.value.site.languageSelector,
}))

function selectLanguage({ codeIso }: DsfrLanguageSelectorElement) {
  const language = languages.value.find(link => link.locale === codeIso as Locale)
  if (language && !language.current) {
    navigateTo(language.to)
  }
}
</script>

<template>
  <DsfrSkipLinks :links="skipLinks" />
  <DsfrHeader
    :service-title="localized(siteName)"
    :service-description="messages.site.serviceDescription"
    :home-to="localePath(routes.catalogue)"
    :home-label="messages.site.home"
    :menu-label="messages.site.menu"
    :menu-modal-label="messages.site.menu"
    :close-menu-modal-label="messages.site.closeMenu"
    :logo-text="logoText"
    :language-selector="languageSelector"
    @language-select="selectLanguage"
  >
    <template #mainnav>
      <DsfrNavigation
        :nav-items="navItems"
        :label="messages.site.mainNavigation"
      />
    </template>
  </DsfrHeader>
  <main
    id="content"
    tabindex="-1"
  >
    <slot />
  </main>
  <DsfrFooter
    id="footer"
    :home-link="localePath(routes.catalogue)"
    :home-title="messages.site.backHome"
    :logo-text="logoText"
    :mandatory-links="[]"
    :licence-text="messages.site.licenceText"
    :licence-name="messages.site.licenceName"
  />
</template>
