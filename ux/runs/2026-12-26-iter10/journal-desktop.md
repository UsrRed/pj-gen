# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. J'ouvre l'adresse de départ. Le tableau de bord s'affiche : bandeau « Mode démonstration », quota, « Constructions actives (0/2) », et 3 cartes dans « Tous les projets » (S1-01-dashboard.png).
  2. Clic sur « Nouveau projet ». Une fenêtre « Nouveau projet » s'ouvre avec les champs Titre, Description, « Maquette (optionnel) », Taille du projet (« Auto — laisser le cadrage décider ») et Modèle (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Je saisis le titre « Minuteur pomodoro ».
  4. Je saisis la description « Un minuteur pomodoro dans le navigateur avec statistiques hebdomadaires ». Le bouton de création devient actif (S1-02-formulaire.png).
  5. Clic sur « Créer et démarrer le cadrage ». La page du projet s'ouvre sur l'onglet « Cadrage », avec le statut « Cadrage » et la taille « Produit minimal » (S1-03-apres-creation.png).
  6. La première réponse de l'assistant est déjà là : 2 questions, une taille proposée et 2 boutons de suggestion (S1-04-reponse-cadrage.png).
  7. Clic sur le lien « Tableau de bord ». La carte « Minuteur pomodoro » est dans la liste, avec « Statut : Cadrage » et « Ta réponse est attendue ».
- Textes exacts :
  - Formulaire : « Indique un titre et décris ton projet pour pouvoir le créer. »
  - Assistant : « Bien reçu ! (mode simulation) » / « Quelques questions pour cadrer le projet : » / « Qui sont les utilisateurs cibles ? » / « As-tu une préférence de technologies (langage, outils) ? » / « Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Taille proposée : Produit minimal »
  - Carte : « Ta réponse est attendue »
  - Bandeau : « Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé :
  - Sur le tableau de bord, les `progressbar` des cartes projet n'ont pas de nom (« Convertisseur echec », « Suivi de plantes »).
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes ». La page s'ouvre sur l'onglet Cadrage avec 2 questions en attente (S2-01-cadrage-attente.png).
  2. Je saisis « Moi seul, stack libre » dans « Précisions, réponses aux questions… », puis clic sur « Envoyer » (2 actions). « Chargement… » s'affiche, puis l'assistant répond en moins de 3 s. Les 2 premiers messages sont repliés derrière « Afficher les 2 messages précédents » (S2-02-reponse-envoyee.png).
  3. Clic sur « Générer la spécification ». Le bouton devient « Génération en cours… » (désactivé), puis, en moins de 3 s, le statut passe à « Spécification prête ». Une section « Spécification générée » apparaît en haut de l'onglet : Objectif, Fonctionnalités F1/F2, Hors périmètre (S2-03-spec.png).
  4. Clic sur « Valider et lancer la construction ». Une fenêtre de confirmation « Lancer la construction ? » s'ouvre, avec les boutons « Revenir » et « Lancer » (S2-04-apres-validation.png).
  5. Clic sur « Lancer ». Le statut passe à « Construction » et l'onglet « Construction » est sélectionné tout seul. On y lit « Étape 6/13 — Implémentation (0/3 tâches) » et 38 % (S2-05-apres-validation.png).
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». » / « J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « Génération de la spécification en cours… »
  - « La spécification est prête : relis-la ci-dessous, puis valide-la pour lancer la construction. »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Confirmation : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. »
- Contrôles sans libellé : aucun repéré.
- Hésitations :
  - Après le clic sur « Valider et lancer la construction », l'instantané de la zone principale ne montrait aucun changement. La fenêtre de confirmation est en dehors de `main` : je ne l'ai trouvée qu'en cherchant dans toute la page.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (des attentes seulement)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement : « Étape 6/13 — Implémentation (0/3 tâches) », 38 %. La liste de 13 étapes montre 5 « terminée », 1 « en cours » et 7 « à venir ». La tâche T01 « Commande de base » est « en cours ». Le journal indique « Implémentation T01 · en cours » (S3-01-construction.png).
  2. Après 3 s d'attente : « Étape 9/13 — Revue & corrections », 62 %, et l'étape « Revue & corrections » est « en cours » (S3-02-construction.png).
  3. Après 3 s de plus : statut « Attente déploiement », « 13/13 étapes terminées », 100 %. Les tâches T01, T02 et T03 sont « terminée ». Un bandeau de fin apparaît avec le bouton « Voir le déploiement », et l'onglet devient « Déploiement (déploiement à approuver) » (S3-03-final.png).
- Textes exacts :
  - « L’étape « Implémentation » démarre — le journal s’affichera ici dès les premières actions de l’IA. »
  - « Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal : « Documentation · réussie · 3 échanges avec l’IA · Consommation : 4,7k jetons » / « ● Analyse de la consigne (simulation) » / « ✓ Tous les tests passent (simulation) »
  - « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - Les étapes « Contrôle de la demande » et « Vérification finale » affichent « auto » au lieu d'une durée, et leur bouton est désactivé.
