J'ai réussi les quatre scénarios mobiles (viewport 390×844), sans impasse ni retour arrière. Les captures sont dans `/out/`.

# Journal testeur — profil mobile

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. J'ouvre http://pjgen-ux-app:4390/ → l'en-tête affiche le logo « pj-gen », un indicateur « connecté » et un bouton « ☰ Menu ». Sous l'en-tête : le bandeau « Mode démonstration », puis le titre « Tableau de bord », le quota, « Constructions actives (0/2) » et « Tous les projets » avec ses trois cartes. Les cartes occupent la hauteur 252 à 836 px, donc les trois sont visibles sans défiler (`M1-01-tableau.png`).
  2. Je défile jusqu'en bas (page de 1062 px, défilement de 218 px, aucun débordement horizontal) → `M1-02-defile.png`.
- Textes exacts :
  - Bandeau : « Mode démonstration : aucune IA n'est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
  - Quota : « Quota des 5 dernières heures : 303,6k jetons consommés », « remise à zéro à 12:40 », bouton « Réserver du quota »
  - « Constructions actives (0/2) » / « Aucune construction en cours. »
  - Carte Convertisseur echec : badge « Échec », « Mise en place du projet », « Consommation : 37,2k jetons », « Étape 5/13 · Tâches 0/3 », « 31 % », « → À relancer »
  - Carte Suivi de plantes : badge « Attente déploiement », « 13/13 · Tâches 3/3 », « 100 % », « → Déploiement à approuver »
  - Carte Carnet de recettes : badge « Cadrage », « Consommation : 4,7k jetons », « → Ta réponse est attendue »
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Je clique sur la carte « Carnet de recettes » → onglet « Cadrage » sélectionné. On voit la demande initiale, la réponse simulée avec deux questions, la ligne « Taille proposée : Produit minimal », deux boutons de suggestion, une zone de texte et les boutons « Envoyer » (désactivé) et « Générer la spécification ». La zone de texte est visible sans défiler, à 705–763 px (`M2-01-cadrage.png`).
  2. Je saisis « Pour moi et ma famille. Pas de préférence de technologie, quelque chose de simple. » → `M2-02-saisie.png`.
  3. Je clique sur « Envoyer » → mon message apparaît, puis « Chargement… », puis la réponse au bout d'environ 3 s. Les boutons de suggestion disparaissent.
  4. Je clique sur « Générer la spécification » → « ⏳ Génération de la spécification en cours… » s'affiche et le bouton devient « Génération en cours… » (désactivé). Environ 3 s plus tard, le badge passe à « Spécification prête » et la section « Spécification générée » s'affiche sous les onglets, en haut de l'écran (à 350 px), sans défiler (`M2-03-spec.png`).
- Textes exacts :
  - « C'est noté (mode simulation) : « Pour moi et ma famille. … » ». « J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant. »
  - SPEC : « Spécification — Projet simulé », avec les sections Objectif, Fonctionnalités (F1, F2) et Hors périmètre. Boutons « Valider et lancer la construction » et « Ouvrir dans Artefacts ».
  - Dans le chat : « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 5 (clic logo, clic carte, ouverture des « Détails techniques », clic « Relancer l'étape échouée », retour au tableau de bord pendant M4 pour constater l'état final)
- Retours arrière / impasses : 0
- Étapes :
  1. Je clique sur le logo « pj-gen » → retour au tableau de bord.
  2. Je clique sur la carte « Convertisseur echec » → badge « Échec ». Le bouton principal « ↻ Relancer l'étape échouée » est en tête, avec « Demander une amélioration » et « Autres actions ». Une alerte d'échec s'affiche au-dessus des onglets et l'onglet « Construction » est sélectionné (`M3-01-echec.png`).
  3. J'ouvre « Détails techniques » dans l'alerte → « scaffold: 3 tests ne passent pas (échec simulé). » (`M3-02-cause.png`).
  4. Je clique sur « Relancer l'étape échouée » → le badge passe à « Construction » et un message de statut s'affiche. On lit « Étape 6/13 — Implémentation (0/3 tâches) » et « 38 % ». Le journal affiche « ✓ Tous les tests passent (simulation) » (`M3-03-relance.png`).
  5. Je constate l'état final sur le tableau de bord, pendant M4 : la carte affiche « Attente déploiement », « 13/13 · Tâches 3/3 », « 100 % » et « → Déploiement à approuver ».
- Textes exacts :
  - Alerte : « L'étape « Mise en place du projet » a échoué », « 3 tests ne passent pas (échec simulé). », « Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. »
  - Pipeline : « ✗ Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 2e essai · 1 échange avec l'IA · Consommation : 4,7k jetons · arrêt anormal », « ✗ 3 tests ne passent pas (simulation) »
  - Après relance : « Relance prise en compte : l'étape « Mise en place du projet » repart. » Le bouton devient « Suspendre ».
- Contrôles sans libellé : aucun. Les tâches T02 et T03 portent l'étiquette « En attente de » suivie seulement du texte « ⤺ T01 ».
- Hésitations : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Depuis la page du projet, je clique sur « ☰ Menu » → le bouton devient « ✕ Menu » (déplié). Une navigation s'ouvre avec Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages et le bouton « Tout suspendre » (`M4-01-menu.png`).
  2. Je clique sur « Réglages » → page `/settings` avec le fil d'Ariane « Tableau de bord › Réglages » et le titre « Réglages ». Le menu se referme (`M4-02-reglages.png`).
  3. Je clique sur le lien « Tableau de bord » du fil d'Ariane → retour au tableau de bord (`M4-03-retour.png`).
- Textes exacts :
  - En bas des réglages : « Aucune modification en attente » et le bouton « Enregistrer »
  - Notifications : « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - Mise à jour : « Barrière fermée : aucune mise à jour automatique » et « Construction en cours (Convertisseur echec) : elle sera coupée par le redémarrage. » Ce texte était affiché alors que la construction était à ce moment-là en cours, puis terminée juste après.
  - Accès réseau local : « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » La case est désactivée.
  - Intégrations : « clé requise pour activer », à côté de chaque clé API.
- Contrôles sans libellé : les blocs context7 et EXA contiennent chacun un élément générique vide (ref e506 et e516) placé juste avant la case à cocher. Les cases elles-mêmes ont un libellé.
- Hésitations : aucune. La console n'affiche ni erreur ni avertissement.
