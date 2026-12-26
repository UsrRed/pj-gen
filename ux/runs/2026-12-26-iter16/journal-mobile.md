# Journal testeur — profil mobile

Émulation : 390×844, user agent iPhone (iOS 17). Pas de défilement horizontal : la page fait 390 px de large. Aucun avertissement ni erreur dans la console.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de `http://pjgen-ux-app:4390/` → en-tête « pj-gen », statut « connecté », bouton « Menu ». En dessous, le bandeau de démonstration, le titre « Tableau de bord », le bouton « Nouveau projet », le lien « Aucune construction en cours · quota : 303,6k jetons consommés », puis la section « À traiter (3) » (`/out/M1-01-haut.png`)
  2. Défilement vers le bas (y=700, hauteur totale 1391 px) → « Constructions actives (0/2) », « Autres projets », le bloc quota avec « remise à zéro à 23:18 » et le bouton « Réserver du quota pour plus tard » (`/out/M1-02-defile.png`, plus `/out/M1-03-complet.png` en fullPage car la page est longue)
- Textes exacts affichés :
  - « À traiter (3) » / « Ces projets attendent une action de ta part, les plus urgents d’abord. »
  - Carte Convertisseur echec : « Statut : Échec », « Mise en place du projet », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer »
  - Carte Suivi de plantes : « Statut : Attente déploiement », « Étape 13/13 · Tâches 3/3 », « 100 % », « Déploiement à approuver »
  - Carte Carnet de recettes : « Statut : Cadrage », « Ta réponse est attendue »
  - « Aucune construction en cours. Une spécification validée rejoint la file et démarre ici. »
  - « Tous tes projets attendent une action : ils sont listés ci-dessus. »
- Contrôles sans libellé : aucun
- Hésitations factuelles : aucune. Les trois projets sont tous rangés dans « À traiter », dans l'ordre échec, déploiement, cadrage.

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → page du projet, onglet « Cadrage » sélectionné. On y voit la conversation avec les deux questions de l'assistant, « Taille proposée : Produit minimal », deux boutons de suggestion, la zone « Précisions, réponses aux questions… », le bouton « Envoyer » (désactivé) et le bouton « Générer la spécification » (`/out/M2-01-cadrage.png`)
  2. Clic dans la zone de texte → elle prend le focus
  3. Saisie de « Pour moi et ma famille. Pas de préférence technique, une appli web simple. » (`/out/M2-02-saisie.png`)
  4. Clic sur « Envoyer » → mon message apparaît, avec le statut « Chargement… ». Après environ 3 s, la région « Spécification générée — Projet simulé » s'affiche en haut de l'onglet, avec Objectif, Fonctionnalités F1/F2 et Hors périmètre. Sans défiler, le haut de la SPEC est à y=559, donc visible dans le viewport (`/out/M2-03-spec.png`)
- Textes exacts affichés :
  - « Chargement… »
  - « C'est noté (mode simulation) : « Pour moi et ma famille. Pas de préférence technique, une appli web simple. ». »
  - « J'ai ce qu'il faut : je rédige la spécification. Elle s'affichera en haut de cet onglet — relis-la, puis valide-la pour lancer la construction. »
  - « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Boutons qui apparaissent : « Valider et lancer la construction » (deux fois : dans l'en-tête de la SPEC et sous la zone de texte), « Ouvrir dans Livrables », « Voir la spécification », « Régénérer la spécification », « Afficher les 2 messages précédents »
- Contrôles sans libellé : aucun. Deux `status` vides (live regions, pas des contrôles).
- Hésitations factuelles : aucune. La SPEC est arrivée directement après « Envoyer », sans clic sur « Générer la spécification ».

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0. Retour au tableau de bord par le lien « Tableau de bord » de la page projet, pas par le bouton « précédent ».
- Étapes :
  1. Clic sur le lien « Tableau de bord » en haut de la page projet → tableau de bord
  2. Clic sur la carte « Convertisseur echec » → page du projet, onglet « Construction ». Une alerte est affichée en haut avec le bouton « Relancer l’étape échouée ». Le statut indique « Étape 5/13 — Mise en place du projet — échouée » (`/out/M3-01-echec.png`)
  3. Clic sur « Détails techniques » → la cause s'affiche dans l'alerte (`/out/M3-02-cause.png`)
  4. Clic sur « Relancer l’étape échouée » → l'alerte disparaît et un message de confirmation apparaît. Le statut passe à « Construction », l'étape en cours devient « Implémentation (tâche T01) », le bouton « Suspendre » apparaît et « Mise en place du projet » passe à « terminée » (`/out/M3-03-apres-relance.png`). 3 s plus tard : « Étape 8/13 — Renforcement des tests », 54 % (`/out/M3-04-progression.png`)
- Textes exacts affichés :
  - « Statut : Échec », « Étape échouée : Mise en place du projet »
  - « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Détails techniques : « Mise en place du projet : 3 tests ne passent pas (échec simulé). »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · Consommation : 4,7k jetons · 3 tests ne passent pas (échec simulé). »
  - Confirmation : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
  - « Étape 6/13 — Implémentation (0/3 tâches) », 38 %, puis « Étape 8/13 — Renforcement des tests », 54 %
- Contrôles sans libellé : aucun. Il y a un `status` vide sous la zone d'onglets.
- Hésitations factuelles : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le bouton « Menu » en haut à droite de la page projet → le panneau « Navigation principale » s'ouvre avec Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages et « Tout suspendre » (`/out/M4-01-menu.png`)
  2. Clic sur « Réglages » → page `/settings` avec le fil d'Ariane « Tableau de bord › Réglages » et le titre « Réglages ». Sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés. Pied de page : « Aucune modification en attente » et « Enregistrer » (`/out/M4-02-reglages.png`)
  3. Clic sur « Tableau de bord » dans le fil d'Ariane → tableau de bord (`/out/M4-03-retour-tableau.png`). Il affiche maintenant : Convertisseur echec « Statut : Attente déploiement », « Étape 13/13 · Tâches 3/3 », « Déploiement à approuver » ; Carnet de recettes « Statut : Spécification prête », « Spécification à valider »
- Textes exacts affichés :
  - « Aucune mise à jour autorisée pour l’instant »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
  - « clé requise pour activer » (deux fois : Context7 et Exa)
  - « Aucune modification en attente »
- Contrôles sans libellé : aucun. Les champs de clé sont libellés « Clé d’accès Context7 » et « Clé d’accès Exa ». La case « Exposer pj-gen sur le réseau local » est désactivée.
- Hésitations factuelles : aucune. Trois chemins mènent au tableau de bord sans le bouton « précédent » : le logo « pj-gen — Tableau de bord », le fil d'Ariane et le menu.
