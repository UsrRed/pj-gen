# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. J'ouvre http://pjgen-ux-app:4390/ → tableau de bord. On y voit le bandeau « Mode démonstration », la jauge de quota, « Constructions actives (0/2) » et 3 cartes projet (S1-01-dashboard.png).
  2. Clic sur « Nouveau projet » → la fenêtre « Nouveau projet » s'ouvre. Elle contient Titre, Description, « Maquette (optionnel) », Taille (Auto) et Modèle (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie du titre « Minuteur pomodoro », puis saisie de la description → formulaire rempli (S1-02-formulaire.png).
  4. Clic sur « Créer et démarrer le cadrage » → on arrive sur la page du projet, onglet « Cadrage ». Statut : Cadrage. La réponse de l'assistant est déjà affichée (S1-03-apres-creation.png, S1-04-reponse-cadrage.png).
- Textes exacts :
  - « Indique un titre et décris ton projet pour pouvoir le créer. » (sous le formulaire vide)
  - « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? / As-tu une préférence de technologies (langage, outils) ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Taille proposée : Produit minimal »
  - Deux boutons de suggestion : « Qui sont les utilisateurs cibles ? » et « Préférence de technologies ? »
- Contrôles sans libellé : aucun
- Hésitations : aucune. La première réponse du cadrage est déjà là à l'arrivée sur la page, je n'ai pas eu à attendre.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 7
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le lien « Tableau de bord » de la page projet → tableau de bord.
  2. Clic sur la carte « Carnet de recettes » (« Ta réponse est attendue ») → onglet Cadrage avec les questions de l'assistant (S2-01-cadrage-attente.png).
  3. Saisie de « Moi seul, stack libre » dans « Précisions, réponses aux questions… ».
  4. Clic sur « Envoyer » → mon message s'affiche, puis « Chargement… ». Environ 3 s plus tard, l'assistant répond. Les 2 premiers messages sont repliés derrière « Afficher les 2 messages précédents » (S2-02-reponse-envoyee.png).
  5. Clic sur « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé), avec le message « Génération de la spécification en cours… ». Moins de 3 s après : statut « Spécification prête » et une zone « Spécification générée » en haut de l'onglet (S2-03-spec.png).
  6. Clic sur « Valider et lancer la construction » → la fenêtre de confirmation « Lancer la construction ? » s'ouvre (S2-04-apres-validation.png, S2-05-confirmation.png).
  7. Clic sur « Lancer » → statut « Construction ». L'onglet « Construction » est sélectionné tout seul et affiche « Étape 3/13 — Architecture » à 15 % (S2-06-apres-lancement.png).
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « La spécification est prête : relis-la ci-dessous, puis valide-la pour lancer la construction. »
  - « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant. »
  - « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Fenêtre de confirmation : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons : « Revenir » (sélectionné par défaut) et « Lancer ».
  - Contenu de la SPEC : « Spécification — Projet simulé / Objectif / Fonctionnalités : F1… F2… / Hors périmètre : Tout le reste. »
- Contrôles sans libellé : aucun
- Hésitations : après le clic sur « Valider… », l'arbre d'accessibilité de la zone principale n'avait pas changé. La fenêtre de confirmation se trouvait en dehors de `main`, et je ne l'ai repérée qu'en la cherchant explicitement.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (uniquement des attentes, l'onglet Construction s'est ouvert tout seul)
- Retours arrière / impasses : 0
- Étapes :
  1. Instant 1 → « Étape 3/13 — Architecture », 15 %. La liste des 13 étapes indique « terminée : » / « en cours : » / « à venir : » avec une durée par étape. Le journal affiche « Architecture · en cours » (S3-01-construction.png).
  2. Attente de 5 s → « Étape 7/13 — Finition de l'interface », 46 %. « Implémentation » est marquée terminée avec 3/3. La liste « Tâches » montre T01, T02 et T03 terminées (S3-02-construction.png).
  3. Attente de 5 s → statut « Attente déploiement ». Le bandeau indique la fin de la construction, avec un bouton « Voir le déploiement ». L'onglet s'appelle maintenant « Déploiement (déploiement à approuver) » (S3-03-construction.png).
  4. État final → « 13/13 étapes terminées », 100 % (S3-04-final.png).
- Textes exacts :
  - « L'étape « Architecture » démarre — le journal s'affichera ici dès les premières actions de l'IA. »
  - « Afficher les détails techniques — 1 ligne technique masquée (commandes, identifiants de session) »
  - « Construction terminée — prochaine étape : approuver le déploiement. »
  - « 13/13 étapes terminées »
