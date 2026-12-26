# Journal testeur — profil mobile

Émulation constatée : fenêtre de 390×664, user-agent iPhone, tactile activé. Je n'ai pas vu les captures en image. Tout ce qui suit vient de l'arbre d'accessibilité et des positions mesurées dans la page.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de l'adresse de départ → en-tête « ⚡ pj-gen », indicateur « connecté », bouton « ☰ Menu ». Sous l'en-tête, la bannière de démonstration, puis le titre « Tableau de bord », la ligne « Quota des 5 dernières heures : 303,6k consommés » et le bloc « Constructions actives (0/2) » avec 2 « Emplacement de construction libre ». Ensuite la section « Tous les projets », avec « + Nouveau projet » et 3 cartes (M1-01-haut.png).
  2. Défilement jusqu'en bas → la page fait 984 px de haut, défilement maximal de 320 px, aucun débordement horizontal (largeur 390). Les 3 cartes sont visibles (M1-02-defile.png).
- Textes exacts affichés :
  - Convertisseur echec : « Échec », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « → À relancer »
  - Suivi de plantes : « Attente déploiement », « 13/13 · Tâches 3/3 », « 100 % », « → Déploiement à approuver »
  - Carnet de recettes : « Cadrage », « → Votre réponse est attendue »
  - Bannière : « 🧪 Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet avec le titre, la ligne de métadonnées et les listes « Taille du projet » (Produit minimal) et « Étude d’inspiration ». Puis le badge « Cadrage », le bouton « Abandonner le projet » et les onglets Cadrage (sélectionné), Pipeline, Artefacts, Aperçu, Déploiement. Le chat contient la demande initiale et les questions de l'assistant. Viennent ensuite « Gabarit proposé : Produit minimal », deux boutons de suggestion (« Qui sont les utilisateurs cibles ? », « Préférence de stack ? »), la zone de texte, « Envoyer » (désactivé) et « 📄 Générer la spécification » (M2-01-cadrage.png).
  2. Clic dans la zone de texte « Précisions, réponses aux questions… » → elle prend le focus.
  3. Saisie de « Pour moi et ma famille. Pas de préférence de stack, quelque chose de simple. » (M2-02-saisie.png).
  4. Clic sur « Envoyer » → mon message s'affiche à 09:36, suivi de « Chargement… ». Environ 3 s plus tard, la réponse simulée arrive, les deux boutons de suggestion disparaissent et la consommation passe de 4,7k à 9,3k.
  5. Clic sur « 📄 Générer la spécification » → le bouton devient « Génération en cours… » (désactivé), avec le message « ⏳ Génération de la spécification en cours (30 à 90 s)… ». Moins de 5 s plus tard, le badge passe à « Spécification prête » et le bouton « ▶ Valider et lancer la construction » apparaît. Le bloc « ▾ 📄 Spécification générée » s'ouvre au-dessus du chat, avec « Ouvrir dans Artefacts » et la SPEC (« SPEC — Projet simulé », Objectif, Fonctionnalités F1/F2, Hors périmètre). La page a défilé d'elle-même (scrollY = 561) et le titre de la SPEC se trouve à 138 px du haut de la fenêtre (M2-03-spec.png).
- Textes exacts affichés :
  - « C'est noté (mode simulation) : « Pour moi et ma famille. Pas de préférence de stack, quelque chose de simple. ». »
  - « J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « ⏳ Génération de la spécification en cours (30 à 90 s)… »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - « 📄 Spécification générée (« Projet simulé ») — relis-la ci-dessus, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
