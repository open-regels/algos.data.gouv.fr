import type { LocalizedText } from '@datagouv/algos-web/i18n/locales'
import type { DsfrNavigationMenuLinkProps } from '@gouvminint/vue-dsfr'

// a link of the main navigation: its text in every language, or one text for all of them, and the address of its page in the default language
export type SiteNavigationLink = Omit<DsfrNavigationMenuLinkProps, 'text'> & { text: LocalizedText }

declare module 'nuxt/schema' {
  interface AppConfigInput {
    navigation?: SiteNavigationLink[]
  }
}

export {}
