# Journal testeur — profil mobile

Fenêtre 390×844 (émulation téléphone). Toutes les captures sont en vue d'écran, aucune en `fullPage`.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (un défilement jusqu'en bas)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de http://pjgen-ux-app:4390/ → en-tête avec « ⚡ pj-gen », « connecté » et le bouton « ☰ Menu ». En dessous : le bandeau « Mode démonstration », le titre « Tableau de bord », le quota, la section « Constructions actives (0/2) » avec 2 emplacements libres, puis « Tous les projets » et le bouton « + Nouveau projet ». La 1re carte (Convertisseur echec) commence à y=450 et dépasse le bas de l'écran. La carte Carnet de recettes (y=834) est sous le bas de l'écran. (M1-01-haut.png)
  2. Défilement en bas (page de 984 px, pas de défilement horizontal) → les 3 cartes sont visibles. (M1-02-defile.png)
- Textes exacts affichés :
  - Bandeau : « 🧪 Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
  - Quota : « Quota des 5 dernières heures : 303,6k consommés · remise à zéro à 04:00 · ✂ Réserver du quota »
  - Convertisseur echec : badge « Échec » ; « Mise en place du projet » ; « Étape 5/13 · Tâches 0/3 » ; « 31 % » ; « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » ; « → À relancer »
  - Suivi de plantes : badge « Attente déploiement » ; « 13/13 · Tâches 3/3 » ; « 100 % » ; « → Déploiement à approuver »
  - Carnet de recettes : badge « Cadrage » ; « → Votre réponse est attendue »
- Contrôles sans libellé : aucun contrôle interactif sans nom. L'indicateur « connecté » est un élément générique dont le nom vient d'un attribut `title`.
- Hésitations : aucune. Les cartes sont triées échec → déploiement → cadrage, donc le projet qui attend ma réponse est la dernière carte, sous le bas de l'écran au chargement.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 5 (clic sur la carte, clic dans la zone de texte, saisie, Envoyer, Générer la spécification)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet, ouverte directement défilée d'environ 283 px. On voit l'onglet « Cadrage » sélectionné et le fil de discussion : ma demande de départ, puis la réponse « Bien reçu ! (mode simulation) » avec 2 questions. Au-dessus du fil : les onglets sur 2 lignes (Cadrage, Pipeline, Artefacts, Aperçu / Déploiement), les listes déroulantes « Taille du projet » et « Étude d’inspiration », et le bouton « Abandonner le projet ». (M2-01-cadrage.png)
  2. Clic dans la zone de texte « Précisions, réponses aux questions… », puis saisie de « Pour moi et ma famille, sur téléphone. Pas de préférence de stack. » → texte saisi. Sont aussi visibles deux suggestions de réponse (« Qui sont les utilisateurs cibles ? », « Préférence de stack ? ») et les boutons « Envoyer » et « 📄 Générer la spécification ». (M2-02-saisie.png)
  3. Clic sur « Envoyer » → mon message s'ajoute au fil et « Chargement… » s'affiche. Environ 3 s plus tard, la réponse arrive et les deux suggestions disparaissent. (M2-03-reponse.png)
  4. Clic sur « 📄 Générer la spécification » → le message « ⏳ Génération de la spécification en cours (30 à 90 s)… » s'affiche et le bouton devient « Génération en cours… » (désactivé). En moins de 3 s, le badge passe à « Spécification prête », un bouton « ▶ Valider et lancer la construction » apparaît en haut, et un bloc « ▾ 📄 Spécification générée » s'ouvre. (M2-04-apres-generer.png)
  5. La SPEC est déjà à l'écran (titre à y=138, page défilée de 561 px) et j'ai fait une capture. À ce moment-là, le bouton « Valider et lancer la construction » est au-dessus du haut de l'écran. (M2-05-spec.png)
- Textes exacts affichés :
  - « C'est noté (mode simulation) : « Pour moi et ma famille, sur téléphone. Pas de préférence de stack. ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « ⏳ Génération de la spécification en cours (30 à 90 s)… »
  - Badge : « Spécification prête »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - SPEC : « SPEC — Projet simulé » / « Objectif » / « Projet de démonstration (mode simulation, aucun appel réel). » / « Fonctionnalités » : « F1: fonctionnalité principale — critère: ça marche. », « F2: sortie utilisateur claire. » / « Hors périmètre » : « Tout le reste. »
  - Dans le fil : « 📄 Spécification générée (« Projet simulé ») — relis-la ci-dessus, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
