# Journal testeur — profil mobile

Émulation : viewport 390×664, agent iPhone, tactile actif. Pas de défilement horizontal de la page (scrollWidth = 390). Les quatre scénarios ont réussi.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (un défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de `http://pjgen-ux-app:4390/` → en-tête « ⚡ pj-gen », pastille « connecté », bouton « ☰ Menu ». En dessous : bandeau « Mode démonstration », titre « Tableau de bord », bloc quota, « Constructions actives (0/2) » avec deux « Emplacement de construction libre », puis « Tous les projets » et « + Nouveau projet ». La première carte commence à y=450 : elle n'est que partiellement visible sans défiler. (M1-01-haut.png)
  2. Défilement vers le bas → les 3 cartes s'affichent, chacune large de 358 px, dans cet ordre (M1-02-defile.png) :
     - Convertisseur echec : badge « Échec », message d'erreur, « → À relancer ».
     - Suivi de plantes : « Attente déploiement », « → Déploiement à approuver ».
     - Carnet de recettes : « Cadrage », « → Votre réponse est attendue ».
- Textes exacts :
  - « Quota des 5 dernières heures : 303,6k jetons consommés » / « remise à zéro à 11:52 »
  - « Échec » / « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » / « → À relancer »
  - « Attente déploiement » / « → Déploiement à approuver »
  - « Cadrage » / « → Votre réponse est attendue »
- Contrôles sans libellé : aucun. Le lien du logo a `href=""` sur le tableau de bord, et `/` sur les autres pages.
- Hésitations : aucune. Sur le premier écran, rien ne montre lequel des 3 projets demande une action : il faut défiler pour voir les cartes.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 5 (clic sur la carte, clic dans la zone de texte, saisie, Envoyer, Générer la spécification)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet, onglet « Cadrage » sélectionné. La bulle de l'IA pose 2 questions, suivies de 2 boutons de suggestion. La zone de texte est à y=796 et le bouton « Générer la spécification » à y=864 : les deux sont sous la ligne de flottaison. La barre d'onglets dépasse à droite (« Déploiement » va de 360 à 463 px). (M2-01-cadrage.png)
  2. Clic dans la zone « Précisions, réponses aux questions… », puis saisie de « Pour moi et ma famille, sur téléphone. Pas de préférence de stack. » (M2-02-saisie.png)
  3. Clic sur « Envoyer » → mon message s'affiche, puis « Chargement… ». Environ 3 s plus tard, réponse de l'IA ; les boutons de suggestion disparaissent.
  4. Clic sur « 📄 Générer la spécification » → « ⏳ Génération de la spécification en cours… » et bouton « Génération en cours… » désactivé. Au bout d'environ 3 s, le statut passe à « Spécification prête ». (M2-03-apres-generation.png)
  5. La SPEC s'insère au-dessus du chat (y=553), alors que la page reste défilée en bas (scrollY=1114). Il faut remonter pour la voir. (M2-04-spec.png, après défilement vers y=500)
- Textes exacts :
  - « C'est noté (mode simulation) : « Pour moi et ma famille, sur téléphone. Pas de préférence de stack. ». » / « J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « 📄 Spécification générée (« Projet simulé ») — relis-la ci-dessus, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - Statut : « Cadrage » → « Spécification prête ». Boutons « ▶ Valider et lancer la construction » (2 occurrences : en-tête et sous la SPEC) et « Ouvrir dans Artefacts ».
- Contrôles sans libellé : aucun.
- Hésitations : la zone de texte n'apparaît qu'après défilement. Après la génération, la SPEC est hors écran, au-dessus de la position courante.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (logo → tableau de bord, carte Convertisseur echec, « Détails techniques », « Relancer l’étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le logo « ⚡ pj-gen » → tableau de bord.
  2. Clic sur la carte « Convertisseur echec » → page du projet, onglet « Construction ». Le badge « Échec » et les boutons « ↻ Relancer l’étape échouée », « Demander une amélioration » et « Abandonner le projet » sont à y=328, donc visibles. L'alerte est à y=492 et dépasse en partie sous la ligne de flottaison. (M3-01-echec.png)
  3. Clic sur « Détails techniques » → « scaffold: 3 tests ne passent pas (échec simulé). » (M3-02-cause.png, défilée à y=300)
  4. Clic sur « Relancer l’étape échouée » → le badge passe à « Construction », le seul bouton d'action restant est « Pause », l'alerte disparaît et l'étape affiche « ● … 0s ». (M3-03-apres-relance.png)
  5. Attente de 3 s → « Étape 9/13 — Revue & corrections », 62 % : l'étape 5 est passée. (M3-04-progression.png)
- Textes exacts :
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Avant la relance : « ✗ Étape 5/13 — Mise en place du projet — échouée », 31 %. Journal : « Mise en place du projet · échouée · tentative 2 · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal » / « ✗ 3 tests ne passent pas (simulation) »
  - Après la relance : « Mise en place du projet · en cours · tentative 3 », puis « Étape 9/13 — Revue & corrections », 62 %.
- Contrôles sans libellé : aucun. Les icônes ✓/✗/○ sont `aria-hidden` et accompagnées d'un texte.
- Hésitations : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (« ☰ Menu », « Réglages », fil d'Ariane « Tableau de bord »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ☰ Menu » depuis la page du projet → le bouton devient « ✕ Menu » (déplié). La navigation contient : Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages, « ⏸ Tout suspendre ». (M4-01-menu.png)
  2. Clic sur « Réglages » → `/settings`, avec le fil d'Ariane « Tableau de bord › Réglages » et le titre « Réglages ». La page est longue (concurrence, modèle, notifications, GitHub, mise à jour, accès réseau local, intégrations, réglages avancés, « Enregistrer »). Capture limitée à l'écran visible. (M4-02-reglages.png)
  3. Clic sur « Tableau de bord » dans le fil d'Ariane → retour à `/`. (M4-03-retour-tableau.png)
- Textes exacts :
  - « Barrière fermée : aucune mise à jour automatique »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (« Envoyer un test » est désactivé)
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case « Exposer pj-gen sur le réseau local » désactivée)
  - « clé requise pour activer » (×2)
- Contrôles sans libellé / anomalies dans l'arbre d'accessibilité :
  - Deux éléments vides (`generic [ref=e546]` et `[ref=e556]`) en tête des cases à cocher context7 et EXA.
  - Dans le groupe replié « Réglages avancés », une vingtaine de groupes d'`option` opus/sonnet/haiku sont exposés sans leur combobox parent.
  - Un `status` vide à côté du bouton « Enregistrer ».
  - Console : 2 messages, aucune erreur ni avertissement.
- Hésitations : aucune. Les retours au tableau de bord possibles sans le navigateur sont le logo, l'entrée « Tableau de bord » du menu et le fil d'Ariane ; j'ai utilisé le fil d'Ariane.