- Contrôles sans libellé : aucun
- Hésitations : aucune. La construction a duré environ 25 s en tout.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord » → la carte « Convertisseur echec » affiche « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, le texte de l'échec et « À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte → page projet avec une alerte en haut, un bouton « Relancer l'étape échouée » et « Étape 5/13 — Mise en place du projet — échouée » (S4-02-vue-projet.png, S4-03-cause.png pour la capture de l'alerte seule).
  3. Clic sur « Relancer l'étape échouée » → statut « Construction », « Étape 6/13 — Implémentation (1/3 tâches) », 38 % (S4-04-apres-relance.png).
  4. Attente d'environ 12 s → « 13/13 étapes terminées », statut « Attente déploiement » (S4-05-final.png).
- Textes exacts :
  - Carte : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » et « À relancer »
  - Alerte : « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. », plus un bloc repliable « Détails techniques »
  - En-tête du journal : « Mise en place du projet · échouée · 2e essai · 1 échange avec l'IA · Consommation : 4,7k jetons · arrêt anormal »
  - Lignes du journal : « ● Analyse de la consigne (simulation) » et « ✗ 3 tests ne passent pas (simulation) »
  - Fin : « Construction terminée — prochaine étape : approuver le déploiement. »
- Contrôles sans libellé : aucun
- Hésitations : aucune. Je n'ai eu besoin d'ouvrir ni les « Détails techniques » ni le journal brut.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord ».
  2. Clic sur la carte « Suivi de plantes » → la page projet s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) », avec le bandeau « Construction terminée — prochaine étape : approuver le déploiement. » (S5-01-vue-projet.png).
  3. Clic sur l'onglet « Artefacts » → on y trouve le dossier du projet (/tmp/ux/ws/suivi-de-plantes, boutons « Copier » et « Ouvrir le dossier »), puis « Documents clés » : Audit de conformité, Spécification, Journal de progression. Suit l'arborescence docs/ (ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json) et CLAUDE.md. L'audit de conformité s'affiche par défaut (S5-02-artefacts.png).
  4. Clic sur « Journal de progression » → la liste horodatée s'affiche (S5-03-rapport.png).
  5. Clic sur l'onglet « Déploiement » → formulaire d'approbation (S5-04-decision-deploiement.png).
- Textes exacts :
  - Audit : tableau Fonctionnalité / Statut / Constat / Captures. « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
  - Progression : « 14:21 — dossier du projet créé », « T01 terminé (Commande de base) », « T02 terminé (Logique métier) », « T03 terminé (Sortie utilisateur) », « vérification finale OK — prêt à déployer »
  - « Prêt à déployer — approbation requise » / « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
  - Bouton : « Approuver le déploiement »
- Contrôles sans libellé : aucun
- Hésitations : je n'ai trouvé aucun document intitulé « rapport de fin ». Ce qui s'en rapproche le plus, ce sont « Journal de progression » et « Audit de conformité ». Je n'ai pas ouvert l'onglet Construction dans ce scénario : les tâches n'ont été vues qu'à travers le journal de progression et le fichier tasks.json de l'arborescence. Je n'ai pas approuvé le déploiement.

## S6 — Réglages
- Résultat : réussi
- Actions : 3 (plus 1 rechargement de page pour vérifier et 1 défilement)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Réglages » dans la navigation principale → page « Réglages » avec les sections Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles et Réglages avancés (repliés). Chaque réglage a un texte d'explication (S6-01-reglages-haut.png).
  2. Défilement jusqu'en bas de la page → on voit la barre « Aucune modification en attente » avec le bouton « Enregistrer » (S6-02-reglages-bas.png).
  3. Saisie de 2 dans « Tâches en parallèle par projet » (la valeur était 1) → le statut passe à « Modifications non enregistrées ».
  4. Clic sur « Enregistrer » → « Réglages enregistrés à 14:25 » (S6-03-apres-modif.png).
  5. Rechargement de /settings → le champ affiche toujours 2.
- Textes exacts :
  - « Aucune modification en attente », puis « Modifications non enregistrées », puis « Réglages enregistrés à 14:25 »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (le bouton « Envoyer un test » est désactivé)
  - « Aucune mise à jour autorisée pour l'instant »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (la case « Exposer pj-gen sur le réseau local » est désactivée)
  - « clé requise pour activer » (Context7 et Exa)
- Contrôles sans libellé : aucun
- Hésitations : aucune. Le bouton « Enregistrer » ne se voit qu'en bas d'une page longue (environ 3 060 px de haut).

**Autres constats factuels :**
- Les cartes du tableau de bord ont un nom accessible où le pourcentage est en double : « 31 % 31 », « 100 % 100 ».
- La carte « Suivi de plantes » affiche « 13/13 · Tâches 3/3 », sans le mot « Étape » que portent les autres cartes.
- La console du navigateur ne contient ni erreur ni avertissement.
