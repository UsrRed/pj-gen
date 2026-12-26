# Journal testeur — profil mobile

Émulation : fenêtre 390 × 664 px, agent utilisateur iPhone (iOS 15, Safari). Aucun débordement horizontal mesuré (scrollWidth = 390).

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (un défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de http://pjgen-ux-app:4390/ → en-tête « pj-gen », pastille « connecté », bouton « ☰ Menu ». En dessous : le bandeau du mode démonstration, le titre « Tableau de bord », la ligne du quota, « Constructions actives (0/2) » avec deux « Emplacement de construction libre », puis « Tous les projets » et « + Nouveau projet » (capture `/out/M1-01-haut.png`). La première carte projet commence à 506 px, donc seul son haut se voit dans le premier écran (664 px). « Tous les projets » est à 466 px.
  2. Défilement de 600 px (s'arrête à 450, hauteur de page 1114 px) → les trois cartes sont visibles (capture `/out/M1-02-defile.png`). Ordre : Convertisseur echec (506–752 px), Suivi de plantes (764–940), Carnet de recettes (952–1090).
- Textes exacts affichés :
  - Convertisseur echec : badge « Échec », « Mise en place du projet », « Consommation : 37,2k jetons », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « → À relancer »
  - Suivi de plantes : badge « Attente déploiement », « 13/13 · Tâches 3/3 », « 100 % », « → Déploiement à approuver »
  - Carnet de recettes : badge « Cadrage », « Consommation : 4,7k jetons », « → Ta réponse est attendue »
  - Quota : « Quota des 5 dernières heures : 303,6k jetons consommés », « remise à zéro à 12:23 », bouton « Mettre du quota de côté »
- Contrôles sans libellé repérés : aucun
- Hésitations factuelles : aucun projet ne se voit en entier sans défiler. Dans le premier écran, le quota et les deux emplacements libres passent avant la liste des projets.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 4 (clic sur la carte, saisie, Envoyer, Générer la spécification)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet : titre, badge « Cadrage », « Taille : Produit minimal », un menu « Autres actions ▾ », les onglets Cadrage / Construction / Artefacts / Aperçu / Déploiement, le fil de discussion, la « Taille proposée », deux boutons de suggestion, la zone de texte, « Envoyer » (grisé) et « Générer la spécification » (capture `/out/M2-01-cadrage.png`). La zone de texte est à 836–894 px, sous le bas de l'écran (664 px).
  2. Saisie « Utilisateurs : moi et ma famille. Pas de préférence de stack, quelque chose de simple. » → capture `/out/M2-02-saisie.png`. Clavier virtuel non émulé.
  3. Clic sur « Envoyer » → mon message apparaît dans le fil avec l'heure 10:23, puis « Chargement… ». Après 3 s, la réponse arrive et les boutons de suggestion disparaissent. La consommation passe de 4,7k à 9,3k jetons.
  4. Clic sur « Générer la spécification » → le bouton devient « Génération en cours… » (grisé) et le message « ⏳ Génération de la spécification en cours… » s'affiche. Après environ 3 s, le badge passe à « Spécification prête » et un bloc « Spécification générée » apparaît en haut de l'onglet. Son titre « SPEC — Projet simulé » se trouve à 317 px, la page ayant défilé seule jusqu'à 221 px (capture `/out/M2-03-spec.png`).
- Textes exacts affichés :
  - « Bien reçu ! (mode simulation) » / « Quelques questions pour cadrer le projet : » / « Qui sont les utilisateurs cibles ? » / « As-tu une préférence de stack ? » / « Quand tu es prêt, clique sur Générer la spécification. »
  - « C'est noté (mode simulation) : « Utilisateurs : moi et ma famille. Pas de préférence de stack, quelque chose de simple. ». » / « J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « ⏳ Génération de la spécification en cours… »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - Dans le fil : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Contenu de la SPEC : « Objectif » / « Projet de démonstration (mode simulation, aucun appel réel). » / « F1: fonctionnalité principale — critère: ça marche. » / « F2: sortie utilisateur claire. » / « Hors périmètre » / « Tout le reste. »
  - Boutons : « Valider et lancer la construction », « Ouvrir dans Artefacts »
- Contrôles sans libellé repérés : aucun. Le titre du bloc SPEC est un bouton « ▾Spécification générée » placé dans un heading de niveau 2.
- Hésitations factuelles : la zone de texte n'est pas visible à l'arrivée, il faut descendre pour la trouver.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (clic sur le logo pour revenir au tableau de bord, clic sur la carte, Détails techniques, Relancer)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le logo « pj-gen » → tableau de bord.
  2. Clic sur la carte « Convertisseur echec » → page du projet avec le badge « Échec » et les boutons « ↻ Relancer l’étape échouée », « Demander une amélioration » et « Autres actions ». En dessous : une alerte, l'onglet Construction sélectionné, la frise des 13 étapes (l'étape 5 marquée ✗), les tâches T01–T03 grisées et le journal (capture `/out/M3-01-echec.png`).
  3. Clic sur « Détails techniques » dans l'alerte → le texte « scaffold: 3 tests ne passent pas (échec simulé). » s'affiche (capture `/out/M3-02-cause.png`).
  4. Clic sur « Relancer l’étape échouée » → le badge devient « Construction », « Implémentation T01 » s'affiche et le bouton devient « Pause ». L'étape 5 passe à ✓ et l'étape 6 est en cours (●). Le journal indique « ✓ Tous les tests passent (simulation) » (capture `/out/M3-03-apres-relance.png`).
- Textes exacts affichés :
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - « ✗ Étape 5/13 — Mise en place du projet — échouée » / « 31 % »
  - Journal avant la relance : « Mise en place du projet · échouée · 2e essai · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal » / « ● Analyse de la consigne (simulation) » / « ✗ 3 tests ne passent pas (simulation) »
  - Après la relance : « Étape 6/13 — Implémentation (0/3 tâches) » / « 38 % » / « Implémentation T01 · en cours » / « ✓ Tous les tests passent (simulation) »
  - Aucun message de confirmation séparé : seul l'état de la page change.
- Contrôles sans libellé repérés : aucun
- Hésitations factuelles : aucune. Le bouton de relance est en haut de la page, visible dès l'arrivée.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (Menu, Réglages, fil d'Ariane « Tableau de bord »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ☰ Menu » (depuis la page Convertisseur echec) → le bouton devient « ✕ Menu » (déplié). La navigation affiche : Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages, ainsi qu'un bouton « Tout suspendre » (capture `/out/M4-01-menu.png`).
  2. Clic sur « Réglages » → page `/settings` avec le fil d'Ariane « Tableau de bord › Réglages », le titre « Réglages » et les sections générales, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles et Réglages avancés (repliés), puis un bouton « Enregistrer » (capture `/out/M4-02-reglages.png`). Le menu s'est refermé tout seul (« ☰ Menu »).
  3. Clic sur « Tableau de bord » dans le fil d'Ariane → retour au tableau de bord (capture `/out/M4-03-retour-tableau.png`). Il affiche « Constructions actives (0/2) », bien que la relance de M3 date d'environ 20 s.
- Textes exacts affichés :
  - « Aucune modification en attente » (zone de statut près d'« Enregistrer »)
  - « Barrière fermée : aucune mise à jour automatique »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (à côté d'« Envoyer un test », grisé)
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case « Exposer pj-gen sur le réseau local » grisée)
  - « clé requise pour activer » (sous context7 et EXA)
  - Tableau de bord au retour : « Quota des 5 dernières heures : 442,8k jetons consommés », « remise à zéro à 12:24 »
- Contrôles sans libellé repérés : deux éléments vides dans les cases des intégrations (ref e524 et e534, sans texte). Les cases elles-mêmes ont un libellé (« context7 — documentation à jour des bibliothèques… », « EXA — recherche web… »).
- Hésitations factuelles : aucune. Trois chemins mènent au tableau de bord : le logo, le lien du menu et le fil d'Ariane.
