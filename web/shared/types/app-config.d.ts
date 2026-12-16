import type { LocalizedText } from '../../i18n/locales'

declare module 'nuxt/schema' {
  interface AppConfigInput {
    // a name for every language, or one name for all of them
    siteName: LocalizedText
  }
}

export {}
