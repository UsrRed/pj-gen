# Journal testeur — profil mobile

Viewport émulé : 390 × 844. La page fait 390 px de large (pas de défilement horizontal au tableau de bord). La console ne contient ni erreur ni avertissement.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de `http://pjgen-ux-app:4390/` → en-tête « pj-gen », statut « connecté », bouton « Menu ». Puis le bandeau de démonstration, le titre « Tableau de bord », le bouton « Nouveau projet » et le lien « Aucune construction en cours · quota : 303,6k jetons consommés ». La section « À traiter (3) » liste les projets dans cet ordre : Convertisseur echec, Suivi de plantes, Carnet de recettes (`/out/M1-01-tableau.png`).
  2. Défilement jusqu'en bas (la page fait 1391 px) → sections « Constructions actives (0/2) » et « Autres projets », puis le bloc quota et le bouton « Réserver du quota pour plus tard » (`/out/M1-02-defile.png`).
- Textes exacts :
  - « Ces projets attendent une action de ta part, les plus urgents d’abord. »
  - Convertisseur echec : « Statut : Échec », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer », « Étape 5/13 · Tâches 0/3 », « 31 % »
  - Suivi de plantes : « Statut : Attente déploiement », « Déploiement à approuver », « Étape 13/13 · Tâches 3/3 »
  - Carnet de recettes : « Statut : Cadrage », « Ta réponse est attendue »
  - « Aucune construction en cours. Une spécification validée rejoint la file et démarre ici. »
  - « Tous tes projets attendent une action : ils sont listés ci-dessus. »
  - « Quota des 5 dernières heures : 303,6k jetons consommés », « remise à zéro à 17:34 »
- Contrôles sans libellé : aucun repéré.
- Hésitations factuelles : aucune.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 4 (clic sur la carte, saisie, Envoyer, Générer la spécification)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet avec le lien « Tableau de bord », « Statut : Cadrage » et les onglets Cadrage (sélectionné), Construction, Livrables, Aperçu, Déploiement. On voit la conversation (2 messages), la taille proposée « Produit minimal », deux boutons de suggestion, la zone de texte « Précisions, réponses aux questions… », le bouton « Envoyer » (désactivé) et le bouton « Générer la spécification » (`/out/M2-01-cadrage.png`).
  2. Saisie « Pour moi et ma famille. Pas de préférence technique, une appli web simple. » → zone remplie (`/out/M2-02-saisie.png`).
  3. Clic sur « Envoyer » → mon message s'ajoute, puis le statut « Chargement… ». Après environ 3 s, l'assistant répond. Les messages précédents sont repliés derrière le bouton « Afficher les 2 messages précédents » et les boutons de suggestion disparaissent (`/out/M2-03-reponse.png`).
  4. Clic sur « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé) et le message « Génération de la spécification en cours… » s'affiche. Après environ 3 s, le statut passe à « Spécification prête » et la région « Spécification générée » apparaît en haut de l'onglet, avec les sections Objectif, Fonctionnalités F1/F2 et Hors périmètre, ainsi que les boutons « Valider et lancer la construction » et « Ouvrir dans Livrables » (`/out/M2-04-spec.png`). Le titre « Objectif » se trouve à y = 613 px, donc il est visible sans défiler.
- Textes exacts :
  - « C'est noté (mode simulation) : « Pour moi et ma famille. Pas de préférence technique, une appli web simple. ». » puis « J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - Statut : « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Dans le chat : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Boutons en bas du chat : « Régénérer la spécification » et « Valider et lancer la construction »
- Contrôles sans libellé : aucun repéré.
- Hésitations factuelles : aucune. Fait observé : le bouton « Valider et lancer la construction » apparaît deux fois, une fois dans l'en-tête de la SPEC et une fois en bas du chat.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (lien Tableau de bord, carte, Détails techniques, Relancer)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le lien « Tableau de bord » depuis le projet précédent → retour au tableau de bord (non capturé, écran déjà connu).
  2. Clic sur la carte « Convertisseur echec » → l'onglet « Construction » est sélectionné. Une alerte en haut indique « L’étape « Mise en place du projet » a échoué », avec les boutons « Détails techniques » et « Relancer l’étape échouée ». Plus bas : la liste des 13 étapes (la 5e en « échec »), les tâches T01 à T03 et le journal (`/out/M3-01-echec.png`).
  3. Clic sur « Détails techniques » → le panneau s'ouvre et affiche « Mise en place du projet : 3 tests ne passent pas (échec simulé). » (`/out/M3-02-cause.png`).
  4. Clic sur « Relancer l’étape échouée » → au bout d'environ 3 s, l'alerte a disparu et le statut indique « Étape 8/13 — Renforcement des tests » (`/out/M3-03-relance.png`). Au bout d'environ 9 s de plus, le statut affiche « Construction terminée — prochaine étape : approuver le déploiement. » avec le lien « Voir le déploiement », plus « 13/13 étapes terminées » et l'en-tête « Statut : Attente déploiement » (`/out/M3-04-apres.png`).
- Textes exacts :
  - « 3 tests ne passent pas (échec simulé). »
  - « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - « Étape échouée : Mise en place du projet »
  - « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · … »
  - Après la relance : « Construction terminée — prochaine étape : approuver le déploiement. Voir le déploiement »
- Contrôles sans libellé : aucun repéré.
- Hésitations factuelles : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (Menu, Réglages, fil d’Ariane « Tableau de bord »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Menu » (le bouton passe à l'état déplié) → la « Navigation principale » s'ouvre avec les liens Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages et le bouton « Tout suspendre » (`/out/M4-01-menu.png`).
  2. Clic sur « Réglages » → page `/settings` avec le fil d’Ariane « Tableau de bord › Réglages » et le titre « Réglages ». Sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés. En bas : le statut « Aucune modification en attente » et le bouton « Enregistrer » (`/out/M4-02-reglages.png`).
  3. Clic sur « Tableau de bord » dans le fil d’Ariane → retour à `/`, avec les titres « Tableau de bord », « À traiter (3) », « Constructions actives (0/2) » et « Autres projets » (`/out/M4-03-retour.png`).
- Textes exacts :
  - « Aucune modification en attente »
  - « Aucune mise à jour autorisée pour l’instant »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
- Contrôles sans libellé : aucun repéré. Une partie de l'arbre de la page Réglages (Intégrations optionnelles) a été lue avec une profondeur limitée, et ses éléments imbriqués n'ont pas été inspectés.
- Hésitations factuelles : aucune. Sur mobile, la navigation vers Réglages n'est pas visible directement : on ne l'atteint que par le bouton « Menu ».