- Contrôles sans libellé : aucun. La zone de texte a pour seul nom accessible « Précisions, réponses aux questions… », qui ressemble à un texte indicatif (placeholder).
- Hésitations : le défilement automatique à l'ouverture de la page a caché le titre du projet et le badge d'état. Le « clavier » ne s'affiche pas en mode headless : la capture de saisie montre seulement la zone de texte remplie.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (clic sur le logo pour revenir au tableau de bord, clic sur la carte, clic sur « Détails techniques », clic sur « Relancer »)
- Retours arrière / impasses : 0. Ma 1re tentative de clic sur « Relancer » a échoué à cause d'une référence d'élément périmée (problème de l'outil, pas de l'interface) ; j'ai refait le clic.
- Étapes :
  1. Clic sur le logo « ⚡ pj-gen » → tableau de bord.
  2. Clic sur la carte « Convertisseur echec » → page du projet, cette fois sans défilement automatique, onglet « Pipeline » sélectionné. Visibles à l'écran : le badge « Échec », les boutons « ↻ Relancer l’étape échouée », « 🔄 Demander une amélioration » et « Abandonner le projet », et un encadré d'alerte (y=470 à 626). (M3-01-echec.png)
  3. Clic sur « Détails techniques » dans l'alerte → affiche « scaffold: 3 tests ne passent pas (échec simulé). » (M3-02-cause.png)
  4. Clic sur « ↻ Relancer l’étape échouée » → le badge passe à « Construction », l'alerte disparaît et un bouton « ⏸ Pause » apparaît. 3 s plus tard : « Étape 7/13 — Finition de l’interface », 46 %. (M3-03-relance.png)
  5. Attente du texte « Attente déploiement » (moins de 10 s) → badge « Attente déploiement », bouton « 🔄 Demander une amélioration ». (M3-04-termine.png)
- Textes exacts affichés :
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Pipeline avant la relance : « ✗ Étape 5/13 — Mise en place du projet — échouée » ; 31 %
  - Journal : « Mise en place du projet · échouée · tentative 2 · 1 échanges · Consommation : 4,7k · arrêt anormal » ; « ● Analyse de la consigne (simulation) » ; « ✗ 3 tests ne passent pas (simulation) » ; « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - Après la relance : « Construction », « Étape 5/13 — Mise en place du projet », puis « Étape 7/13 — Finition de l’interface » (46 %), puis « Attente déploiement »
  - Pendant la relance, le journal affichait encore « ✗ 3 tests ne passent pas (simulation) ».
- Contrôles sans libellé : aucun. Les icônes d'étape (✓ ✗ ○ ●) sont marquées `aria-hidden` ; l'état de chaque étape ne figure pas dans le nom de son bouton (par exemple « Mise en place du projet 1s »).
- Hésitations : aucune. La page fait 1927 px de haut ; l'alerte et le bouton « Relancer » sont visibles sans défiler.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (ouverture du menu, clic sur Réglages, clic sur le fil d'Ariane « Tableau de bord »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ☰ Menu » → le bouton devient « ✕ Menu » et un menu s'ouvre avec : « 🏠 Tableau de bord », « 🐙 GitHub », « 🛠 Dépannage », « ⌨ Console », « 📊 Statistiques », « ⚙ Réglages » et le bouton « ⏸ Tout suspendre ». (M4-01-menu.png)
  2. Clic sur « ⚙ Réglages » → page /settings avec le fil d'Ariane « Tableau de bord › Réglages », le titre « Réglages », puis les sections (paramètres de construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés repliés) et le bouton « Enregistrer » en bas. La console ne montre aucune erreur ni avertissement. (M4-02-reglages.png)
  3. Clic sur le lien « Tableau de bord » du fil d'Ariane → retour à « / ». (M4-03-retour-tableau.png)
- Textes exacts affichés :
  - « Barrière fermée : aucune mise à jour automatique »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
  - « clé requise pour activer » (deux fois, pour context7 et EXA)
- Contrôles sans libellé : dans « Intégrations optionnelles », deux éléments génériques vides (e548, e558) sont placés à côté des cases à cocher context7 et EXA ; les cases elles-mêmes ont un nom. Il y a aussi une zone `status` vide à côté de « Enregistrer ». Les menus déroulants des « Réglages avancés » (repliés) apparaissent dans l'arbre comme une suite d'options sans nom de liste déroulante visible à la profondeur lue.
- Hésitations : aucune. Il existe trois chemins pour revenir au tableau de bord : le logo, l'entrée « 🏠 Tableau de bord » du menu et le fil d'Ariane.

Captures enregistrées dans `/out/` : M1-01-haut, M1-02-defile, M2-01-cadrage, M2-02-saisie, M2-03-reponse, M2-04-apres-generer, M2-05-spec, M3-01-echec, M3-02-cause, M3-03-relance, M3-04-termine, M4-01-menu, M4-02-reglages, M4-03-retour-tableau.
