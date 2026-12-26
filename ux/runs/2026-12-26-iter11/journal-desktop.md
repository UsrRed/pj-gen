# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 3 (clic « Nouveau projet », saisie du titre et de la description, clic « Créer et démarrer le cadrage »)
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord → titre « Tableau de bord », bouton « Nouveau projet », bloc quota, sections « Constructions actives (0/2) », « À traiter (3) » et « Autres projets ». Un bandeau signale le mode démonstration (S1-01-dashboard.png).
  2. Clic « Nouveau projet » → une fenêtre « Nouveau projet » s'ouvre. Elle contient : Titre du projet, Description du projet (texte d'exemple « Décris ton projet… »), un bouton « Maquette (optionnel) », une liste « Taille du projet » (Auto par défaut) et une liste « Modèle » (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé, avec le message « Indique un titre et décris ton projet pour pouvoir le créer. »
  3. Saisie de « Minuteur pomodoro » et de la description → le bouton « Créer et démarrer le cadrage » devient actif (S1-02-formulaire.png).
  4. Clic « Créer et démarrer le cadrage » → la page du projet s'ouvre (/projects/…) : titre « Minuteur pomodoro », « Statut : Cadrage », « Taille : Produit minimal », onglet « Cadrage » sélectionné. Mon message apparaît dans la conversation (S1-03-apres-creation.png).
  5. La réponse de l'assistant est déjà là (S1-04-premiere-reponse.png).
- Textes exacts :
  - « Bien reçu ! (mode simulation) »
  - « Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? / As-tu une préférence de technologies (langage, outils) ? »
  - « Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Taille proposée : Produit minimal »
  - Deux boutons de suggestion : « Qui sont les utilisateurs cibles ? » et « Préférence de technologies ? »
  - Bandeau : « Mode démonstration : aucune IA n'est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé : un élément « connecté » dans l'en-tête, sans rôle (un générique avec seulement un titre).
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6 (clic sur le lien Tableau de bord du fil d'Ariane, clic sur la carte « Carnet de recettes », saisie, « Envoyer », « Générer la spécification », « Valider et lancer la construction », « Lancer » ; la navigation du départ compte avec S2)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → clic sur la carte « Carnet de recettes » (« Statut : Cadrage — Ta réponse est attendue ») → la conversation affiche les questions de l'assistant (S2-01-cadrage.png).
  2. Saisie de « Moi seul, stack libre » puis clic « Envoyer » → mon message s'affiche, puis un état « Chargement… ». Environ 1 s plus tard, l'assistant répond. Les 2 premiers messages sont repliés derrière le bouton « Afficher les 2 messages précédents » (S2-02-reponse.png).
  3. Clic « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé) et la ligne « Génération de la spécification en cours… » apparaît. Après environ 3 s, le statut passe à « Spécification prête ». Le bloc « Spécification générée » s'affiche en haut de l'onglet Cadrage, avec les sections Objectif, Fonctionnalités F1 et F2, et Hors périmètre (S2-03-spec.png).
  4. Clic « Valider et lancer la construction » → une fenêtre de confirmation « Lancer la construction ? » s'ouvre. Rien ne change dans la zone principale (S2-04-apres-validation.png).
  5. Clic « Lancer » → le statut passe à « Construction » et l'onglet « Construction » s'ouvre tout seul. Le texte « Étape 3/13 — Architecture » est affiché, avec un bouton « Suspendre » (S2-05-construction-lancee.png).
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - Message de statut : « La spécification est prête : relis-la, puis valide-la pour lancer la construction. »
  - « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Fenêtre de confirmation : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons « Revenir » (sélectionné par défaut) et « Lancer ».
  - Bulle de la taille après validation : « … Taille figée à la validation de la spécification »
- Contrôles sans libellé : aucun.
- Hésitations : après le clic « Valider et lancer la construction », la zone principale n'avait pas changé. J'ai dû chercher la fenêtre de confirmation dans l'arbre d'accessibilité pour la trouver.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 clic (observation seule : 3 attentes de 3 s)
- Retours arrière / impasses : 0
- Étapes :
  1. Instant 1 → « Étape 3/13 — Architecture », 15 %, barre de progression. La liste des 13 étapes marque chacune « terminée : », « en cours : » ou « à venir : », avec sa durée. Le panneau « Journal » indique « Architecture · en cours » (S3-01-construction.png).
  2. Instant 2 (+3 s) → « Étape 6/13 — Implémentation (1/3 tâches) », 38 %. Une section « Tâches » est apparue : T01 « Commande de base » terminée (étiquette « fondations »), T02 « Logique métier » en cours (S3-02-implementation.png).
  3. Instant 3 (+3 s) → « Étape 10/13 — Audit de conformité », 69 % (S3-03-audit.png).
  4. État final (+3 s) → « 13/13 étapes terminées », 100 %, « Statut : Attente déploiement ». L'onglet devient « Déploiement (déploiement à approuver) ». Le bouton « Suspendre » est remplacé par « Demander une amélioration » (S3-04-final.png).
- Textes exacts :
  - « L'étape « Architecture » démarre — le journal s'affichera ici dès les premières actions de l'IA. »
  - Bannière de fin : « Construction terminée — prochaine étape : approuver le déploiement. », avec le bouton « Voir le déploiement »
  - Journal final : « Documentation · réussie · 3 échanges avec l'IA · Consommation : 4,7k jetons », « ● Analyse de la consigne (simulation) », « ✓ Tous les tests passent (simulation) »
  - Case à cocher : « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - « Contrôle de la demande » et « Vérification finale » sont marquées « automatique », sans durée, et leurs boutons sont désactivés.
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3 (lien Tableau de bord, carte « Convertisseur echec », « Relancer l'étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → la carte « Convertisseur echec » est en tête de « À traiter (4) » : « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, cause et badge « À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte → la page du projet s'ouvre sur l'onglet Construction. Une alerte en haut donne la cause et le bouton « Relancer l'étape échouée ». L'étape 5 est marquée « échec : ». Les tâches T01 à T03 sont « à faire » et leurs boutons sont désactivés (S4-02-vue-projet.png, S4-03-cause.png pour la capture de l'alerte).
  3. Clic « Relancer l'étape échouée » → pas de fenêtre de confirmation. Le statut passe à « Construction » et le texte « Étape 6/13 — Implémentation (1/3 tâches) », 38 %, est affiché presque tout de suite (S4-04-apres-relance.png).
  4. Attente d'environ 13 s → « 13/13 étapes terminées », avec la bannière « Construction terminée — prochaine étape : approuver le déploiement. » et l'onglet « Déploiement (déploiement à approuver) » (S4-05-final.png).
- Textes exacts :
  - Carte : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » et « À relancer »
  - Alerte : « L'étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. » / un bouton « Détails techniques »
  - Statut de la progression : « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l'IA · Consommation : 4,7k jetons · arrêt anormal », « ✗ 3 tests ne passent pas (simulation) »
  - Bulle sur « 1 relance » : « Nombre de fois où cette étape a été relancée. Quand une étape échoue pour une raison passagère, pj-gen la relance tout seul avant de te la signaler ; tes propres relances comptent aussi. »
  - T02 et T03 : « attend T01 » (bulle « En attente de »)
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Je n'ai pas ouvert « Détails techniques ».

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5 (lien Tableau de bord, carte « Suivi de plantes », onglet « Livrables », « Spécification », onglet « Déploiement »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Suivi de plantes » → la page du projet s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) ». On y voit « Statut : Attente déploiement » et la bannière « Construction terminée — prochaine étape : approuver le déploiement. » (S5-01-vue-projet.png).
  2. Clic sur l'onglet « Livrables » → la page affiche « Dossier du projet : /tmp/ux/ws/suivi-de-plantes » avec les boutons « Copier » et « Ouvrir le dossier ». La partie « Documents clés » liste Rapport de fin, Spécification et Journal de progression. L'arborescence montre docs/ (design, ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json) et CLAUDE.md. Le rapport de fin est affiché par défaut (S5-02-livrables-rapport.png).
  3. Clic sur « Spécification » → le panneau de droite remplace le rapport par la spécification (S5-03-spec.png).
  4. Clic sur l'onglet « Déploiement » → la section « Prêt à déployer — approbation requise » contient un champ de consignes et le bouton « Approuver le déploiement » (S5-04-decision-deploiement.png). Je n'ai pas cliqué sur ce bouton.
- Textes exacts :
  - Rapport de fin, « Audit de conformité — passe 1 » : un tableau avec les colonnes Fonctionnalité / Statut / Constat / Captures. Lignes : « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
  - Descriptions des documents : « Audit de conformité : chaque fonctionnalité de la spécification, vérifiée une à une », « Ce qui a été demandé et validé », « Ce qui a été fait, étape par étape »
  - Déploiement : « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - Aide du champ : « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
- Contrôles sans libellé : les dossiers « docs » et « design » sont des éléments génériques cliquables qui ont un titre mais pas de rôle bouton.
- Hésitations : les tâches ne figurent pas dans « Documents clés ». Je les ai seulement vues sous la forme du fichier `tasks.json` dans l'arborescence, et je n'ai pas ouvert l'onglet Construction pour ce projet.

## S6 — Réglages
- Résultat : réussi
- Actions : 5 (lien « Réglages », saisie de « 2 » dans « Tâches en parallèle par projet », « Enregistrer », adresse de départ rechargée, lien « Réglages » pour vérifier)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Réglages » dans l'en-tête → la page Réglages s'ouvre, avec le fil d'Ariane « Tableau de bord › Réglages » (S6-01-reglages-haut.png). Ses sections sont : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, et un bloc replié « Réglages avancés (modèle et limites par étape) ». Chaque réglage visible a un texte d'explication.
  2. Touche Fin → bas de la page, avec la barre « Aucune modification en attente » et le bouton « Enregistrer » (S6-02-reglages-bas.png).
  3. Saisie de « 2 » dans « Tâches en parallèle par projet » (au lieu de 1) → la barre indique « Modifications non enregistrées ».
  4. Clic « Enregistrer » → « Réglages enregistrés à 15:00 » (S6-03-apres-modification.png).
  5. Rechargement de l'adresse de départ puis retour dans Réglages → le champ vaut toujours « 2 » (S6-04-verification-rechargement.png).
- Textes exacts :
  - « Aucune modification en attente » → « Modifications non enregistrées » → « Réglages enregistrés à 15:00 »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (le bouton « Envoyer un test » est désactivé)
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (la case « Exposer pj-gen sur le réseau local » est désactivée)
  - « Aucune authentification : n'active ceci que sur un réseau de confiance — tout appareil du réseau pourra piloter pj-gen. »
  - « Aucune mise à jour autorisée pour l'instant », avec le bouton « Autoriser la mise à jour »
  - Context7 et Exa : « clé requise pour activer » (les boutons « Enregistrer la clé » sont désactivés)
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Je n'ai pas déplié les réglages avancés. La console n'affiche ni erreur ni avertissement.

Les captures sont dans `/out/`, avec les noms indiqués à chaque étape.

**État laissé par les tests :**
- Le projet « Minuteur pomodoro » a été créé.
- « Carnet de recettes » et « Convertisseur echec » attendent maintenant l'approbation du déploiement.
- Le réglage « Tâches en parallèle par projet » vaut 2 au lieu de 1.
