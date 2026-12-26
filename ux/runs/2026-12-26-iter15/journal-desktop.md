# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord → section « À traiter (3) » avec les 3 projets semés, « Constructions actives (0/2) », bouton « Nouveau projet » à côté du titre (S1-01-dashboard.png)
  2. Clic « Nouveau projet » → fenêtre « Nouveau projet » avec les champs Titre du projet, Description du projet, « Maquette (optionnel) », Taille du projet (Auto par défaut) et Modèle (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie du titre « Minuteur pomodoro » et de la description → le bouton s'active (S1-02-formulaire.png)
  4. Clic « Créer et démarrer le cadrage » → arrivée sur la page du projet, statut « Cadrage », onglet Cadrage sélectionné. Le message de l'utilisateur est affiché, la réponse de l'assistant est déjà là (S1-03-apres-creation.png, S1-04-premiere-reponse.png)
- Textes exacts affichés :
  - Avant de remplir : « Indique un titre et décris ton projet pour pouvoir le créer. »
  - Assistant : « Bien reçu ! (mode simulation) » / « Quelques questions pour cadrer le projet : » / « Qui sont les utilisateurs cibles ? » / « As-tu une préférence de technologies (langage, outils) ? » / « Réponds ci-dessous : la spécification sera rédigée dès ta réponse. »
  - « Taille proposée : Produit minimal »
  - Champ de réponse : « Ta réponse : la spécification sera rédigée dès l’envoi »
  - Bandeau global : « Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé : aucun. Deux éléments `status` sont vides (sous l'en-tête du projet).
- Hésitations : aucune. La réponse du cadrage était déjà affichée quand la page s'est ouverte : je n'ai vu aucun état d'attente intermédiaire.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6 (clic Tableau de bord, clic carte, saisie, Envoyer, Valider et lancer, Lancer)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Tableau de bord » (fil de retour), puis clic sur la carte « Carnet de recettes », marquée « Ta réponse est attendue » → onglet Cadrage avec les deux questions et les boutons de suggestion « Qui sont les utilisateurs cibles ? » / « Préférence de technologies ? » (S2-01-cadrage.png)
  2. Saisie de « Moi seul, stack libre » puis clic « Envoyer » → mon message apparaît, avec un statut « Chargement… » (S2-02-reponse-envoyee.png)
  3. Attente de 3 s → statut « Spécification prête ». La spécification s'affiche en haut de l'onglet (Objectif / Fonctionnalités F1, F2 / Hors périmètre) et un bouton « Valider et lancer la construction » apparaît (S2-03-spec.png)
  4. Clic « Valider et lancer la construction » → fenêtre de confirmation « Lancer la construction ? » (S2-05-confirmation.png). La capture S2-04-apres-validation.png a été prise avant que je voie cette fenêtre : la page avait l'air identique.
  5. Clic « Lancer » → statut « Construction », bascule automatique sur l'onglet Construction, « Étape 3/13 — Architecture » (S2-06-apres-lancement.png)
- Textes exacts affichés :
  - « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis en cliquant à nouveau sur « Générer la spécification ». » (affiché deux fois : dans le statut sous l'en-tête et dans l'en-tête de la spécification)
  - Assistant : « C'est noté (mode simulation) : « Moi seul, stack libre ». » / « J'ai ce qu'il faut : je rédige la spécification maintenant. Relis-la puis valide-la pour lancer la construction. »
  - Dans le fil : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - « Spécification rédigée : elle s’affiche en haut de cet onglet. » avec un bouton « Voir la spécification »
  - Confirmation : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons « Revenir » (focus par défaut) et « Lancer »
- Contrôles sans libellé : un titre `heading level=2` sans nom propre, qui contient le bouton « Spécification générée — Projet simulé ».
- Hésitations : après « Valider et lancer la construction », rien n'a changé dans la zone principale. La fenêtre de confirmation n'est apparue qu'en dehors de `main` dans l'arbre d'accessibilité, et j'ai dû la chercher.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (observation seule, sur l'onglet Construction ouvert automatiquement)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement → « Étape 3/13 — Architecture », 15 %. Liste des 13 étapes avec leur état (« terminée : », « en cours : », « à venir : ») et leur durée. Le journal affiche « Maquette terminée en 1s » et « Étude d’inspiration visuelle terminée en 1s » (S3-01-construction.png)
  2. Au bout de +3 s → « Étape 6/13 — Implémentation (1/3 tâches) », 38 %. L'en-tête affiche « Étape en cours : Implémentation (tâche T02) ». La section « Tâches » est apparue : T01 terminée, T02 en cours (S3-02-construction.png)
  3. Au bout de +3 s → « Étape 10/13 — Audit de conformité », 69 % (S3-03-construction.png)
  4. Au bout de +5 s → statut « Attente déploiement », « 13/13 étapes terminées », 100 %. Un bandeau de fin s'affiche, l'onglet devient « Déploiement (déploiement à approuver) », T01 à T03 sont terminées (S3-04-final.png)
- Textes exacts affichés :
  - « L’étape « Architecture » démarre — le journal s’affichera ici dès les premières actions de l’IA. »
  - « 1 ligne technique masquée (commandes, identifiants de session) » / bouton « Afficher les détails techniques »
  - Fin : « Construction terminée — prochaine étape : approuver le déploiement. » + bouton « Voir le déploiement »
  - Journal final : « Documentation · réussie · 3 échanges avec l’IA · Consommation : 4,7k jetons »
  - Deux étapes sont marquées « automatique » au lieu d'une durée : « Contrôle de la demande » et « Vérification finale »
- Contrôles sans libellé : aucun
- Hésitations : aucune

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3 (Tableau de bord, carte du projet, Relancer)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → la carte « Convertisseur echec » est en tête de « À traiter (4) » : « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, cause sur la carte, étiquette « À relancer » (S4-01-liste-echec.png)
  2. Clic sur la carte → une alerte s'affiche sous l'en-tête avec la cause et un bouton « Relancer l’étape échouée ». L'étape 5 est marquée « échec : » (S4-02-projet-echec.png, S4-03-cause.png)
  3. Clic « Relancer l’étape échouée » → statut « Construction », confirmation affichée, l'étape passe « en cours : » (S4-04-apres-relance.png)
  4. Attente d'environ 8 s → « Attente déploiement », « 13/13 étapes terminées », 100 % (S4-05-final.png)
- Textes exacts affichés :
  - Carte : « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » / « À relancer »
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. » / bouton « Détails techniques »
  - Barre de progression : « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · … · 3 tests ne passent pas (échec simulé). »
  - Après le clic : « Relance prise en compte : l’étape « Mise en place du projet » repart. »
  - Fin : « Construction terminée — prochaine étape : approuver le déploiement. »
- Contrôles sans libellé : aucun
- Hésitations : aucune. Le compteur affichait déjà « 1 relance » avant que je relance moi-même (son infobulle parle de relances automatiques).

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5 (Tableau de bord, carte, onglet Livrables, Spécification, onglet Construction)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → clic « Suivi de plantes » → la page s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) » (S5-01-projet.png, S5-02-decision-deploiement.png)
  2. Clic sur l'onglet « Livrables » → chemin du dossier avec les boutons Copier / Ouvrir le dossier. « Documents clés » contient Rapport de fin, Spécification et Journal de progression, avec l'arborescence des fichiers (docs/…, CLAUDE.md). Le rapport de fin s'affiche par défaut sous forme de tableau F1/F2, « ok » (S5-03-livrables-rapport.png)
  3. Clic « Spécification » → la spécification s'affiche à la place du rapport (S5-04-spec.png)
  4. Clic sur l'onglet « Construction » → « 13/13 étapes terminées », tâches T01 à T03 terminées (S5-05-taches.png)
- Textes exacts affichés :
  - « Construction terminée — prochaine étape : approuver le déploiement. » (ici sans bouton « Voir le déploiement »)
  - « Prêt à déployer — approbation requise » / « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - Champ « Consignes de déploiement (cible, accès, domaine…) » / « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l’onglet Cadrage. Ces consignes sont transmises à l’assistant de déploiement. »
  - Bouton « Approuver le déploiement » (non cliqué)
  - Rapport : « Rapport de fin — Audit de conformité — passe 1 ». Colonnes Fonctionnalité / Statut / Constat / Captures. « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
- Contrôles sans libellé : aucun
- Hésitations : aucune

## S6 — Réglages
- Résultat : réussi
- Actions : 4 (lien Réglages, saisie, Enregistrer, rechargement de la page pour vérifier)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Réglages » dans la navigation principale → page en plusieurs sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, et « Réglages avancés » repliés. Le pied de page affiche « Aucune modification en attente » à côté d'un bouton « Enregistrer » (S6-01-reglages-haut.png)
  2. Défilement jusqu'en bas (S6-02-reglages-bas.png)
  3. Passage de « Projets construits en même temps (max) » de 2 à 3 → le statut devient « Modifications non enregistrées »
  4. Clic « Enregistrer » → « Réglages enregistrés à 21:03 » (S6-03-apres-modif.png)
  5. Rechargement de /settings → la valeur 3 est conservée (S6-04-apres-rechargement.png)
- Textes exacts affichés :
  - « Aucune modification en attente » → « Modifications non enregistrées » → « Réglages enregistrés à 21:03 »
  - Chaque réglage a une phrase d'explication, par exemple « Nombre de projets dont la construction avance en parallèle. Les autres attendent leur tour dans la file. » ou « Garde-fou : un assistant qui dépasse ce montant est arrêté. 0 = pas de limite. »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (« Envoyer un test » est désactivé)
  - « clé requise pour activer » (Context7 et Exa)
  - « Aucune mise à jour autorisée pour l’instant »
  - Accès réseau local, case désactivée : « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
- Contrôles sans libellé : aucun
- Hésitations : aucune. Le réglage « Publier les projets en privé par défaut » (section GitHub) n'a pas de phrase d'explication, contrairement aux autres.

**Note pour la suite :** ces scénarios ont modifié l'état de l'application de test. « Carnet de recettes » et « Convertisseur echec » sont maintenant en « Attente déploiement ». Le projet « Minuteur pomodoro » a été créé. « Projets construits en même temps (max) » vaut 3 au lieu de 2. Si l'itération suivante doit repartir des mêmes données de départ, il faut les semer à nouveau.
