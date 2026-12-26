Les quatre scénarios mobiles sont réussis, sans aucun retour arrière. Le profil était bien en émulation téléphone (fenêtre de 390 × 844, navigateur iPhone, tactile). Le journal suit.

# Journal testeur — profil mobile

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. J'ouvre `http://pjgen-ux-app:4390/` → en haut : l'en-tête « pj-gen » avec le point « connecté » et le bouton « Menu », le bandeau « Mode démonstration », le titre « Tableau de bord » avec le bouton « Nouveau projet », le lien « Aucune construction en cours · quota : 303,6k jetons consommés », le bloc quota et la section « À traiter (3) ». La première carte (Convertisseur echec) est visible sans défiler (`/out/M1-01-tableau.png`).
  2. Je défile de 500 px → l'en-tête reste fixé en haut. On voit les cartes « Suivi de plantes » et « Carnet de recettes », puis « Autres projets » et « Constructions actives (0/2) » tout en bas de la page, qui mesure 1379 px (`/out/M1-02-defile.png`).
- Textes exacts :
  - Cartes, dans l'ordre :
    - Convertisseur echec : « Statut : Échec », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer », « Étape 5/13 · Tâches 0/3 », « 31 % ».
    - Suivi de plantes : « Statut : Attente déploiement », « Déploiement à approuver », « Étape 13/13 · Tâches 3/3 », « 100 % ».
    - Carnet de recettes : « Statut : Cadrage », « Ta réponse est attendue ».
  - « Ces projets attendent une action de ta part, les plus urgents d’abord. »
  - « Aucune construction en cours.Une spécification validée rejoint la file et démarre ici. » (affiché sans espace entre les deux phrases)
  - « Tous tes projets attendent une action : ils sont listés ci-dessus. »
  - « remise à zéro à 17:02 », bouton « Réserver du quota pour plus tard ».
- Contrôles sans libellé : aucun.
- Hésitations : aucune. La section « Constructions actives (0/2) » vient avant « À traiter » dans l'arbre d'accessibilité, mais elle s'affiche tout en bas, sous « Autres projets ».

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 5 (toucher la carte, toucher la zone de texte, saisir, Envoyer, Générer la spécification)
- Retours arrière / impasses : 0
- Étapes :
  1. Je touche la carte « Carnet de recettes » → la page du projet s'ouvre sur l'onglet « Cadrage » : la conversation (mon message, puis l'assistant avec 2 questions), « Taille proposée : Produit minimal », deux boutons de suggestion, la zone de texte (à 736 px du haut, visible sans défiler) et les boutons « Envoyer » (désactivé) et « Générer la spécification » (`/out/M2-01-cadrage.png`).
  2. Je touche la zone « Précisions, réponses aux questions… » et je saisis ma réponse → « Envoyer » s'active (`/out/M2-02-saisie.png`).
  3. Je touche « Envoyer » → « Chargement… » s'affiche, puis la réponse arrive en 3 s environ. Les 2 premiers messages sont repliés derrière « Afficher les 2 messages précédents » et les boutons de suggestion disparaissent (`/out/M2-03-reponse.png`).
  4. Je touche « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé). Au bout de 3 s environ, le statut passe à « Spécification prête » et la région « Spécification générée » apparaît au-dessus de la conversation, à 505 px du haut et visible sans défiler. Les boutons deviennent « Régénérer la spécification » et « Valider et lancer la construction » (`/out/M2-04-spec.png`).
- Textes exacts :
  - « Génération de la spécification en cours… »
  - « La spécification est prête : relis-la, puis valide-la pour lancer la construction. »
  - « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Contenu de la SPEC : « Spécification — Projet simulé », Objectif, Fonctionnalités (F1, F2), Hors périmètre.
- Contrôles sans libellé : un élément cliquable (curseur main) masqué à l'accessibilité (`aria-hidden`) à droite de la barre d'onglets : un chevron sur un dégradé. Les 5 onglets débordent : 401 px de contenu pour 358 px de largeur visible.
- Hésitations : aucune.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (« Tableau de bord », carte « Convertisseur echec », « Détails techniques », « Relancer l’étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Je touche le lien « Tableau de bord » en haut de la page du projet → retour au tableau de bord.
  2. Je touche la carte « Convertisseur echec » → la page du projet s'ouvre sur l'onglet « Construction ». En haut, une alerte affiche la cause et le bouton « Relancer l’étape échouée » ; dessous, la liste des étapes avec « échec : Mise en place du projet » (`/out/M3-01-echec.png`).
  3. Je touche « Détails techniques » → une ligne de détail se déplie (`/out/M3-02-cause.png`).
  4. Je touche « Relancer l’étape échouée » → le statut passe à « Construction », un message de confirmation s'affiche, puis « Étape 6/13 — Implémentation (1/3 tâches) » et « 38 % » (`/out/M3-03-relance.png`). Après 3 s d'attente : « Étape 10/13 — Audit de conformité », « 69 % ». Juste après (vu une fois le menu ouvert en M4) : « Construction terminée — prochaine étape : approuver le déploiement. » et l'onglet « Déploiement (déploiement à approuver) ».
- Textes exacts :
  - « L’étape « Mise en place du projet » a échoué »
  - « 3 tests ne passent pas (échec simulé). »
  - « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Détails : « Mise en place du projet : 3 tests ne passent pas (échec simulé). »
  - « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « ✗ 3 tests ne passent pas (simulation) », « 1 relance », « arrêt anormal »
  - Après la relance : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
  - Fin : « Construction terminée — prochaine étape : approuver le déploiement. », bouton « Voir le déploiement »
- Contrôles sans libellé : le même chevron masqué (`aria-hidden`) et cliquable près des onglets.
- Hésitations : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (« Menu », « Réglages », « Tableau de bord » du fil d’Ariane)
- Retours arrière / impasses : 0
- Étapes :
  1. Depuis la page « Convertisseur echec », je touche « Menu » → la « Navigation principale » se déplie sous l'en-tête : Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages et le bouton « Tout suspendre » (`/out/M4-01-menu.png`).
  2. Je touche « Réglages » → la page `/settings` s'ouvre, avec le fil d’Ariane « Tableau de bord › Réglages », le titre « Réglages », la section « Construction », etc. Le menu se referme tout seul (`/out/M4-02-reglages.png`).
  3. Je touche « Tableau de bord » dans le fil d’Ariane → retour au tableau de bord, toujours avec « À traiter (3) » (`/out/M4-03-retour.png`).
- Textes exacts :
  - « Aucune modification en attente »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - « Aucune mise à jour autorisée pour l’instant »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
- Contrôles sans libellé : aucun. La console n'a affiché ni erreur ni avertissement.
- Hésitations : aucune. Il y a trois chemins pour revenir au tableau de bord : le logo « pj-gen — Tableau de bord », le fil d’Ariane et le lien du menu.
