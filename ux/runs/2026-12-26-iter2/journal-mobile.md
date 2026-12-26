# Journal testeur — profil mobile

Fenêtre 390×844 (réglée avec `browser_resize`). Départ : http://pjgen-ux-app:4390/. Les captures sont dans `/out/`.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de l'adresse de départ → tableau de bord (`M1-01-haut.png`). En-tête : « ⚡ pj-gen », pastille « connecté », bouton « ☰ Menu ». Ensuite, dans l'ordre : le bandeau de quota, « Constructions actives (0/2) » avec deux blocs « Emplacement de construction libre », puis « Tous les projets » avec le bouton « + Nouveau projet » et 3 cartes.
  2. Défilement jusqu'en bas → la page fait 920 px de haut, la position n'a bougé que de 76 px (`M1-02-defile.png`). Il n'y a pas de défilement horizontal (largeur 390).
- Position des cartes sans défiler : la carte Convertisseur echec occupe 385→586 px, Suivi de plantes 598→759 px, et Carnet de recettes commence à 770 px. Sa ligne « → Votre réponse est attendue » (863 px) n'est visible qu'après défilement.
- Textes exacts :
  - Quota : « Quota des 5 dernières heures : 303,6k jetons », « remise à zéro à 03:41 », bouton « ✂ Réserver du quota ».
  - Convertisseur echec : badge « Échec », « Mise en place du projet », « Consommation (jetons): 37,2k », « Tâches: 0/3 », « 0% », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « → À relancer ».
  - Suivi de plantes : badge « Attente déploiement », « Tâches: 3/3 », « 100% », « → Déploiement à approuver ».
  - Carnet de recettes : badge « Cadrage », « Consommation (jetons): 4,7k », « → Votre réponse est attendue ».
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 4 (clic sur la carte, saisie, Envoyer, Générer la spécification)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet, onglet « Cadrage » sélectionné. Le fil montre la demande initiale puis la réponse de l'assistant avec ses questions. Sous le fil : « Gabarit proposé : Produit minimal », deux boutons de questions, la zone de texte, « Envoyer » (désactivé) et « 📄 Générer la spécification ». Le bloc « 🔐 Accès & secrets » est plus bas (`M2-01-cadrage.png`).
  2. Saisie dans la zone « Précisions, réponses aux questions… » → texte saisi, « Envoyer » devient actif (`M2-02-saisie.png`). La zone (707→765 px) et les boutons (773→807 px) restent dans l'écran. Le clavier virtuel n'est pas simulé en mode headless.
  3. Clic sur « Envoyer » → mon message apparaît, puis « Chargement… », puis après moins de 3 s l'assistant renvoie exactement le même message. Un bandeau s'affiche et les deux boutons de questions passent à l'état « ✓… (déjà répondu) » (`M2-03-reponse.png`).
  4. Clic sur « 📄 Générer la spécification » → le bouton devient « Génération en cours… » (désactivé). Moins de 5 s plus tard, le badge passe à « Spécification prête », un bouton « ▶ Valider et lancer la construction » apparaît, et la SPEC s'affiche, dépliée, en haut de l'onglet. La page a défilé seule : le titre de la SPEC est à 138 px (`M2-04-spec.png`).
- Textes exacts :
  - « Bien reçu ! (mode simulation) » / « Quelques questions pour cadrer le projet : » / « Quand tu es prêt, clique sur **Générer le SPEC**. »
  - « L’assistant a reposé les mêmes questions : précise ta réponse, ou génère la spécification si tu as tout dit. »
  - « ⏳ Génération de la SPEC en cours (30–90 s selon le modèle)… »
  - « ▾ 📄 Spécification générée », bouton « Ouvrir dans Artefacts », « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - Contenu de la SPEC : « SPEC — Projet simulé », « Objectif », « Fonctionnalités » (F1, F2), « Hors périmètre ».
  - « 📄 SPEC générée (« Projet simulé ») — consulte l'onglet Artefacts, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
