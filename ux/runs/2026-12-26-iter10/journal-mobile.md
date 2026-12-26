# Journal testeur — profil mobile

Fenêtre réglée à 390 × 844 px. Dans tous les scénarios, la largeur du document est restée égale à celle de l'écran (390 px), sans défilement horizontal.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de http://pjgen-ux-app:4390/ → en-tête « pj-gen » avec une pastille « connecté » et un bouton « Menu ». En dessous : un bandeau mode démonstration, le titre « Tableau de bord » avec le bouton « Nouveau projet », la ligne de quota, « Constructions actives (0/2) », puis « Tous les projets » avec 3 cartes (`/out/M1-01-haut.png`).
  2. Défilement vers le bas → la page fait 1203 px de haut et descend au maximum de 359 px. Les 3 cartes sont visibles en entier (`/out/M1-02-defile.png`).
- Textes exacts affichés :
  - « Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
  - « Aucune construction en cours · quota : 303,6k jetons consommés »
  - « Quota des 5 dernières heures : 303,6k jetons consommés », « remise à zéro à 16:44 »
  - « Aucune construction en cours.Une spécification validée rejoint la file et démarre ici. » (texte collé tel quel dans l'arbre, sans espace entre les deux phrases)
  - Carte Convertisseur echec : « Statut : Échec », « Mise en place du projet », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer »
  - Carte Suivi de plantes : « Statut : Attente déploiement », « Étape 13/13 · Tâches 3/3 », « 100 % », « Déploiement à approuver »
  - Carte Carnet de recettes : « Statut : Cadrage », « Ta réponse est attendue »
- Contrôles sans libellé : les barres de progression des cartes du tableau de bord (`progressbar` e70 et e90) n'ont pas de nom accessible. Dans la page projet, la barre en a un (« Progression 31 % »).
- Hésitations : aucune. Deux cartes demandent une action : « À relancer » et « Déploiement à approuver ». La carte Carnet affiche « Ta réponse est attendue ».

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 5 (clic sur la carte, clic dans la zone de texte, saisie, Envoyer, Générer la spécification)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet. On y trouve un lien « Tableau de bord », le titre, « Statut : Cadrage » et les onglets Cadrage (sélectionné), Construction, Livrables, Aperçu, Déploiement. La conversation montre la demande et 2 questions de l'assistant, avec 2 boutons de suggestion et la zone de texte « Précisions, réponses aux questions… ». « Envoyer » est désactivé ; « Générer la spécification » est disponible (`/out/M2-01-cadrage.png`).
  2. Clic dans la zone de texte, puis saisie de « Pour moi et ma famille. Pas de préférence de technologie, une appli web simple. » (`/out/M2-02-saisie.png`).
  3. Clic sur « Envoyer » → mon message apparaît, avec l'état « Chargement… ». Après environ 3 s, l'assistant répond et les boutons de suggestion disparaissent. Les 2 premiers messages sont repliés derrière un bouton « Afficher les 2 messages précédents » (`/out/M2-03-reponse.png`).
  4. Clic sur « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé), avec le message « Génération de la spécification en cours… ». Après 3 s, le statut passe à « Spécification prête ». Un bloc « Spécification générée » s'affiche au-dessus de la conversation, et les boutons deviennent « Régénérer la spécification » et « Valider et lancer la construction » (`/out/M2-04-spec.png`).
  5. À la fin de la génération, la page était restée en haut (défilement 0) et le haut de la spécification se trouvait à 659 px, donc en bas de l'écran. Je l'ai fait défiler jusqu'à la spécification pour la capturer (`/out/M2-05-spec-defile.png`).
- Textes exacts affichés :
  - « Quand tu es prêt, clique sur **Générer la spécification**. »
  - « C'est noté (mode simulation) : « Pour moi et ma famille. Pas de préférence de technologie, une appli web simple. ». »
  - « J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « La spécification est prête : relis-la ci-dessous, puis valide-la pour lancer la construction. » (zone de statut)
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - SPEC : « Spécification — Projet simulé », Objectif, Fonctionnalités (F1, F2), Hors périmètre
- Contrôles sans libellé : « Autres actions » est un élément générique cliquable (`group` / `generic`), sans rôle de bouton.
- Hésitations : la zone de statut dit « relis-la ci-dessous », alors que la spécification n'apparaissait pas dans l'écran visible au moment où elle s'est affichée.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (lien Tableau de bord, carte Convertisseur echec, Détails techniques, Relancer l’étape échouée)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le lien « Tableau de bord » de la page projet, puis sur la carte « Convertisseur echec ». La page s'ouvre directement sur l'onglet « Construction », avec une alerte en haut : bouton « Relancer l’étape échouée », plus « Demander une amélioration » dans l'en-tête (`/out/M3-01-echec.png`).
  2. Clic sur « Détails techniques » → une ligne technique s'ajoute dans l'alerte (`/out/M3-02-cause.png`).
  3. Clic sur « Relancer l’étape échouée » → le statut passe à « Construction », un bouton « Suspendre » apparaît et la progression indique « Étape 6/13 — Implémentation (0/3 tâches) », 38 % (`/out/M3-03-apres-relance.png`).
  4. Attente de 3 s → « Étape 9/13 — Revue & corrections », 62 % ; l'étape « Mise en place du projet » est marquée « terminée » (`/out/M3-04-progression.png`). Plus tard, au retour sur le tableau de bord (pendant M4), la carte affichait « Statut : Attente déploiement », « Étape 13/13 · Tâches 3/3 », « 100 % », « Déploiement à approuver ».
- Textes exacts affichés :
  - « L’étape « Mise en place du projet » a échoué »
  - « 3 tests ne passent pas (échec simulé). »
  - « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Détails techniques : « scaffold: 3 tests ne passent pas (échec simulé). »
  - « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « ● Analyse de la consigne (simulation) », « ✗ 3 tests ne passent pas (simulation) », « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal »
  - « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - Confirmation : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
- Contrôles sans libellé : « Détails techniques » et « Autres actions » sont des éléments génériques cliquables, sans rôle de bouton.
- Hésitations : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (Menu, Réglages, fil d’Ariane « Tableau de bord »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Menu » (depuis la page projet) → le bouton passe à l'état déplié et la « Navigation principale » s'ouvre. Elle propose Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages et un bouton « Tout suspendre » (`/out/M4-01-menu.png`).
  2. Clic sur « Réglages » → page `/settings` avec le fil d’Ariane « Tableau de bord › Réglages » et le titre « Réglages ». Sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés. En bas : « Aucune modification en attente » et le bouton « Enregistrer » (`/out/M4-02-reglages.png`). La console contient 2 messages, dont 0 erreur et 0 avertissement.
  3. Clic sur « Tableau de bord » dans le fil d’Ariane → retour à `/` avec le titre « Tableau de bord » (`/out/M4-03-retour-tableau.png`).
- Textes exacts affichés :
  - « Aucune modification en attente »
  - « Aucune mise à jour autorisée pour l’instant »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
  - Tableau de bord au retour : « Aucune construction en cours · quota : 442,8k jetons consommés », « remise à zéro à 16:46 »
- Contrôles sans libellé :
  - Dans la section « Intégrations optionnelles », des éléments génériques cliquables (e900, e916) n'ont aucun nom dans l'arbre. Je n'ai pas inspecté leur contenu, car l'arbre était limité en profondeur.
  - Chaque champ des réglages est précédé d'un `generic` vide (e781, e786…). Les champs eux-mêmes ont bien un nom.
- Hésitations : aucune.
