import type { RegistryRecord } from '@datagouv/algos-core'

// the texts of the site in French; every other language gives the same keys, with the type Messages
export const fr = {
  // the name of the language, in that language, for the language selector
  name: 'Français',
  // the language tag Intl formats the dates and the numbers with
  intl: 'fr-FR',
  // Intl writes the first day of a month as « 1 », French typography writes « 1er »
  longDate: (text: string): string => text.replace(/^1 /, '1er '),
  site: {
    serviceDescription: 'Règles publiques modélisées, ouvertes et réutilisables',
    skipToContent: 'Accéder au contenu',
    skipToFooter: 'Accéder au pied de page',
    breadcrumb: 'Vous êtes ici :',
    languageSelector: 'Sélectionner une langue',
    languageNavigation: 'Langue du site',
    showBreadcrumb: 'Voir le fil d’Ariane',
    mainNavigation: 'Menu principal',
    menu: 'Menu',
    closeMenu: 'Fermer',
    home: 'Accueil',
    backHome: 'Retour à l’accueil',
    licenceText: 'Sauf mention explicite de propriété intellectuelle détenue par des tiers, les contenus de ce site sont proposés sous',
    licenceName: 'licence etalab-2.0',
  },
  catalogue: {
    title: 'Catalogue d\'algorithmes publics',
    lead: 'Les règles de calcul des droits et des services publics, chacune décrite par une fiche.',
    filters: 'Filtrer les règles',
    search: { label: 'Rechercher', placeholder: 'Mot-clé, organisme…' },
    empty: {
      title: 'Aucune règle ne correspond',
      text: 'Élargissez les filtres ou effacez la recherche pour retrouver l\'ensemble du catalogue.',
    },
    count: (count: number): string => count > 1
      ? 'règles'
      : 'règle',
    sortLabel: 'Trier par',
    searchTag: (search: string): string => `« ${search} »`,
  },
  filters: {
    show: 'Afficher les filtres',
    hide: 'Masquer les filtres',
    active: (count: number): string => count > 1
      ? 'filtres actifs'
      : 'filtre actif',
    search: 'Rechercher',
    refine: 'Affiner',
    clearAll: (count: number): string => `Tout effacer (${count})`,
    remove: (label: string): string => `Retirer le filtre ${label}`,
  },
  sorts: {
    recent: 'Mise à jour récente',
    alpha: 'Ordre alphabétique',
  },
  record: {
    notFound: 'Règle introuvable',
    description: 'Ce que fait cet algorithme',
    inputs: 'Entrées',
    sampleInput: 'Exemple d\'entrées',
    sampleInputCode: 'Exemple d\'entrées, en JSON',
    outputs: 'Sorties',
    legalBasis: 'Base légale',
    services: 'Services',
    serviceRuleSets: (count: number): string => count === 0
      ? 'Aucun autre jeu de règles de ce service dans le catalogue.'
      : count === 1
        ? 'L\'autre jeu de règles de ce service :'
        : `Les ${count} autres jeux de règles de ce service :`,
    serviceInCatalogue: 'Voir le service dans le catalogue',
    summary: 'Informations',
    features: {
      fields: 'Entrées et sorties',
      source: 'Code source',
      legalBasis: 'Base légale',
    },
    badges: {
      openness: 'code',
      method: 'moteur',
    },
    updated: (date: string): string => `maj ${date}`,
    terms: {
      authority: 'Autorité compétente',
      identifier: 'Identifiant',
      version: 'Version',
      validity: 'Validité',
      source: 'Code source',
      subjects: 'Thématiques',
      lastChange: 'Dernière mise à jour',
    },
    validity: {
      between: (from: string, to: string): string => `Du ${from} au ${to}`,
      from: (from: string): string => `Depuis le ${from}`,
      until: (to: string): string => `Jusqu'au ${to}`,
    },
  },
  fields: {
    required: 'obligatoire',
    choices: 'Valeurs possibles :',
  },
  labels: {
    thematicAreas: {
      solidarity: 'Solidarité',
      taxation: 'Fiscalité',
      employment: 'Emploi',
      retirement: 'Retraite',
      housing: 'Logement',
      culture: 'Culture',
      health: 'Santé',
      citizenship: 'Citoyenneté',
      environment: 'Environnement',
    } satisfies Record<RegistryRecord['cv:thematicArea'], string>,
    methods: {
      publicodes: 'Publicodes',
      openfisca: 'OpenFisca',
      catala: 'Catala',
      sttr: 'STTR',
      other: 'Autre moteur',
    } satisfies Record<RegistryRecord['cprmv:method'], string>,
    // the value of a badge, read after its qualifier: « moteur Catala », « code ouvert »
    methodBadges: {
      publicodes: 'Publicodes',
      openfisca: 'OpenFisca',
      catala: 'Catala',
      sttr: 'STTR',
      other: 'autre',
    } satisfies Record<RegistryRecord['cprmv:method'], string>,
    sourceOpenness: {
      open: 'Code ouvert',
      hybrid: 'Code partiellement ouvert',
      closed: 'Code fermé',
    } satisfies Record<RegistryRecord['source_openness'], string>,
    sourceOpennessBadges: {
      open: 'ouvert',
      hybrid: 'partiel',
      closed: 'fermé',
    } satisfies Record<RegistryRecord['source_openness'], string>,
    facets: {
      'cv:thematicArea': { label: 'Domaine', allLabel: 'Tous les domaines' },
      'cv:hasCompetentAuthority': { label: 'Organisme', allLabel: 'Tous les organismes' },
      'cprmv:method': { label: 'Moteur de calcul', allLabel: 'Tous les moteurs' },
      'source_openness': { label: 'Ouverture du code', allLabel: 'Tous les niveaux d\'ouverture' },
      'cprmv:isOutputOf': { label: 'Service', allLabel: 'Tous les services' },
    },
    schemaTypes: {
      string: 'texte',
      number: 'nombre',
      integer: 'nombre entier',
      boolean: 'booléen',
      object: 'objet',
      array: 'liste',
    } as Record<string, string>,
    formats: {
      uri: 'adresse web (URL)',
      date: 'date',
      text: 'texte',
      object: 'objet',
      list: 'liste',
      enum: 'choix parmi',
    },
  },
  calculation: {
    unavailableTitle: 'Service de calcul indisponible',
    failedTitle: 'Le calcul n\'a pas abouti',
    submit: 'Calculer',
    result: 'Résultat',
    yes: 'Oui',
    no: 'Non',
    errors: {
      refused: 'Le service de calcul a refusé ces informations. Vérifiez-les puis relancez le calcul.',
      failed: 'La règle ne donne pas de résultat pour ces informations.',
      unavailable: 'Le service qui exécute cette règle ne répond pas. Réessayez plus tard.',
    },
  },
  error: {
    notFound: 'Page non trouvée',
    unexpected: 'Erreur inattendue',
    status: (status: number): string => `Erreur ${status}`,
    home: 'Page d\'accueil',
  },
}

export type Messages = typeof fr
