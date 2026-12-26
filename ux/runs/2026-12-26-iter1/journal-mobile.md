Les quatre scénarios sont terminés. Voici le journal.

# Journal testeur — profil mobile

Remarque préalable : l'écran simulé est un iPhone, de 390 px de large pour la partie visible (visualViewport 390×664). Mais la page mesure 524 px de large, parce que la barre de navigation de l'en-tête déborde (elle va de x=63 à x=524). Le clic standard de l'outil a échoué 3 fois sur des cartes et des boutons situés plus bas que la zone visible : il butait sur la carte voisine ou sur le conteneur, qui interceptait le clic. Après chacun de ces échecs, j'ai fait un tap tactile aux coordonnées visibles, et chaque tap a fonctionné. Ces échecs ne sont pas comptés comme des actions de l'utilisateur.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de l'adresse de départ → tableau de bord. En haut : « Fenêtre 5 h : 303,6k tokens », « reset 03:20 », « ✂ Planifier une coupure ». Ensuite « Constructions actives (0/2) » avec 2 × « Slot libre », puis « Tous les projets » et « + Nouveau projet » (M1-01-haut.png).
  2. Défilement vers le bas → les 3 cartes de projets. Convertisseur echec « Échec », Suivi de plantes « Attente déploiement » 3/3 100 %, Carnet de recettes « Cadrage » (M1-02-defile.png).
- Textes exacts :
  - Statuts des cartes : « Échec », « Attente déploiement », « Cadrage ».
  - Sur la carte en échec : « scaffold: Échec simulé (PJGEN_FAKE_FAIL_ONCE) : la session s’est arrêtée avec des tests rouges. » Ce texte est tronqué à l'écran (classe `truncate`).
  - En-tête : « connecté ».
- Contrôles sans libellé : aucun.
- Hésitations factuelles :
  - Dans l'en-tête, « 📊 Stats » (x=421) et « ⚙ Réglages » (x=465–524) sont hors de l'écran visible au chargement. « ⌨ Console » est coupé (358–409).
  - Les 2 cases « Slot libre » occupent la zone entre le haut de la page et la liste des projets, si bien que le projet en échec n'apparaît qu'après défilement.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 7
- Retours arrière / impasses : 0
- Étapes :
  1. Défilement, puis tap sur la carte « Carnet de recettes » → page du projet, onglet Cadrage. On y voit le message initial, la réponse « Bien reçu ! (mode simulation) » avec 2 questions, « Gabarit proposé : MVP » et 2 puces de suggestion (M2-01-cadrage.png).
  2. Saisie dans « Précisions, réponses aux questions… » → « Envoyer » devient actif (M2-02-saisie.png).
  3. Tap sur « Envoyer » → mon message apparaît (01:21), suivi d'une nouvelle réponse identique à la première : « Bien reçu ! (mode simulation) / Quelques questions… » (M2-03-reponse.png).
  4. Tap sur « 📄 Générer le SPEC » → message d'attente, puis confirmation. Le statut passe à « SPEC prêt » et un bouton « ▶ Valider et lancer la construction » apparaît (M2-04-apres-generer.png).
  5. Tap sur l'onglet « Artefacts » → arborescence (PROGRESS.md, SPEC.md, CLAUDE.md) et aperçu de « docs/SPEC.md » ouvert d'office (M2-05-spec.png).
  6. Défilement jusqu'au titre « SPEC — Projet simulé », qui était à y=701, sous le bas de l'écran visible (M2-06-spec-texte.png).
- Textes exacts :
  - « ⏳ Génération de la SPEC en cours (30–90 s selon le modèle)… »
  - « 📄 SPEC générée (« Projet simulé ») — consulte l'onglet Artefacts, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Statut : « Cadrage » → « SPEC prêt ».
  - Contenu de la SPEC : « Objectif », « Fonctionnalités » (F1, F2), « Hors périmètre ».
