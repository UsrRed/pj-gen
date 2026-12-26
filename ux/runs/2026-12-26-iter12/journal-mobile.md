# Journal testeur — profil mobile

Contexte : émulation iPhone confirmée (fenêtre 390×844, user-agent iOS 17, tactile). Pas de défilement horizontal sur le tableau de bord. J'ai obtenu les positions d'affichage par lecture de la mise en page (`getBoundingClientRect`), pas en regardant les captures.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 1 (défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de http://pjgen-ux-app:4390/ → en-tête (« pj-gen », statut « connecté », bouton « Menu »), bandeau de démonstration, titre « Tableau de bord », bouton « Nouveau projet », lien « Aucune construction en cours · quota : 303,6k jetons consommés », section « À traiter (3) » (`M1-01-haut.png`). Dans le premier écran : l'en-tête occupe 0–60 px et le bandeau 60–113 px. La carte « Convertisseur echec » commence à 327 px, « Suivi de plantes » à 569 px. La carte « Carnet de recettes » (759–897 px) est coupée en bas de l'écran.
  2. Défilement vers le bas (la page ne descend que de 553 px, hauteur totale 1397 px) → fin de « À traiter », « Constructions actives (0/2) », « Autres projets », bloc quota (`M1-02-defile.png`).
- Textes exacts :
  - « Ces projets attendent une action de ta part, les plus urgents d’abord. »
  - Convertisseur echec : « Statut : Échec », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « À relancer »
  - Suivi de plantes : « Statut : Attente déploiement », « Étape 13/13 · Tâches 3/3 », « 100 % », « Déploiement à approuver »
  - Carnet de recettes : « Statut : Cadrage », « Ta réponse est attendue »
  - « Aucune construction en cours. Une spécification validée rejoint la file et démarre ici. »
  - « Tous tes projets attendent une action : ils sont listés ci-dessus. »
  - « Quota des 5 dernières heures : 303,6k jetons consommés », « remise à zéro à 17:18 », bouton « Réserver du quota pour plus tard »
  - « Démonstration : tout est simulé, le contenu ne reflète pas ta demande. »
- Contrôles sans libellé : aucun.
- Hésitations factuelles : aucune. Les trois projets sont tous dans « À traiter », et chacun porte une mention d'action (« À relancer », « Déploiement à approuver », « Ta réponse est attendue »).

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 4 (ouvrir la carte, toucher la zone de texte, saisir, Envoyer) + 1 (Générer la spécification) = 5
- Retours arrière / impasses : 0
- Étapes :
  1. Toucher la carte « Carnet de recettes » → page projet, onglet « Cadrage » sélectionné. On y voit la conversation (questions « Qui sont les utilisateurs cibles ? » et « As-tu une préférence de technologies (langage, outils) ? »), deux boutons de suggestion, une zone de texte « Précisions, réponses aux questions… », « Envoyer » (désactivé) et « Générer la spécification » (`M2-01-cadrage.png`).
  2. Toucher la zone de texte → elle prend le focus.
  3. Saisie « Pour moi et ma famille. Pas de préférence technique, une appli web simple. » (`M2-02-saisie.png`).
  4. Toucher « Envoyer » → mon message s'ajoute, statut « Chargement… », puis réponse de l'assistant au bout d'environ 2 s. Les 2 premiers messages sont repliés derrière « Afficher les 2 messages précédents ». Les boutons de suggestion disparaissent.
  5. Toucher « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé), avec le message « Génération de la spécification en cours… ». Moins de 3 s plus tard, le statut passe à « Spécification prête » et le bloc « Spécification générée » apparaît en haut de l'onglet Cadrage (`M2-03-spec.png`). La page ne défile pas toute seule (position 0). Le titre « Spécification — Projet simulé » commence à 557 px dans l'écran de 844 px.
- Textes exacts :
  - « C'est noté (mode simulation) : « Pour moi et ma famille. Pas de préférence technique, une appli web simple. ». »
  - « J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - Statut : « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Dans le chat : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Boutons finaux : « Régénérer la spécification », « Valider et lancer la construction », « Ouvrir dans Livrables »
  - Contenu de la SPEC : Objectif, Fonctionnalités (F1, F2), Hors périmètre
- Contrôles sans libellé : aucun.
- Hésitations factuelles : aucune.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 5 (lien « Tableau de bord », carte Convertisseur echec, « Détails techniques », « Relancer l’étape échouée », attente/lecture)
- Retours arrière / impasses : 0
- Étapes :
  1. Lien « Tableau de bord » de la page projet → tableau de bord.
  2. Toucher la carte « Convertisseur echec » → page projet, onglet « Construction » sélectionné, alerte d'échec en haut avec le bouton « Relancer l’étape échouée » (`M3-01-echec.png`).
  3. Toucher « Détails techniques » → le détail s'ouvre sous le bouton (`M3-02-cause.png`).
  4. Toucher « Relancer l’étape échouée » → l'alerte disparaît, statut « Construction », le bouton « Demander une amélioration » est remplacé par « Suspendre », message de confirmation, l'étape 5 passe « en cours ».
  5. Attente 3 s → « Étape 7/13 — Finition de l’interface », 46 % (`M3-03-apres-relance.png`). En revenant plus tard au tableau de bord (M4), le projet affichait « Statut : Attente déploiement », « Étape 13/13 · Tâches 3/3 », « Déploiement à approuver ».
- Textes exacts :
  - Alerte : « L’étape « Mise en place du projet » a échoué », « 3 tests ne passent pas (échec simulé). », « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Détails techniques : « Mise en place du projet : 3 tests ne passent pas (échec simulé). »
  - Progression avant : « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt inattendu de l’IA », « ● Analyse de la consigne (simulation) », « ✗ 3 tests ne passent pas (simulation) »
  - Confirmation : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
  - Juste après la relance, le journal affiche encore « ✗ 3 tests ne passent pas (simulation) »
- Contrôles sans libellé : aucun.
- Hésitations factuelles : aucune. Le bouton de relance se trouvait dans l'alerte en haut de page.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3 (Menu, Réglages, fil d'Ariane « Tableau de bord »)
- Retours arrière / impasses : 0
- Étapes :
  1. Toucher « Menu » (en-tête) → le menu « Navigation principale » s'ouvre : Tableau de bord, GitHub, Dépannage, Console, Statistiques, Réglages, bouton « Tout suspendre » (`M4-01-menu.png`).
  2. Toucher « Réglages » → page Réglages avec un fil d'Ariane « Tableau de bord › Réglages ». Sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés, puis le statut « Aucune modification en attente » et le bouton « Enregistrer » (`M4-02-reglages.png`).
  3. Toucher « Tableau de bord » dans le fil d'Ariane → retour au tableau de bord (`M4-03-retour-tableau.png`).
- Textes exacts :
  - « Aucune mise à jour autorisée pour l’instant »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (« Envoyer un test » désactivé)
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case « Exposer pj-gen sur le réseau local » désactivée)
  - Tableau de bord au retour : « Aucune construction en cours · quota : 442,8k jetons consommés ». Carnet de recettes : « Statut : Spécification prête », « Spécification à valider ».
- Contrôles sans libellé : aucun. J'ai vérifié tous les boutons, champs et liens de la page Réglages. L'arbre contient des éléments génériques vides à côté des champs numériques (e752, e757…), mais ces champs ont bien un nom accessible.
- Hésitations factuelles : aucune. La console n'affiche ni erreur ni avertissement.
