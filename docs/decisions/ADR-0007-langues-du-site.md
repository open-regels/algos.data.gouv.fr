---
status: proposed
date: 2026-12-16
decision-makers: équipe du registre
---
# Servir le site en plusieurs langues depuis un même build

## Contexte et problème

Les partenariats européens qui motivent le site en marque blanche ([ADR-0005](ADR-0005-identites-du-site.md)) demandent aussi de présenter le catalogue dans d'autres langues que le français, à commencer par le néerlandais. Les textes du site étaient écrits en français dans les presenters de `web/catalogue/`, dans les vues de `web/` et dans les composants de chaque site, et la langue de la page était fixée à `fr` dans `web/nuxt.config.ts`.

Comment traduire le site sans dupliquer les presenters ni les composants, en gardant le site statique ([ADR-0004](ADR-0004-site-statique.md)) et la déclaration des routes hors de Nuxt ([ADR-0005](ADR-0005-identites-du-site.md)) ?

## Décision

Un même build génère le site dans chaque langue. La langue par défaut, le français sauf si le site en nomme une autre, garde les adresses actuelles ; chaque autre langue sert les mêmes pages sous son préfixe : `/nl`, `/nl/regles/<identifiant>`, `/nl/referencer-ses-regles`.

- `web/i18n/locales.ts` déclare les langues possibles (`SUPPORTED_LOCALES`) et celles du site (`LOCALES`, la première est celle par défaut). Un site nomme sa langue par défaut dans son `nuxt.config.ts` (`siteLocale.default`) : `web/modules/view-routes.ts` la donne aux adresses des pages et remplace `__SITE_DEFAULT_LOCALE__` par elle dans le code du navigateur et du serveur. Le même fichier déclare les fonctions, écrites hors du framework, qui donnent la langue d'une adresse et l'adresse d'une page dans une langue.
- `web/i18n/fr.ts` contient tous les textes du site en français et définit leur type, `Messages`. Chaque autre langue fournit un fichier du même type, par exemple `web/i18n/nl.ts` : le compilateur refuse une langue à laquelle il manque un texte. Les pluriels et les textes qui contiennent une valeur sont des fonctions.
- Les presenters reçoivent la langue en dernier argument, le français par défaut, et produisent les textes et les liens dans cette langue. Les routes serveur lisent la langue dans le paramètre `locale`, que les vues passent à `useFetch`.
- `web/modules/view-routes.ts` crée, pour chaque route d'un `routes.ts`, une route par langue vers la même vue, et ajoute la page d'accueil de chaque langue aux points de départ de la génération.
- Les vues et les composants des sites lisent les textes par `useMessages()`, et la langue de la page par `useLocale()`, qui la déduit de l'adresse : la page d'erreur a donc aussi sa langue. `plugins/site-name.ts` donne à `<html>` l'attribut `lang` de la page.
- Chaque site propose le choix de la langue : le sélecteur de langue du DSFR dans `sites/gouv-fr`, une liste de liens dans `sites/white-label`.
- Le nom du site et les liens de navigation de `app.config.ts` acceptent un texte par langue, ou un seul texte pour toutes : un projet qui étend le site n'a rien à changer.
- `UiRuleForm` ne lit pas l'adresse de la page, puisque l'élément `<rule-form>` vit hors du site : il reçoit sa langue par la prop `locale`.

Les noms des paramètres d'adresse du catalogue (`q`, `tri`, `domaine`, `moteur`, `code`, `organisme`) et leurs valeurs ne changent pas avec la langue : une adresse filtrée garde le même sens dans chaque langue.

### Conséquences

- Positive, parce qu'un seul build et un seul déploiement servent toutes les langues, et que le site reste statique.
- Positive, parce qu'ajouter une langue revient à ajouter son code à `SUPPORTED_LOCALES` et un fichier de textes, que le compilateur vérifie.
- Positive, parce que les presenters restent hors du framework et testables dans chaque langue.
- Négative, parce que le contenu des fiches reste en français : le schéma de `contract` n'accepte que `fr` et `en` pour `dct:title` et `dct:description`, et les descriptions des propriétés du schéma, affichées par la page de référencement, sont en français. Une page en néerlandais affiche donc ces textes en français.
- Négative, parce que chaque langue multiplie le nombre de pages générées.
- Négative, parce que le marquage `lang="fr"` des textes français dans une page d'une autre langue reste à faire (WCAG 3.1.2).
- Négative, parce que certains composants des dépendances gardent leurs textes français : les messages de validation de `@shallowred/formulaires-vue-dsfr` (`dsfrI18n`).

## Options considérées

- Un même build, une langue par préfixe d'adresse, avec des textes typés dans `web/i18n/`, option retenue.
- Le module `@nuxtjs/i18n` : il localise les routes du routage par fichiers et les textes de vue-i18n, mais les presenters écrits hors de Nuxt n'y ont pas accès, ses clés de texte ne sont pas vérifiées par le compilateur, et ses routes localisées doubleraient le mécanisme de `view-routes.ts`.
- Un build par langue, choisie par une variable d'environnement : le code serait plus simple, mais il faudrait un déploiement par langue et aucun sélecteur ne relierait les pages d'une langue à l'autre.