- Contrôles sans libellé : aucun.
- Hésitations : le message de l'assistant dit « Générer le SPEC », mais le bouton s'appelle « 📄 Générer la spécification ». Après ma réponse, l'assistant a reposé les mêmes questions mot pour mot.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (logo, carte, Détails techniques, Relancer)
- Retours arrière / impasses : 0 (le retour au tableau de bord s'est fait par le logo)
- Étapes :
  1. Clic sur le logo « ⚡ pj-gen » → tableau de bord.
  2. Clic sur la carte « Convertisseur echec » → page du projet, onglet « Pipeline » sélectionné (`M3-01-echec.png`). On y voit le badge « Échec », les boutons « ↻ Relancer l’étape échouée », « 🔄 Demander une amélioration » et « Abandonner le projet », un bloc d'alerte, les 13 étapes de la pipeline (✓×4, ✗ pour Mise en place du projet, ○ pour les suivantes), les tâches et le journal.
  3. Clic sur « Détails techniques » → affiche « scaffold: 3 tests ne passent pas (échec simulé). » (`M3-02-cause.png`).
  4. Clic sur « ↻ Relancer l’étape échouée » → le badge passe tout de suite à « Construction », le bouton « ⏸ Pause » apparaît et l'alerte disparaît. Après 3 s : « Étape 6/13 — Implémentation (2/3 tâches) », « 38 % », Mise en place du projet ✓, T01 et T02 ✓, T03 ● (`M3-03-apres-relance.png`).
- Textes exacts :
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - « Étape 5/13 — Mise en place du projet », « 31 % ».
  - Journal avant relance : « Mise en place du projet · échouée · tentative 2 · 1 tours · 4,7k jetons · arrêt anormal · n° 14 », « ✗ 3 tests en échec (simulation) ».
  - Journal après relance : « Mise en place du projet · en cours · tentative 1 · 0 tours · — jetons · n° 20 », puis « Implémentation T03 · en cours · tentative 1 · 0 tours · … n° 23 ».
- Contrôles sans libellé : aucun. Les icônes d'état ✓/✗/○ sont `aria-hidden`, et les boutons d'étape ont pour nom le seul titre de l'étape et sa durée.
- Hésitations : le journal indiquait « tentative 2 » avant la relance et « tentative 1 » après. L'en-tête du projet est différent selon l'état : en échec, il affiche un résumé de gabarit « Produit minimal » à la place des menus « Taille du projet » / « Étude d’inspiration » qu'on voit sur Carnet de recettes.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (Menu, Réglages, logo)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ☰ Menu » (en haut à droite) → le bouton devient « ✕ Menu » et un bloc de navigation s'ouvre avec « 🏠 Tableau de bord », « 🐙 GitHub », « 🛠 Dépannage », « ⌨ Console », « 📊 Statistiques », « ⚙ Réglages » et le bouton « ⏸ Tout suspendre » (`M4-01-menu.png`).
  2. Clic sur « ⚙ Réglages » → page « Réglages » (/settings), qui est longue. Sections : générales, « Notifications », « GitHub », « Mise à jour de pj-gen », « Accès réseau local », « Intégrations optionnelles », « Modèle par étape », « Limites par étape (tours / minutes) », puis le bouton « Enregistrer » tout en bas (`M4-02-reglages.png`, partie visible seulement). Le menu se referme. La pastille « connecté » n'est plus dans l'en-tête sur cette page.
  3. Clic sur le logo « ⚡ pj-gen » → retour au tableau de bord, titre « Tableau de bord » (`M4-03-retour-tableau.png`). La pastille « connecté » est revenue.
- Textes exacts :
  - « Barrière fermée : aucune mise à jour automatique »
  - « ⚠ Build en cours (Convertisseur echec) : il sera coupé par le redémarrage. »
  - « Le serveur est déjà exposé via PJGEN_HOST — ce réglage est sans effet. » (la case « Exposer pj-gen sur le réseau local » est désactivée)
  - « ⚠️ Aucune authentification : n'active ceci que sur un réseau de confiance — tout appareil du réseau pourra piloter pj-gen. »
  - Bouton « Envoyer un test » désactivé dans Notifications.
- Contrôles sans libellé : 2 champs mot de passe dans « Intégrations optionnelles ». Ils n'ont qu'un placeholder « Coller la clé… », sans `label` ni `aria-label`.
- Hésitations : le retour au tableau de bord n'a pas de lien nommé dans la page Réglages. J'ai utilisé le logo, dont le nom accessible est « pj-gen — Tableau de bord ». L'entrée « 🏠 Tableau de bord » du menu permet aussi d'y revenir, je ne l'ai pas cliquée. La console du navigateur ne contient aucune erreur ni aucun avertissement.