- Contrôles sans libellé : aucun (ici, la barre de progression s'appelle « Progression NN % »).
- Hésitations : la construction est allée vite. Je n'ai pu faire que 2 captures intermédiaires : les étapes 7 et 8 n'ont pas été vues pendant qu'elles tournaient.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord ». La carte « Convertisseur echec » affiche « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, la cause et « À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte. En haut de la page du projet, un encadré d'alerte donne la cause, une piste, un repli « Détails techniques » et le bouton « Relancer l’étape échouée ». L'onglet Construction est sélectionné : « Étape 5/13 — Mise en place du projet — échouée » (S4-02-projet-echec.png, S4-03-cause.png).
  3. Clic sur « Relancer l’étape échouée ». Le statut passe à « Construction », une confirmation s'affiche, et la progression montre « Étape 6/13 — Implémentation (1/3 tâches) », 38 % (S4-04-apres-relance.png).
  4. J'attends que « étapes terminées » apparaisse (moins de 15 s). Résultat : statut « Attente déploiement », « 13/13 étapes terminées », 100 % et bandeau de fin (S4-05-final.png).
- Textes exacts :
  - Carte : « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » / « À relancer »
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal » / « ✗ 3 tests ne passent pas (simulation) »
  - Info-bulle de « 1 relance » : « Nombre de fois où cette étape a été relancée. Quand une étape échoue pour une raison passagère, pj-gen la relance tout seul avant de te la signaler ; tes propres relances comptent aussi. »
  - Après relance : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
  - Fin : « Construction terminée — prochaine étape : approuver le déploiement. »
- Contrôles sans libellé : sur le tableau de bord, la `progressbar` de la carte n'a pas de nom (comme en S1).
- Hésitations : aucune.

## S5 — Lire un rapport / les livrables
- Résultat : réussi (je n'ai pas approuvé le déploiement, l'objectif était de trouver l'action suivante)
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord », puis sur la carte « Suivi de plantes ». La page s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) ». On y voit le bandeau de fin, la section « Prêt à déployer — approbation requise » et le bouton « Approuver le déploiement » (S5-01-projet.png).
  2. Clic sur l'onglet « Livrables ». On y voit le dossier du projet (`/tmp/ux/ws/suivi-de-plantes`) avec « Copier » et « Ouvrir le dossier ». Sous « Documents clés » : Rapport de fin, Spécification, Journal de progression, puis l'arborescence des fichiers. Le rapport de fin est ouvert par défaut : un tableau avec F1 et F2 « ok » (S5-02-livrables.png).
  3. Clic sur l'onglet « Construction ». On lit « 13/13 étapes terminées », 100 %, et les tâches T01 « Commande de base », T02 « Logique métier » et T03 « Sortie utilisateur », toutes « terminée » (S5-03-taches.png).
  4. Clic sur l'onglet « Déploiement ». On y voit le champ « Consignes de déploiement (cible, accès, domaine…) » et le bouton « Approuver le déploiement » (S5-04-decision-deploiement.png).
- Textes exacts :
  - « Prêt à déployer — approbation requise » / « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l’onglet Cadrage. Ces consignes sont transmises à l’assistant de déploiement. »
  - « Rapport de fin — Audit de conformité : chaque fonctionnalité de la spécification, vérifiée une à une » / « Audit de conformité — passe 1 »
  - Lignes du tableau : « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
  - « Spécification — Ce qui a été demandé et validé » / « Journal de progression — Ce qui a été fait, étape par étape »
- Contrôles sans libellé : les dossiers repliables « docs » et « design » sont des éléments génériques cliquables (de type summary), pas des boutons nommés.
- Hésitations : la liste des tâches n'est pas dans « Livrables ». Je l'ai trouvée dans l'onglet « Construction ».

## S6 — Réglages
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Réglages » dans la navigation principale. La page s'ouvre avec le fil d'Ariane « Tableau de bord › Réglages » et la section « Construction » (S6-01-reglages-haut.png).
  2. Touche Fin. Le bas de la page montre « Intégrations optionnelles », « Réglages avancés (modèle et limites par étape) » (replié) et la barre « Aucune modification en attente » avec « Enregistrer » (S6-02-reglages-bas.png).
  3. Je mets « Projets construits en même temps (max) » à 3 au lieu de 2. La barre affiche « Modifications non enregistrées ».
  4. Clic sur « Enregistrer ». La barre affiche « Réglages enregistrés à 14:43 » (S6-03-apres-modif.png).
  5. Retour à l'adresse de départ. Le tableau de bord affiche « Constructions actives (0/3) » : la valeur est bien enregistrée (S6-04-verification-tableau.png).
  6. Hors scénario, et non compté dans les actions : j'ai remis la valeur à 2 et enregistré, pour ne pas changer les données des passages suivants. Confirmation : « Réglages enregistrés à 14:43 ».
- Réglages visibles, chacun avec son texte d'aide :
  - Construction : projets en parallèle (2), assistants IA actifs (4), tâches en parallèle par projet (1), modèle par défaut (Opus), reprise automatique (cochée), sauter « Renforcement des tests » (décochée), étude d'inspiration (cochée), dépense max par assistant (5 USD).
  - Notifications : adresse ntfy et 3 cases à cocher. « Envoyer un test » est désactivé.
  - GitHub : privé par défaut (cochée) et vérification toutes les 5 min.
  - Mise à jour de pj-gen.
  - Accès réseau local : case désactivée.
  - Intégrations optionnelles : Context7, Exa, mémoire persistante.
- Textes exacts :
  - « Aucune modification en attente » → « Modifications non enregistrées » → « Réglages enregistrés à 14:43 »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - « Aucune mise à jour autorisée pour l’instant »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
  - « Aucune authentification : n'active ceci que sur un réseau de confiance — tout appareil du réseau pourra piloter pj-gen. »
  - « clé requise pour activer » (Context7 et Exa)
- Contrôles sans libellé : aucun repéré.
- Hésitations : aucune. Le bouton « Enregistrer » est tout en bas de la page, je l'ai trouvé après avoir défilé.

Toutes les captures sont dans `/out/`.