- Contrôles sans libellé : aucun.
- Hésitations : aucune. La génération a pris moins de 5 s alors que le message annonçait 30 à 90 s.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ☰ Menu » depuis la page du projet → le bouton devient « ✕ Menu » et la navigation s'ouvre : 🏠 Tableau de bord, 🐙 GitHub, 🛠 Dépannage, ⌨ Console, 📊 Statistiques, ⚙ Réglages, « ⏸ Tout suspendre ».
  2. Clic sur « 🏠 Tableau de bord » → tableau de bord.
  3. Clic sur la carte « Convertisseur echec » → badge « Échec », « Gabarit : Produit minimal », puis les boutons « ↻ Relancer l’étape échouée », « 🔄 Demander une amélioration » et « Abandonner le projet ». Un encadré d'alerte suit, puis le repli « ▸ ⚡ Micro-modification en direct ». L'onglet Pipeline est sélectionné et indique « ✗ Étape 5/13 — Mise en place du projet — échouée », 31 %. Les étapes 1 à 4 sont marquées ✓, la 5 ✗, les suivantes ○ (désactivées). On voit aussi les tâches T01 à T03 et le journal (M3-01-echec.png).
  4. Clic sur « Détails techniques » dans l'alerte → il affiche « scaffold: 3 tests ne passent pas (échec simulé). » (M3-02-cause.png).
  5. Clic sur « ↻ Relancer l’étape échouée » → le badge passe tout de suite à « Construction », un seul bouton « ⏸ Pause » remplace les autres et l'alerte disparaît. Environ 8 s plus tard, on en est à « Étape 8/13 — Renforcement des tests », 54 % (M3-03-apres-relance.png). Environ 17 s après le clic, le badge indique « Attente déploiement » et le bouton « Approuver le déploiement → » apparaît, avec 100 % (M3-04-termine.png).
- Textes exacts affichés :
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Journal avant la relance : « Mise en place du projet · échouée · tentative 2 · 1 échanges · Consommation : 4,7k · arrêt anormal »
  - Journal juste après la relance : « Mise en place du projet · en cours · tentative 1 · 0 échanges · Consommation : — ». La bulle d'aide de « — » dit « Aucune donnée de consommation (exécutions antérieures à cette version) ».
  - Fin : « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal à la fin : « Documentation · réussie · tentative 1 · 3 échanges »
- Contrôles sans libellé : aucun. À la fin, « Vérification finale » est marquée ✓ mais reste un bouton désactivé, alors que les autres étapes terminées sont des boutons actifs.
- Hésitations : aucune pour le chemin. Le compteur affichait « tentative 2 » avant la relance et « tentative 1 » juste après.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0 (le bouton « précédent » du navigateur n'a pas été utilisé)
- Étapes :
  1. Clic sur « ☰ Menu » depuis la page Convertisseur echec → menu ouvert, avec les mêmes 6 liens et « ⏸ Tout suspendre » (M4-01-menu.png).
  2. Clic sur « ⚙ Réglages » → page `/settings`, avec en haut un fil d'Ariane « Tableau de bord › Réglages » et le titre « Réglages ». Elle contient des réglages numériques et des cases à cocher, puis les sections Notifications, GitHub, « Mise à jour de pj-gen », « Accès réseau local », « Intégrations optionnelles » et le repli « Réglages avancés ». Le bouton « Enregistrer » est en bas (M4-02-reglages.png).
  3. Clic sur le lien « Tableau de bord » du fil d'Ariane → retour au tableau de bord. Les cartes indiquent maintenant : Convertisseur echec « Attente déploiement / → Déploiement à approuver », Suivi de plantes « Attente déploiement », Carnet de recettes « Spécification prête / → Spécification à valider » (M4-03-retour-tableau.png).
- Textes exacts affichés :
  - « Barrière fermée : aucune mise à jour automatique »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (à côté de « Envoyer un test », désactivé)
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (la case « Exposer pj-gen sur le réseau local » est désactivée)
  - « clé requise pour activer » (deux fois, pour context7 et EXA)
- Contrôles sans libellé :
  - Dans le repli « Réglages avancés » fermé, l'arbre expose une soixantaine d'éléments `option` (opus/sonnet/haiku) sans liste déroulante parente ni libellé.
  - Un élément `status` vide se trouve à côté de « Enregistrer ».
  - Les cases d'intégration context7 et EXA contiennent chacune un élément générique vide (e563 et e573) ; les cases elles-mêmes ont un libellé.
- Hésitations : aucune. Le retour au tableau de bord est possible de trois façons : le fil d'Ariane, le logo « ⚡ pj-gen » et le menu.

Console : 2 messages, aucune erreur ni aucun avertissement.
