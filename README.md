# REFLEX — Handball Intelligence
Version : V10 — REFLEX Nexus Intelligence : fiches relationnelles, laboratoire d’analyse arbitrale et tendances de progression.

## Périmètre fonctionnel
- Quatre espaces : accueil, compétitions, médias et arbitrage.
- Catalogue initial conservé à 8 entrées, avec fiches structurées de périmètre, organisateur et types de données couvrant championnats français, compétitions territoriales, coupes, compétitions EHF et événements IHF.
- Filtres combinables par zone et catégorie ; favoris conservés localement.
- Recherche globale sur les compétitions et les principales ressources répertoriées.
- Fiches de présentation qui conduisent vers les pages officielles des organisateurs.
- Espace médias organisé par formats et sources : HandballTV, LNH, EHF et IHF.
- Atelier arbitral : check-list de préparation, bibliothèque indexée des 18 règles indoor IHF, liens vers le Livret de l'arbitrage FFHandball 2026 et les règlements 2026–2027, laboratoire interactif d'analyse de sept familles de situations, fiche de situation structurée et quiz pédagogique.
- Fiches relationnelles automatiques : profils de rencontres, clubs et compétitions ; rapprochement avec les rencontres effectivement présentes dans le flux, indicateurs de périmètre, historique de rencontres et liens de navigation entre entités.
- Carnet de progression : moyennes personnelles par compétence calculées à partir des auto-évaluations enregistrées ; elles ne constituent pas une notation officielle.
- Navigation responsive, navigation clavier, dialogues accessibles, bouton retour et application web progressive (PWA).

## Données, comptes et limites
- Les fiches relationnelles sont calculées à partir du flux synchronisé disponible ; elles ne garantissent pas l'exhaustivité d'une saison ni l'exactitude de données absentes de la source.
- Le laboratoire arbitral est un outil pédagogique de structuration du raisonnement, pas un moteur de décision ni un substitut au texte réglementaire, au formateur ou aux consignes de compétition.
- Références affichées : règles IHF indoor du 1er juillet 2025, Livret FFHandball 2026 et règlements FFHandball 2026–2027 ; toujours vérifier la publication applicable à la compétition.
- REFLEX est un hub indépendant de liens et de ressources. Il ne reproduit pas les bases de données des fédérations ou ligues.
- Le connecteur FFHandball alimente un flux public de rencontres et un répertoire de clubs via un workflow serveur planifié ; l'état effectif dépend de la clé API et de l'exécution réussie du workflow.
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


## REFLEX Nexus V8
- Initialisation unique du Data Lab et du flux automatique au chargement ; les favoris ne réinstallent plus les écouteurs ni les connexions.
- Recherche globale sur les ressources, les rencontres et clubs du flux serveur, les compétitions dérivées des rencontres et les imports locaux.
- Filtrage du flux automatique par rencontres, clubs et compétitions ; fiches détaillées ouvrables depuis les résultats.
- Les fiches importées peuvent présenter des liens vers d'autres enregistrements lorsque les noms correspondent exactement. Les rapprochements ne sont pas supposés lorsque les identifiants manquent.
- Le connecteur serveur récupère les rencontres dans une fenêtre glissante et les clubs publics FFHandball. Les champs privés de contact (courriel, téléphone) ne sont pas copiés dans le flux public.
- Le flux est affiché comme en attente tant qu'une synchronisation effective n'a pas été confirmée. LNH, EHF, IHF et HandballTV restent des sources officielles référencées, pas des flux automatiques.
- Les scores en direct ne sont pas disponibles via ce connecteur ; les scores publiés sont affichés après mise à jour par la source.


## REFLEX Nexus V9 — carnet arbitral
- Carnet personnel de rencontres : date, catégorie, contexte et rôle d'arbitrage.
- Auto-évaluation sur quatre axes : placement, communication, coopération et cohérence des décisions.
- Historique local, moyenne indicative, suppression d'une entrée ou du carnet complet et export JSON.
- Les notes sont des auto-évaluations personnelles, pas une mesure officielle de performance.
- Aucune donnée personnelle de joueur, d'arbitre ou de mineur ne doit être saisie. Le carnet reste stocké sur l'appareil et n'est pas synchronisé.
- Le flux automatique FFHandball a été exécuté avec succès le 10 décembre 2026 : 5 000 rencontres, 3 607 clubs et 1 954 compétitions détectées dans le flux. Le workflow s'exécute toutes les six heures. Les données source sont mises à jour selon le calendrier de l'API et ne constituent pas un score en direct.


## REFLEX Nexus V9 — annuaire territorial
- Le répertoire des clubs FFHandball propose désormais un filtre par région administrative française, à partir du département publié dans le flux source.
- La recherche textuelle et le filtre régional peuvent être combinés. Les départements non reconnus sont regroupés dans « Outre-mer / non classé ».
- Cette classification géographique sert à la navigation ; elle ne constitue pas un classement sportif ni une validation d'affiliation.


## Contrôles qualité continus
- À chaque modification de la branche principale, GitHub Actions vérifie la syntaxe JavaScript, l'unicité des identifiants HTML, les références entre le script et l'interface, la navigation et le câblage des modules principaux.
- Le contrôle qualité est indépendant de la synchronisation des données.
- La synchronisation automatique est déclenchée toutes les six heures et lors d'une modification du connecteur ou de son workflow, pas à chaque retouche visuelle.