- Contrôles sans libellé : aucun.
- Hésitations factuelles :
  - La zone de texte ne fait que 86 px de large, à côté des boutons « Envoyer » et « 📄 Générer le SPEC », sur une seule ligne.
  - La ligne d'infos du projet déborde à droite : la liste « Taille du projet » va jusqu'à x=466 et la liste « Benchmark design » de 486 à 672, donc hors écran.
  - L'onglet « Déploiement » déborde lui aussi (365–476).

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 1 (le tap sur l'étape « ✗ Scaffolding » n'a rien changé de visible, l'élément est seulement devenu actif)
- Étapes :
  1. Tap sur le logo « ⚡ pj-gen » → tableau de bord.
  2. Tap sur la carte « Convertisseur echec » → statut « Échec », boutons « 🔄 Améliorer », « ↻ Réessayer », « ✕ Annuler », et bandeau d'erreur (M3-01-echec.png).
  3. Tap sur l'étape « ✗ Scaffolding 1s » → aucun panneau supplémentaire.
  4. Défilement jusqu'à « Logs » → la cause est affichée (M3-02-cause.png).
  5. Tap sur « ↻ Réessayer » → statut « Construction », « Implémentation T01 », boutons « ⏸ Pause » et « ✕ Annuler » (M3-03-relance.png). Après 3 s : M3-04-progression.png.
  6. Attente d'environ 6 s → statut « Attente déploiement ». La page affiche d'elle-même le contenu de l'onglet Déploiement (M3-05-apres-relance.png).
- Textes exacts :
  - « scaffold: Échec simulé (PJGEN_FAKE_FAIL_ONCE) : la session s’est arrêtée avec des tests rouges. »
  - Logs : « run #14 · Scaffolding · tentative 2 · 1 tours · 4,7k tok · crash », « → Bash npm test », « ✗ 3 tests en échec (simulation) ».
  - Après la relance : « Prêt à déployer — approbation requise », « Le pipeline est terminé et vérifié. Fournis les consignes de déploiement puis approuve pour lancer la session assistée. », « Approuver le déploiement ».
- Contrôles sans libellé : aucun.
- Hésitations factuelles :
  - J'ai dû choisir entre « 🔄 Améliorer » et « ↻ Réessayer », qui sont côte à côte.
  - Les logs se trouvent à y≈1170, sous les 13 puces d'étapes et la liste des tâches.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Écran du haut : il n'y a pas de bouton menu (hamburger). « ⚙ Réglages » est hors écran à droite (M4-01-menu.png).
  2. Balayage horizontal de la page (décalage de 134 px) → « ⚙ Réglages » devient visible (M4-02-menu-defile.png).
  3. Tap sur « ⚙ Réglages » → page « Réglages » (M4-03-reglages.png ; page longue d'environ 4 380 px, capturée en entier dans M4-04-reglages-complet.png).
  4. Balayage vers la gauche, puis tap sur le logo « ⚡ pj-gen » → retour au tableau de bord (M4-05-retour-tableau.png). Carnet de recettes y affiche maintenant « SPEC prêt », et Convertisseur echec « Attente déploiement ».
- Textes exacts :
  - Sur la page Réglages, l'en-tête affiche « reconnexion… » au lieu de « connecté ». Il réaffiche « connecté » environ 2 s après le retour au tableau de bord.
  - « Barrière fermée : aucune mise à jour automatique »
  - « Le serveur est déjà exposé via PJGEN_HOST — ce réglage est sans effet. »
- Contrôles sans libellé :
  - Section « Modèle par étape » : les 17 listes déroulantes (Cadrage, Génération SPEC, Benchmark design, Maquette, Architecture, Découpage, Scaffolding, Implémentation, Finition UX, Durcissement tests, Revue & corrections, Audit de conformité, Contrôle de la demande, Documentation, Vérification finale, Déploiement, Micro-modification, Génération CI, Import de dépôt) apparaissent comme `combobox` sans nom accessible.
  - Section « Caps par étape » : toutes les zones numériques s'appellent seulement « tours max » ou « minutes max », sans le nom de l'étape.
- Hésitations factuelles :
  - Je n'ai trouvé aucun menu replié. Il faut balayer horizontalement pour atteindre « Réglages ».
  - Le retour se fait seulement par le logo, qui est vertical et étroit (31×84 px) ; il n'y a pas de lien « Tableau de bord » nommé.
  - Une fois défilé à droite, l'en-tête est décalé : « ⚙ Réglages » passe à x=494–553 sur la page Réglages.
