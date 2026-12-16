import type { Locale } from '@datagouv/algos-web/i18n/locales'

// the texts of the page that explains how to reference a rule, in every language of the site
export interface ReferenceMessages {
  lead: string
  why: { title: string, reasons: { term: string, text: string }[] }
  how: { title: string, gather: string, add: { before: string, link: string, after: string }, review: string }
  information: {
    title: string
    required: string
    requiredCaption: string
    optional: string
    optionalCaption: string
    columns: { property: string, description: string, format: string }
  }
  question: { title: string, text: string, link: string }
}

export const REFERENCE_MESSAGES: Record<Locale, ReferenceMessages> = {
  fr: {
    lead: 'Rendez vos règles de calcul visibles, réutilisables et compréhensibles par tous.',
    why: {
      title: 'Pourquoi référencer votre algorithme ?',
      reasons: [
        { term: 'Expliciter vos décisions', text: 'Vos usagers voient comment un montant ou un droit est calculé, et à partir de quel texte de loi.' },
        { term: 'Éviter les doubles emplois', text: 'Les autres administrations réutilisent votre règle officielle, plutôt que de la recoder de leur côté.' },
        { term: 'Garder le fil', text: 'Le catalogue relie votre règle à sa version, à son code source et à sa base légale.' },
      ],
    },
    how: {
      title: 'Comment référencer votre règle ?',
      gather: 'Réunissez les informations décrites ci-dessous.',
      add: { before: 'Ajoutez la fiche de votre règle sur le ', link: 'dépôt GitHub du catalogue', after: ', ou contactez l’équipe : elle remplira la fiche avec vous.' },
      review: 'L’équipe vérifie la fiche, puis votre règle paraît dans le catalogue.',
    },
    information: {
      title: 'Les informations à réunir',
      required: 'Champs obligatoires',
      requiredCaption: 'Les champs obligatoires pour référencer une règle',
      optional: 'Champs optionnels',
      optionalCaption: 'Les champs optionnels pour référencer une règle',
      columns: { property: 'Information', description: 'Qu’y mettre ?', format: 'Format' },
    },
    question: {
      title: 'Une question ?',
      text: 'L’équipe du catalogue vous accompagne pour remplir la fiche : ',
      link: 'écrivez-nous sur GitHub',
    },
  },
  nl: {
    lead: 'Maak uw rekenregels zichtbaar, herbruikbaar en voor iedereen begrijpelijk.',
    why: {
      title: 'Waarom uw algoritme registreren?',
      reasons: [
        { term: 'Uw beslissingen uitleggen', text: 'Uw gebruikers zien hoe een bedrag of een recht wordt berekend, en op basis van welke wettekst.' },
        { term: 'Dubbel werk voorkomen', text: 'Andere overheden hergebruiken uw officiële regel, in plaats van die zelf opnieuw te programmeren.' },
        { term: 'Het overzicht bewaren', text: 'De catalogus koppelt uw regel aan zijn versie, zijn broncode en zijn wettelijke grondslag.' },
      ],
    },
    how: {
      title: 'Hoe registreert u uw regel?',
      gather: 'Verzamel de informatie die hieronder wordt beschreven.',
      add: { before: 'Voeg de fiche van uw regel toe aan de ', link: 'GitHub-repository van de catalogus', after: ', of neem contact op met het team: het vult de fiche samen met u in.' },
      review: 'Het team controleert de fiche, waarna uw regel in de catalogus verschijnt.',
    },
    information: {
      title: 'De informatie die u verzamelt',
      required: 'Verplichte velden',
      requiredCaption: 'De verplichte velden om een regel te registreren',
      optional: 'Optionele velden',
      optionalCaption: 'De optionele velden om een regel te registreren',
      columns: { property: 'Informatie', description: 'Wat vult u in?', format: 'Formaat' },
    },
    question: {
      title: 'Een vraag?',
      text: 'Het team van de catalogus helpt u de fiche in te vullen: ',
      link: 'schrijf ons op GitHub',
    },
  },
}
