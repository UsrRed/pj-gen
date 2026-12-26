# Journal testeur — profil mobile

Viewport émulé : 390 × 844 px (redimensionnement, pas de profil d'appareil tactile). Largeur du document = 390 px, donc pas de défilement horizontal.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de `http://pjgen-ux-app:4390/` → en-tête « pj-gen », pastille « connecté », bouton « Menu ». Sous l'en-tête, le bandeau « Démonstration : tout est simulé, le contenu ne reflète pas ta demande. ». Puis le titre « Tableau de bord », le bouton « Nouveau projet », le lien « Aucune construction en cours · quota : 303,6k jetons consommés » et la section « À traiter (3) » (`/out/M1-01-haut.png`).
  2. Défilement vers le bas (scrollY 547 sur 1391 px de hauteur) → fin des cartes, puis « Constructions actives (0/2) », « Autres projets » et le bloc quota (`/out/M1-02-defile.png`).
- Textes exacts affichés :
  - Section « À traiter (3) » : « Ces projets attendent une action de ta part, les plus urgents d'abord. »
  - Carte Convertisseur echec : « Statut : Échec », « Mise en place du projet », « Consommation : 37,2k jetons », « Étape 5/13 · Tâches 0/3 », « 31 % », « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer »
  - Carte Suivi de plantes : « Statut : Attente déploiement », « Consommation : 69,8k jetons », « Étape 13/13 · Tâches 3/3 », « 100 % », « Déploiement à approuver »
  - Carte Carnet de recettes : « Statut : Cadrage », « Consommation : 4,7k jetons », « Ta réponse est attendue »
  - « Aucune construction en cours. Une spécification validée rejoint la file et démarre ici. »
  - « Tous tes projets attendent une action : ils sont listés ci-dessus. »
  - « Quota des 5 dernières heures : 303,6k jetons consommés », « remise à zéro à 23:05 », bouton « Réserver du quota pour plus tard »
- Contrôles sans libellé : aucun
- Hésitations factuelles : aucune. Les trois projets sont dans « À traiter », chacun avec son action attendue affichée sur la carte.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 3 (clic sur la carte, saisie, clic « Envoyer »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet, onglet « Cadrage » sélectionné. On y voit le premier message de l'utilisateur et la réponse de l'assistant avec deux questions. Viennent ensuite « Taille proposée : Produit minimal » et deux boutons-suggestions (« Qui sont les utilisateurs cibles ? », « Préférence de technologies ? »). En bas : la zone de texte, « Envoyer » (désactivé), « Générer la spécification » (`/out/M2-01-cadrage.png`).
  2. Saisie dans la zone « Ta réponse : la spécification sera rédigée dès l'envoi » : « Pour moi seul, sur téléphone. Pas de préférence de technologies. » (`/out/M2-02-saisie.png`). Aucun clavier virtuel ne s'affiche en émulation headless.
  3. Clic « Envoyer » → le message apparaît, puis le statut « Chargement… ». Après 3 s d'attente : un bloc « Spécification générée — Projet simulé » en haut de l'onglet, la réponse de l'assistant, et le statut du projet passe à « Spécification prête » (`/out/M2-03-apres-envoi.png`).
  4. La SPEC est visible sans défiler : haut du bloc à 521 px, bas à 819 px dans un écran de 844 px (`/out/M2-04-spec.png`). Elle contient « Objectif », « Fonctionnalités » (F1, F2) et « Hors périmètre ».
- Textes exacts affichés :
  - « Chargement… »
  - « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis en cliquant à nouveau sur « Générer la spécification ». »
  - « C'est noté (mode simulation) : « Pour moi seul, sur téléphone. Pas de préférence de technologies. ». »
  - « J'ai ce qu'il faut : je rédige la spécification maintenant. Relis-la puis valide-la pour lancer la construction. »
  - « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - « Spécification rédigée : elle s'affiche en haut de cet onglet. » + bouton « Voir la spécification »
  - Nouveaux boutons : « Valider et lancer la construction », « Ouvrir dans Livrables », « Afficher les 2 messages précédents »
  - Le texte d'aide de la zone de saisie devient « Précisions, réponses aux questions… »
- Contrôles sans libellé : un `status` vide (ref e138) au-dessus des onglets avant la génération ; il se remplit ensuite avec le texte « La spécification est prête… ».
- Hésitations factuelles : aucune. Je n'ai pas cliqué sur « Voir la spécification » puisque la SPEC était déjà à l'écran.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (lien « Tableau de bord », carte « Convertisseur echec », « Détails techniques », « Relancer l'étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le lien « Tableau de bord » de la page projet → tableau de bord.
  2. Clic sur la carte « Convertisseur echec » → page du projet, onglet « Construction » sélectionné. Le statut est « Échec », avec « Étape échouée : Mise en place du projet ». Une alerte s'affiche avec le bouton « Relancer l'étape échouée ». L'en-tête propose aussi « Demander une amélioration » (`/out/M3-01-echec.png`).
  3. Clic « Détails techniques » → une ligne de détail apparaît dans l'alerte (`/out/M3-02-cause.png`).
  4. Clic « Relancer l'étape échouée » → confirmation immédiate. Le statut passe à « Construction » et « Mise en place du projet » devient « terminée ». L'étape « Implémentation (tâche T01) » démarre et la progression passe de 31 % à 38 %. Le bouton « Suspendre » remplace « Demander une amélioration » (`/out/M3-03-apres-relance.png`).
- Textes exacts affichés :
  - Alerte : « L'étape « Mise en place du projet » a échoué », « 3 tests ne passent pas (échec simulé). », « Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. »
  - Détails techniques : « Mise en place du projet : 3 tests ne passent pas (échec simulé). »
  - Avant la relance : « Étape 5/13 — Mise en place du projet — échouée », et dans le journal « Mise en place du projet · échouée · 1 relance · 1 échange avec l'IA · Consommation : 4,7k jetons · 3 tests ne passent pas (échec simulé). »
  - Confirmation : « Relance prise en compte : l'étape « Mise en place du projet » repart. »
  - Après la relance : « Étape en cours : Implémentation (tâche T01) », « Étape 6/13 — Implémentation (0/3 tâches) », « 38 % », journal « Implémentation T01 · en cours », « Tous les tests passent (simulation) »
- Contrôles sans libellé : un `status` vide (ref e436) entre la confirmation et les onglets.
- Hésitations factuelles : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (« Menu », « Réglages », lien « Tableau de bord » du fil d'Ariane)
- Retours arrière / impasses : 0
- Étapes :
  1. Depuis la page « Convertisseur echec », clic « Menu » (en haut à droite) → le bouton passe à l'état ouvert et le menu « Navigation principale » s'affiche. Il contient : Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages, et le bouton « Tout suspendre » (`/out/M4-01-menu.png`).
  2. Clic « Réglages » → page `/settings`, avec un fil d'Ariane « Tableau de bord › Réglages » et le titre « Réglages ». Sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés. Bas de page : « Aucune modification en attente » et « Enregistrer » (`/out/M4-02-reglages.png`).
  3. Clic « Tableau de bord » dans le fil d'Ariane → retour à `/` (`/out/M4-03-retour-tableau.png`).
- Textes exacts affichés :
  - « Aucune mise à jour autorisée pour l'instant »
  - « Construction en cours (Convertisseur echec) : elle sera coupée par le redémarrage. »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
  - « Aucune modification en attente »
- Contrôles sans libellé : aucun repéré, mais je n'ai capturé l'arbre des Réglages qu'à profondeur 5. Les éléments cliquables des sections (refs e766, e770, e774, e794, e798, e802, e818, e850) n'ont pas été déroulés jusqu'à leur libellé.
- Hésitations factuelles : aucune. La console du navigateur n'affiche aucune erreur ni aucun avertissement sur l'ensemble de la session.
