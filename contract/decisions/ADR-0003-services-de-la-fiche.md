---
status: proposed
date: 2026-12-16
decision-makers: équipe du registre
---
# Une fiche nomme les services dont son jeu de règles fait partie

## Contexte et problème

Jusqu'à la version 0.5.0, une fiche décrit un jeu de règles et son organisation compétente, et le
titre du schéma l'assimile à un service public (« Service (Règle) »). Or une organisation fournit
des services, et un service utilise souvent plusieurs jeux de règles : dans le Digitaal Stelsel
Omgevingswet néerlandais (DSO), une activité comme « Dierlijke mest opslaan » a un jeu de règles
pour la conclusion, un pour les mesures et un pour les pièces à fournir, souvent de plusieurs
organisations. Le registre ne peut pas montrer ce regroupement, ni filtrer par service.

CPRMV relie un jeu de règles à son service par `cprmv:isOutputOf`, vers un `PublicService` de
CPSV-AP, et un registre de services (une méthode de type `cprmv:ServiceRegister`) publie la liste
des services. L'ADR-0002 a déjà aligné les clés de la fiche sur ces prédicats.

Afficher des jeux de règles venus d'ailleurs que de la France pose aussi deux limites du schéma :
un titre et une description doivent être en français, et le domaine et la méthode ne connaissent
ni l'environnement ni STTR, la méthode du DSO.

## Décision

La version 0.6.0 du schéma :

- ajoute `cprmv:isOutputOf`, facultatif : la liste des services dont le jeu de règles fait partie,
  chacun avec son `@id` (une URI partagée par toutes les fiches du service) et son `dct:title`
  multilingue. Les fiches d'un même service sont celles qui partagent cet `@id` ;
- accepte `nl` dans `dct:title` et `dct:description`, et demande au moins une langue au lieu du
  français : le site montre le texte dans la langue de la page quand la fiche l'a, sinon dans une
  autre ;
- ajoute `environment` aux domaines et `sttr` aux méthodes.

Le site en tire un filtre « Service » dans le catalogue et, sur la page d'une fiche, les autres
jeux de règles de chacun de ses services.

## Conséquences

- Les fiches existantes restent valides. Les trois fiches de `data/` reçoivent un service
  d'exemple, marqué comme tel dans son nom, le temps que le registre choisisse ses services réels.
- Un filtre a désormais plusieurs valeurs par fiche (`values` en liste), puisqu'une fiche peut
  appartenir à plusieurs services.
- Le service garde son nom dans chaque fiche, au lieu d'un fichier de services commun : une copie
  par fiche, mais aucune référence à résoudre. Un registre de services, côté CPRMV ou côté
  registre, pourra la remplacer.
