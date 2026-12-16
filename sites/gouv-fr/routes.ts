export const routes = {
  reference: '/referencer-ses-regles',
} as const

export type RouteName = keyof typeof routes

// the title of each page, in every language of the site (web/i18n/locales.ts)
export const routeTitles: Record<RouteName, { fr: string, nl: string }> = {
  reference: {
    fr: 'Référencer un algorithme',
    nl: 'Een algoritme registreren',
  },
}
