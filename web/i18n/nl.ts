import type { Messages } from './fr'

// the texts of the site in Dutch
export const nl: Messages = {
  name: 'Nederlands',
  intl: 'nl-NL',
  longDate: (text: string): string => text,
  site: {
    serviceDescription: 'Gemodelleerde, open en herbruikbare publieke regels',
    skipToContent: 'Naar de inhoud',
    skipToFooter: 'Naar de voettekst',
    breadcrumb: 'U bent hier:',
    languageSelector: 'Kies een taal',
    languageNavigation: 'Taal van de site',
    showBreadcrumb: 'Kruimelpad tonen',
    mainNavigation: 'Hoofdmenu',
    menu: 'Menu',
    closeMenu: 'Sluiten',
    home: 'Startpagina',
    backHome: 'Terug naar de startpagina',
    licenceText: 'Tenzij uitdrukkelijk is vermeld dat het intellectuele eigendom bij derden ligt, wordt de inhoud van deze site aangeboden onder de',
    licenceName: 'Etalab-licentie 2.0',
  },
  catalogue: {
    title: 'Catalogus van publieke algoritmen',
    lead: 'De rekenregels achter rechten en publieke diensten, elk beschreven in een fiche.',
    filters: 'Regels filteren',
    search: { label: 'Zoeken', placeholder: 'Trefwoord, organisatie…' },
    empty: {
      title: 'Geen enkele regel komt overeen',
      text: 'Verruim de filters of wis de zoekopdracht om de hele catalogus weer te zien.',
    },
    count: (count: number): string => count === 1
      ? 'regel'
      : 'regels',
    sortLabel: 'Sorteren op',
    searchTag: (search: string): string => `‘${search}’`,
  },
  filters: {
    show: 'Filters tonen',
    hide: 'Filters verbergen',
    active: (count: number): string => count === 1
      ? 'actief filter'
      : 'actieve filters',
    search: 'Zoeken',
    refine: 'Verfijnen',
    clearAll: (count: number): string => `Alles wissen (${count})`,
    remove: (label: string): string => `Filter ${label} verwijderen`,
  },
  sorts: {
    recent: 'Recent bijgewerkt',
    alpha: 'Alfabetische volgorde',
  },
  record: {
    notFound: 'Regel niet gevonden',
    description: 'Wat dit algoritme doet',
    inputs: 'Invoer',
    sampleInput: 'Voorbeeld van invoer',
    sampleInputCode: 'Voorbeeld van invoer, in JSON',
    outputs: 'Uitvoer',
    legalBasis: 'Wettelijke grondslag',
    services: 'Diensten',
    serviceRuleSets: (count: number): string => count === 0
      ? 'Geen andere regelsets van deze dienst in de catalogus.'
      : count === 1
        ? 'De andere regelset van deze dienst:'
        : `De ${count} andere regelsets van deze dienst:`,
    serviceInCatalogue: 'Bekijk de dienst in de catalogus',
    summary: 'Informatie',
    features: {
      fields: 'Invoer en uitvoer',
      source: 'Broncode',
      legalBasis: 'Wettelijke grondslag',
    },
    badges: {
      openness: 'code',
      method: 'rekenmotor',
    },
    updated: (date: string): string => `bijgewerkt ${date}`,
    terms: {
      authority: 'Bevoegde autoriteit',
      identifier: 'Identificatie',
      version: 'Versie',
      validity: 'Geldigheid',
      source: 'Broncode',
      subjects: 'Thema’s',
      lastChange: 'Laatst bijgewerkt',
    },
    validity: {
      between: (from: string, to: string): string => `Van ${from} tot en met ${to}`,
      from: (from: string): string => `Vanaf ${from}`,
      until: (to: string): string => `Tot en met ${to}`,
    },
  },
  fields: {
    required: 'verplicht',
    choices: 'Mogelijke waarden:',
  },
  labels: {
    thematicAreas: {
      solidarity: 'Solidariteit',
      taxation: 'Belastingen',
      employment: 'Werk',
      retirement: 'Pensioen',
      housing: 'Wonen',
      culture: 'Cultuur',
      health: 'Gezondheid',
      citizenship: 'Burgerschap',
      environment: 'Omgeving',
    },
    methods: {
      publicodes: 'Publicodes',
      openfisca: 'OpenFisca',
      catala: 'Catala',
      sttr: 'STTR',
      other: 'Andere rekenmotor',
    },
    methodBadges: {
      publicodes: 'Publicodes',
      openfisca: 'OpenFisca',
      catala: 'Catala',
      sttr: 'STTR',
      other: 'andere',
    },
    sourceOpenness: {
      open: 'Open code',
      hybrid: 'Deels open code',
      closed: 'Gesloten code',
    },
    sourceOpennessBadges: {
      open: 'open',
      hybrid: 'deels',
      closed: 'gesloten',
    },
    facets: {
      'cv:thematicArea': { label: 'Domein', allLabel: 'Alle domeinen' },
      'cv:hasCompetentAuthority': { label: 'Organisatie', allLabel: 'Alle organisaties' },
      'cprmv:method': { label: 'Rekenmotor', allLabel: 'Alle rekenmotoren' },
      'source_openness': { label: 'Openheid van de code', allLabel: 'Elke mate van openheid' },
      'cprmv:isOutputOf': { label: 'Dienst', allLabel: 'Alle diensten' },
    },
    schemaTypes: {
      string: 'tekst',
      number: 'getal',
      integer: 'geheel getal',
      boolean: 'booleaanse waarde',
      object: 'object',
      array: 'lijst',
    },
    formats: {
      uri: 'webadres (URL)',
      date: 'datum',
      text: 'tekst',
      object: 'object',
      list: 'lijst',
      enum: 'keuze uit',
    },
  },
  calculation: {
    unavailableTitle: 'Rekendienst niet beschikbaar',
    failedTitle: 'De berekening is niet gelukt',
    submit: 'Berekenen',
    result: 'Resultaat',
    yes: 'Ja',
    no: 'Nee',
    errors: {
      refused: 'De rekendienst heeft deze gegevens geweigerd. Controleer ze en start de berekening opnieuw.',
      failed: 'De regel geeft geen resultaat voor deze gegevens.',
      unavailable: 'De dienst die deze regel uitvoert, reageert niet. Probeer het later opnieuw.',
    },
  },
  error: {
    notFound: 'Pagina niet gevonden',
    unexpected: 'Onverwachte fout',
    status: (status: number): string => `Fout ${status}`,
    home: 'Startpagina',
  },
}
