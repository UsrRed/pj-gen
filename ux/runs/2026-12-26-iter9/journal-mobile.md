# Journal testeur — profil mobile

Viewport émulé : 390×844, agent utilisateur iPhone (iOS 17). Pas de débordement horizontal sur le tableau de bord (largeur de défilement 390). L'outil enregistre les captures dans `/out/` sans me les montrer : ce journal s'appuie donc sur l'arbre d'accessibilité, le DOM et les positions mesurées.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de `http://pjgen-ux-app:4390/` → En-tête : « pj-gen », un point « connecté », un bouton « Menu ». Puis le bandeau « Mode démonstration », le titre « Tableau de bord », un lien « Aucune construction en cours · quota : 303,6k jetons consommés », le bouton « Nouveau projet », le quota avec « remise à zéro à 16:27 » et « Réserver du quota pour plus tard ». Viennent ensuite la région « Constructions actives (0/2) » et la région « Tous les projets » avec 3 cartes (`/out/M1-01-haut.png`).
  2. Défilement de 600 px (la page fait 1244 px, elle s'est arrêtée à scrollY=400) → les cartes des projets apparaissent (`/out/M1-02-defile.png`).
- Textes exacts affichés :
  - Convertisseur echec : « Statut : Échec », « Mise en place du projet », « Consommation : 37,2k jetons », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer »
  - Suivi de plantes : « Statut : Attente déploiement », « 13/13 · Tâches 3/3 », « 100 % », « Déploiement à approuver »
  - Carnet de recettes : « Statut : Cadrage », « Consommation : 4,7k jetons », « Ta réponse est attendue »
  - « Aucune construction en cours.Une spécification validée rejoint la file et démarre ici. » (les deux phrases sont collées, sans espace, dans le texte accessible)
- Contrôles sans libellé : aucun. L'indicateur « connecté » est un élément générique qui ne porte qu'une étiquette.
- Hésitations factuelles : aucune. Les trois projets demandant une action portent chacun un libellé d'action (« À relancer », « Déploiement à approuver », « Ta réponse est attendue »).

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 5 (clic sur la carte, clic dans la zone de texte, saisie, « Envoyer », « Générer la spécification »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet. On y voit le lien « Tableau de bord », le titre, « Statut : Cadrage », « Taille : Produit minimal », un menu « Autres actions » et les onglets Cadrage (sélectionné), Construction, Artefacts, Aperçu, Déploiement. La conversation montre 2 messages, la « Taille proposée : Produit minimal » et deux boutons de suggestion : « Qui sont les utilisateurs cibles ? » et « Préférence de technologies ? ». En dessous, la zone de texte « Précisions, réponses aux questions… », le bouton « Envoyer » (désactivé) et « Générer la spécification » (`/out/M2-01-cadrage.png`).
  2. Clic dans la zone de texte, puis saisie de « Pour moi et ma famille. Pas de préférence technique, une appli web simple. » (`/out/M2-02-saisie.png`). Le clavier virtuel n'est pas rendu en mode headless.
  3. Clic sur « Envoyer » → mon message apparaît, avec le statut « Chargement… ». Environ 3 s plus tard, la réponse de l'assistant s'affiche. Les deux plus anciens messages sont repliés derrière un bouton « Afficher les 2 messages précédents » et les boutons de suggestion disparaissent (`/out/M2-03-reponse.png`).
  4. Clic sur « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé) et le message « Génération de la spécification en cours… » s'affiche. Moins de 3 s après, le statut passe à « Spécification prête ». Un bandeau d'état apparaît, et la région « Spécification générée » s'insère au-dessus de la conversation, avec son titre en haut de la page visible (y=442 px, défilement à 0) (`/out/M2-04-spec.png`).
- Textes exacts affichés :
  - « C'est noté (mode simulation) : « Pour moi et ma famille. Pas de préférence technique, une appli web simple. ». » suivi de « J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « La spécification est prête : relis-la ci-dessous, puis valide-la pour lancer la construction. »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - SPEC : « Spécification — Projet simulé », Objectif, « F1: fonctionnalité principale — critère: ça marche. », « F2: sortie utilisateur claire. », Hors périmètre « Tout le reste. »
  - Message dans le fil : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Nouveaux boutons : « Régénérer la spécification », « Valider et lancer la construction » (pas cliqué, ce n'était pas l'objectif), « Ouvrir dans Artefacts »
- Contrôles sans libellé : aucun. « Autres actions » est un élément générique cliquable (un `summary`) et non un bouton.
- Hésitations factuelles : aucune.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (« Tableau de bord », carte « Convertisseur echec », « Détails techniques », « Relancer l’étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le lien « Tableau de bord » de la page projet → retour au tableau de bord.
  2. Clic sur la carte « Convertisseur echec » → page du projet, onglet Construction sélectionné. Une alerte en haut affiche la cause et le bouton « Relancer l’étape échouée ». La liste des étapes montre la 5e en « échec », le journal se termine par « ✗ 3 tests ne passent pas (simulation) » et « arrêt anormal » (`/out/M3-01-echec.png`).
  3. Clic sur « Détails techniques » → une ligne s'affiche : « scaffold: 3 tests ne passent pas (échec simulé). » (`/out/M3-02-cause.png`).
  4. Clic sur « Relancer l’étape échouée » → l'alerte disparaît et un bandeau d'état s'affiche. Le statut devient « Construction », le bouton « Demander une amélioration » est remplacé par « Suspendre », et la progression passe à « Étape 6/13 — Implémentation (0/3 tâches) », 38 % (`/out/M3-03-relance.png`).
  5. Attente de 3 s → « Étape 9/13 — Revue & corrections », 62 % (`/out/M3-04-progression.png`).
- Textes exacts affichés :
  - Alerte : « L’étape « Mise en place du projet » a échoué », « 3 tests ne passent pas (échec simulé). », « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - « Étape 5/13 — Mise en place du projet — échouée »
  - En-tête du journal : « Mise en place du projet · échouée · 2e essai · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal »
  - Après la relance : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
- Contrôles sans libellé : aucun. « Détails techniques » et « Autres actions » sont des éléments génériques cliquables (des `summary`).
- Hésitations factuelles : aucune. L'en-tête du journal indique « 2e essai » alors que je n'avais encore lancé aucune relance. L'infobulle explique que pj-gen relance tout seul une étape avant de la signaler.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (« Menu », « Réglages », « Tableau de bord » dans le fil d'Ariane)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le bouton « Menu » (à droite de l'en-tête) → le menu se déplie (« expanded ») et affiche « Navigation principale » : Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages, et un bouton « Tout suspendre » (`/out/M4-01-menu.png`).
  2. Clic sur « Réglages » → page `/settings`. On y trouve un fil d'Ariane « Tableau de bord › Réglages », le titre « Réglages », puis les sections Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés, et en bas « Aucune modification en attente » avec le bouton « Enregistrer » (`/out/M4-02-reglages.png`).
  3. Clic sur « Tableau de bord » dans le fil d'Ariane → retour à `/` (`/out/M4-03-retour.png`).
- Textes exacts affichés :
  - « Aucune modification en attente »
  - « Aucune mise à jour autorisée pour l’instant »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (à côté du bouton « Envoyer un test », désactivé)
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (la case « Exposer pj-gen sur le réseau local » est désactivée)
  - « clé requise pour activer » (deux fois, pour Context7 et Exa)
- Contrôles sans libellé : aucun champ, bouton ou liste de choix sans nom accessible (vérifié dans le DOM). Les blocs Context7 et Exa contiennent des éléments génériques vides à côté de leur case et de leur bouton « Enregistrer la clé » (désactivé).
- Hésitations factuelles : aucune. La console ne contenait ni erreur ni avertissement (2 messages, niveau info).
