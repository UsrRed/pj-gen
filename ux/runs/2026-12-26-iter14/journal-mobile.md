# Journal testeur — profil mobile

Les quatre scénarios ont réussi. La fenêtre a été réglée à 390×844 avant de commencer.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de `http://pjgen-ux-app:4390/` → tableau de bord. En haut : « pj-gen », un statut « connecté », un bouton « Menu », puis le bandeau « Démonstration : tout est simulé, le contenu ne reflète pas ta demande. » Ensuite le titre « Tableau de bord », le bouton « Nouveau projet », le lien « Aucune construction en cours · quota : 303,6k jetons consommés » et la section « À traiter (3) » (capture `M1-01-haut.png`).
  2. Défilement vers le bas → sections « Constructions actives (0/2) » et « Autres projets », puis le bloc quota avec le bouton « Réserver du quota pour plus tard » (capture `M1-02-defile.png`). La page fait 1391 px de haut. Elle ne déborde pas en largeur (scrollWidth 390 = largeur de la fenêtre).
- Textes exacts affichés :
  - Sous « À traiter (3) » : « Ces projets attendent une action de ta part, les plus urgents d’abord. »
  - Carte « Convertisseur echec » : « Statut : Échec », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer »
  - Carte « Suivi de plantes » : « Statut : Attente déploiement », « Étape 13/13 · Tâches 3/3 », « Déploiement à approuver »
  - Carte « Carnet de recettes » : « Statut : Cadrage », « Ta réponse est attendue »
  - Section vide : « Aucune construction en cours. Une spécification validée rejoint la file et démarre ici. »
  - « Tous tes projets attendent une action : ils sont listés ci-dessus. »
  - « Quota des 5 dernières heures : 303,6k jetons consommés », « remise à zéro à 22:51 »
- Contrôles sans libellé : aucun repéré.
- Hésitations : aucune.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 3 (clic sur la carte, saisie, clic sur « Envoyer »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → onglet « Cadrage » sélectionné. On y voit la conversation, deux questions de l’assistant, la mention « Taille proposée : Produit minimal », deux boutons de suggestion (« Qui sont les utilisateurs cibles ? », « Préférence de technologies ? »), la zone de texte « Précisions, réponses aux questions… », « Envoyer » (désactivé) et « Générer la spécification » (capture `M2-01-cadrage.png`).
  2. Saisie de « Pour moi seul, appli web simple, pas de préférence technique. » dans la zone de texte (capture `M2-02-saisie.png`).
  3. Clic sur « Envoyer » → mon message apparaît, avec le statut « Chargement… ».
  4. Après 3 s d’attente → réponse de l’assistant. La spécification a été générée sans que je clique sur « Générer la spécification » et s’affiche en haut de l’onglet : « Spécification générée — Projet simulé », avec les rubriques Objectif, Fonctionnalités (F1, F2) et Hors périmètre. Elle est accompagnée des boutons « Valider et lancer la construction » et « Ouvrir dans Livrables ». Les boutons sous la zone de texte sont devenus « Régénérer la spécification » et « Valider et lancer la construction » (capture `M2-03-spec.png`, après défilement jusqu’à la SPEC).
- Textes exacts affichés :
  - Réponse de l’assistant : « C'est noté (mode simulation) : « Pour moi seul, appli web simple, pas de préférence technique. ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - Dans la conversation : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Statut : « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Après génération, un bouton « Afficher les 2 messages précédents » apparaît dans la conversation.
- Contrôles sans libellé : un `status` vide (ref e138) sous l’en-tête du projet avant l’envoi.
- Hésitations : l’assistant dit « clique sur Générer la spécification quand tu veux », alors que la SPEC est déjà générée et que ce bouton n’existe plus (il est devenu « Régénérer la spécification »). La SPEC apparaît au-dessus de la conversation : sur mobile, il faut remonter la page pour la voir.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (lien « Tableau de bord », carte du projet, « Détails techniques », « Relancer l’étape échouée »)
- Retours arrière / impasses : 1 (retour au tableau de bord pour changer de projet, par le lien « Tableau de bord » de la page projet)
- Étapes :
  1. Clic sur le lien « Tableau de bord » (au-dessus du titre du projet) → tableau de bord.
  2. Clic sur la carte « Convertisseur echec » → page projet, onglet « Construction » sélectionné. En haut : une alerte rouge avec le bouton « Relancer l’étape échouée », puis la liste des 13 étapes, où la 5e est marquée « échec » (capture `M3-01-echec.png`).
  3. Clic sur « Détails techniques » → le texte « Mise en place du projet : 3 tests ne passent pas (échec simulé). » se déplie (capture `M3-02-cause.png`).
  4. Clic sur « Relancer l’étape échouée », puis 3 s d’attente → « Statut : Construction », étape 6/13 Implémentation (2/3 tâches), 38 %, et le bouton « Suspendre » (capture `M3-03-apres-relance.png`). Une dizaine de secondes plus tard, en ouvrant le menu pendant M4 : « Statut : Attente déploiement », 13/13 étapes terminées.
- Textes exacts affichés :
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - En-tête : « Étape échouée : Mise en place du projet »
  - Statut de progression : « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · Consommation : 4,7k jetons · 3 tests ne passent pas (échec simulé). », plus « 2 lignes techniques masquées (commandes, identifiants de session) »
  - Confirmation : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
  - Fin : « Construction terminée — prochaine étape : approuver le déploiement. » avec le bouton « Voir le déploiement », et un onglet renommé « Déploiement (déploiement à approuver) »
- Contrôles sans libellé : un `status` vide (ref e435) au-dessus des onglets.
- Hésitations : aucune. Le journal indique déjà « 1 relance » avant que je relance moi-même.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (« Menu », « Réglages », fil d’Ariane « Tableau de bord »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Menu » (en haut à droite) → « Navigation principale » se déplie. Elle contient Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages et un bouton « Tout suspendre » (capture `M4-01-menu.png`).
  2. Clic sur « Réglages » → page `/settings` avec le fil d’Ariane « Tableau de bord › Réglages ». Sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés. En bas : « Aucune modification en attente » et le bouton « Enregistrer » (capture `M4-02-reglages.png`).
  3. Clic sur « Tableau de bord » dans le fil d’Ariane → retour au tableau de bord, toujours « À traiter (3) », quota passé à 442,8k (capture `M4-03-retour.png`).
- Textes exacts affichés :
  - « Aucune mise à jour autorisée pour l’instant » avec le bouton « Autoriser la mise à jour »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
  - « Aucune modification en attente »
- Contrôles sans libellé : aucun sur la page Réglages (vérification par script : aucun bouton, champ ou lien sans nom accessible). La console n’a montré ni erreur ni avertissement.
- Hésitations : aucune. Le logo « pj-gen » de l’en-tête est aussi un lien vers le tableau de bord ; je ne l’ai pas utilisé.
