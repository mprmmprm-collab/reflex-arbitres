# REFLEX — Handball Intelligence
Version : V7 — REFLEX Data Lab, import JSON/CSV local, normalisation de données, recherche multi-entités, fiches et traçabilité des imports.

## Périmètre fonctionnel
- Quatre espaces : accueil, compétitions, médias et arbitrage.
- Catalogue initial conservé à 8 entrées, avec fiches structurées de périmètre, organisateur et types de données couvrant championnats français, compétitions territoriales, coupes, compétitions EHF et événements IHF.
- Filtres combinables par zone et catégorie ; favoris conservés localement.
- Recherche globale sur les compétitions et les principales ressources répertoriées.
- Fiches de présentation qui conduisent vers les pages officielles des organisateurs.
- Espace médias organisé par formats et sources : HandballTV, LNH, EHF et IHF.
- Atelier arbitral : check-list de préparation, bibliothèque indexée des 18 règles indoor IHF, liens vers le Livret de l'arbitrage FFHandball 2026 et les règlements 2026–2027, fiche de situation structurée enregistrée localement, méthode d'analyse et quiz pédagogique.
- Navigation responsive, navigation clavier, dialogues accessibles, bouton retour et application web progressive (PWA).

## Données, comptes et limites
- REFLEX est un hub indépendant de liens et de ressources. Il ne reproduit pas les bases de données des fédérations ou ligues.
- Les scores, calendriers, classements et statistiques ne sont pas synchronisés automatiquement dans cette version.
- Les informations propres à une compétition doivent être vérifiées sur le site officiel et dans les règlements applicables à la saison, à la catégorie et au territoire.
- Le pseudonyme, les favoris, la check-list et les notes de débriefing sont stockés uniquement dans le navigateur de l'appareil. Il n'existe pas encore de compte serveur ni de synchronisation multi-appareils.
- Le quiz est un entraînement à la méthode d'analyse ; il ne remplace ni les règles officielles, ni les consignes de la commission d'arbitrage, ni la formation.

## Sources de référence
- FFHandball : https://www.ffhandball.fr/
- Règlements FFHandball : https://www.ffhandball.fr/vie-federale/documentation/reglements/
- LNH : https://www.lnh.fr/
- HandballTV : https://www.handballtv.fr/home-static
- EHF : https://www.eurohandball.com/
- EHF Champions League masculine : https://www.eurohandball.com/en/competitions/men/ehf-champions-league/
- EHF Champions League féminine : https://www.eurohandball.com/en/competitions/women/ehf-champions-league/
- IHF : https://www.ihf.info/
- Compétitions IHF : https://www.ihf.info/competitions

## Images et crédits
Les visuels de compétition et les photographies sont utilisés à titre illustratif. Consulter les pages originales pour les auteurs, licences et éventuelles conditions de réutilisation. Le logo ProLigue fourni par l'utilisateur est conservé dans assets/proligue-logo.svg.

## Hébergement
GitHub Pages héberge le front-end statique. Toute synchronisation, compte utilisateur réel, notification ou intégration de données en direct nécessitera un backend et des intégrations autorisées.\n\n## REFLEX Data Lab V7\n- Import JSON/CSV sur l'appareil (IndexedDB), détection de type, normalisation et recherche transversale sur rencontres, clubs, équipes, joueurs et arbitres.\n- Filtrage par source et type, fiches détaillées, pagination, modèle CSV et suppression de jeux de données.\n- Les données ne sont pas synchronisées entre appareils. Aucune clé d'API n'est exposée dans le client. Les connexions automatiques nécessitent un backend sécurisé.\n- Sources d'intégration étudiées : FFHandball, LNH, EHF, IHF. Les connecteurs ne sont pas présentés comme actifs sans intégration réelle.\n

## REFLEX CONNECT — première synchronisation automatisée
- Le flux public \`data/reflex-feed.json\` est alimenté par un workflow GitHub Actions planifié toutes les 6 heures et déclenchable manuellement.
- Le connecteur initial récupère uniquement les rencontres FFHandball autour de la date courante (fenêtre de 7 jours passés à 30 jours à venir), avec équipes, compétition, statut, score publié et lien de feuille de match lorsqu'il existe.
- Le connecteur ne récupère pas les données individuelles des joueurs ou des arbitres dans le flux public. Les données affichées dépendent de l'API source et de ses droits/conditions.
- Le workflow utilise le secret facultatif \`HANDAPI_KEY\`. Si l'API exige une clé, un administrateur du dépôt doit l'ajouter dans GitHub > Settings > Secrets and variables > Actions > New repository secret. La clé n'est jamais publiée dans le site.
- Ce premier connecteur ne relie pas encore automatiquement LNH, EHF, IHF ou HandballTV ; ces sources demandent des interfaces et autorisations distinctes. Ne pas présenter ces connexions comme actives avant leur implémentation.
