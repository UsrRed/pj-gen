# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 5 (clic « Nouveau projet », saisie du titre, saisie de la description, clic « Créer et démarrer le cadrage », clic sur le lien « Tableau de bord » du fil d'Ariane pour vérifier que le projet apparaît)
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord → titre « Tableau de bord », bouton « Nouveau projet », section « À traiter (3) » avec Convertisseur echec, Suivi de plantes et Carnet de recettes. En haut, un bandeau « Mode démonstration » (S1-01-dashboard.png).
  2. Clic « Nouveau projet » → fenêtre « Nouveau projet » avec les champs Titre du projet et Description du projet, un bouton « Maquette (optionnel) », une liste « Taille du projet » (Auto par défaut) et une liste « Modèle » (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé, avec le texte « Indique un titre et décris ton projet pour pouvoir le créer. »
  3. Saisie du titre et de la description → formulaire rempli (S1-02-formulaire.png).
  4. Clic « Créer et démarrer le cadrage » → la page projet « Minuteur pomodoro » s'ouvre : « Statut : Cadrage », onglet Cadrage sélectionné. On y voit mon message (21:14) et déjà la réponse de l'assistant (S1-03-apres-creation.png, S1-04-cadrage-reponse.png).
  5. Clic sur le lien « Tableau de bord » → le projet Minuteur pomodoro est listé dans « À traiter (4) » avec « Statut : Cadrage » et « Ta réponse est attendue ».
- Textes exacts :
  - Réponse de l'assistant : « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : / Qui sont les utilisateurs cibles ? / As-tu une préférence de technologies (langage, outils) ? / Réponds ci-dessous : dès que j'aurai ta réponse, je rédigerai la spécification. »
  - « Taille proposée : Produit minimal »
  - Boutons de suggestion : « Qui sont les utilisateurs cibles ? » et « Préférence de technologies ? »
  - Bandeau : « Mode démonstration : aucune IA n'est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé : aucun repéré.
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 5 (clic sur la carte Carnet de recettes, saisie « Moi seul, stack libre », clic « Envoyer », clic « Valider et lancer la construction », clic « Lancer » dans la confirmation)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → onglet Cadrage avec les questions de l'assistant, une zone de saisie « Précisions, réponses aux questions… », un bouton « Envoyer » (désactivé) et un bouton « Générer la spécification » (S2-01-cadrage-attente.png).
  2. Saisie et clic « Envoyer » → mon message s'affiche, puis un statut « Chargement… ».
  3. Attente de 3 s → statut « Spécification prête ». La SPEC s'affiche en haut de l'onglet, sous le titre « Spécification générée — Projet simulé », avec les rubriques Objectif, Fonctionnalités F1/F2 et Hors périmètre. On y trouve aussi un bouton « Ouvrir dans Livrables » (S2-02-reponse-envoyee.png, S2-03-spec.png).
  4. Clic « Valider et lancer la construction » → fenêtre de confirmation « Lancer la construction ? » (S2-04-apres-validation.png, S2-04b-confirmation.png).
  5. Clic « Lancer » → « Statut : Construction », l'onglet Construction s'ouvre tout seul, « Étape 3/13 — Architecture » (S2-05-apres-lancement.png).
- Textes exacts :
  - Réponse de l'assistant : « C'est noté (mode simulation) : « Moi seul, stack libre ». » / « J'ai ce qu'il faut : je rédige la spécification. Elle s'affichera en haut de cet onglet — relis-la, puis valide-la pour lancer la construction. »
  - Statut : « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Message dans la conversation : « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Confirmation : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons « Revenir » (sélectionné par défaut) et « Lancer ».
  - Après le lancement, le texte au survol de « Taille » ajoute « Taille figée à la validation de la spécification ».
- Contrôles sans libellé : le titre de niveau 2 qui contient le bouton repliable « Spécification générée — Projet simulé » n'a pas de nom propre ; son nom vient du bouton qu'il contient.
- Hésitations : aucune. Le bouton « Valider et lancer la construction » se trouve sous la conversation, pas à côté de la SPEC affichée en haut.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (uniquement des attentes ; l'onglet Construction était déjà ouvert après S2)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement → « Étape 3/13 — Architecture », 15 %. La liste des 13 étapes porte les préfixes « terminée : / en cours : / à venir : ». Le journal affiche « L'étape « Architecture » démarre — le journal s'affichera ici dès les premières actions de l'IA. » (S3-01-construction.png).
  2. Après +3 s → « Étape 6/13 — Implémentation (2/3 tâches) », 38 %. L'en-tête indique « Étape en cours : Implémentation (tâche T03) ». Une section Tâches liste T01 et T02 terminées, T03 en cours. Le journal affiche « Implémentation T03 · en cours » (S3-02-construction.png).
  3. Après +3 s → « Étape 10/13 — Audit de conformité », 69 % (S3-03-construction.png).
  4. Après +3 s → « 13/13 étapes terminées », 100 %, « Statut : Attente déploiement ». Un bandeau de fin s'affiche avec un bouton « Voir le déploiement », et l'onglet devient « Déploiement (déploiement à approuver) » (S3-04-final.png).
- Textes exacts :
  - « Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal final : « Documentation · réussie · 3 échanges avec l'IA · Consommation : 4,7k jetons » / « Analyse de la consigne (simulation) » / « Tous les tests passent (simulation) » / « 2 lignes techniques masquées (commandes, identifiants de session) »
  - Les étapes « Contrôle de la demande » et « Vérification finale » sont marquées « automatique » à la place d'une durée, et leur bouton est désactivé.
  - Une section « Petite modification rapide » apparaît en fin de construction, ainsi qu'un bouton « Demander une amélioration ».
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Le nombre d'étapes restantes se déduit de « Étape n/13 ».

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3 (lien « Tableau de bord », clic sur la carte Convertisseur echec, clic « Relancer l'étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → la carte Convertisseur echec est en tête de « À traiter (4) » : « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, la cause de l'échec et la mention « À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte → « Statut : Échec », « Étape échouée : Mise en place du projet », un bandeau d'alerte avec la cause et le bouton « Relancer l'étape échouée ». La liste des étapes indique « échec : Mise en place du projet » ; les tâches T02 et T03 indiquent « attend T01 » (S4-02-projet-echec.png, S4-03-cause.png [capture du bandeau seul]).
  3. Clic « Relancer l'étape échouée » → aucune confirmation demandée. Le statut passe à « Construction » et un message confirme la relance (S4-04-apres-relance.png).
  4. Attente d'environ 8 s → « 13/13 étapes terminées », « Statut : Attente déploiement », bandeau « Construction terminée — prochaine étape : approuver le déploiement. » (S4-05-final.png).
- Textes exacts :
  - Carte du tableau de bord : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » + « À relancer »
  - Bandeau d'alerte : « L'étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. » Boutons « Détails techniques » et « Relancer l'étape échouée ».
  - Statut de progression : « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l'IA · … · 3 tests ne passent pas (échec simulé). » Le texte au survol de « 1 relance » : « Nombre de fois où cette étape a été relancée. Quand une étape échoue pour une raison passagère, pj-gen la relance tout seul avant de te la signaler ; tes propres relances comptent aussi. »
  - Après la relance : « Relance prise en compte : l'étape « Mise en place du projet » repart. »
- Contrôles sans libellé : sur les tâches, le texte au survol « En attente de » est un libellé incomplet (le contenu visible est « attend T01 »).
- Hésitations : aucune.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5 (lien « Tableau de bord », clic sur la carte Suivi de plantes, onglet Livrables, bouton « Spécification », onglet Construction)
- Retours arrière / impasses : 0. Deux références d'éléments étaient périmées côté outil ; je les ai recliquées via le rôle de l'élément. Ce n'est pas une impasse à l'écran.
- Étapes :
  1. Clic sur la carte Suivi de plantes → « Statut : Attente déploiement ». La page s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) », avec le bandeau « Construction terminée — prochaine étape : approuver le déploiement. » (S5-01-projet.png).
  2. Contenu de l'onglet Déploiement → région « Prêt à déployer — approbation requise », zone de saisie des consignes, bouton « Approuver le déploiement » (S5-02-decision-deploiement.png). Je n'ai pas approuvé.
  3. Onglet Livrables → chemin du dossier `/tmp/ux/ws/suivi-de-plantes` avec les boutons « Copier » et « Ouvrir le dossier ». Une section « Documents clés » propose Rapport de fin, Spécification et Journal de progression, suivie de l'arborescence des fichiers (docs/…, CLAUDE.md). Le Rapport de fin est affiché par défaut : tableau Fonctionnalité / Statut / Constat / Captures, avec F1 et F2 à « ok » (S5-03-livrables.png).
  4. Clic « Spécification » → la SPEC s'affiche à la place du rapport (S5-04-spec.png).
  5. Onglet Construction → « 13/13 étapes terminées », 100 %, tâches T01, T02 et T03 « terminée » (S5-05-taches.png).
- Textes exacts :
  - « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - Libellé de la zone de saisie : « Consignes de déploiement (cible, accès, domaine…) » ; aide : « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
  - Rapport : « Rapport de fin — Audit de conformité — passe 1 » ; « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » ; « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## S6 — Réglages
- Résultat : réussi
- Actions : 4 (clic « Réglages », modification de « Projets construits en même temps (max) » de 2 à 3, clic « Enregistrer », rechargement de la page pour vérifier)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Réglages » → la page s'ouvre avec un fil d'Ariane. On y trouve les sections Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles et Réglages avancés (repliée). Chaque réglage a une phrase d'explication. En bas, un statut et le bouton « Enregistrer » (S6-01-reglages-haut.png).
  2. Changement de la valeur de 2 à 3 → le statut passe de « Aucune modification en attente » à « Modifications non enregistrées ».
  3. Clic « Enregistrer » → le statut affiche « Réglages enregistrés à 21:16 » (S6-02-reglages-bas-apres-modif.png).
  4. Rechargement de /settings → le champ vaut toujours « 3 » (S6-03-reglages-page-complete.png, capture pleine page car la page est longue).
- Textes exacts :
  - « Aucune modification en attente » → « Modifications non enregistrées » → « Réglages enregistrés à 21:16 »
  - Notifications : « Saisis une adresse de notification pour pouvoir envoyer un test. » (bouton « Envoyer un test » désactivé)
  - Mise à jour : « Aucune mise à jour autorisée pour l'instant » + bouton « Autoriser la mise à jour » (non cliqué)
  - Accès réseau local : case désactivée avec « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » et l'avertissement « Aucune authentification : n'active ceci que sur un réseau de confiance — tout appareil du réseau pourra piloter pj-gen. »
  - Intégrations : « clé requise pour activer » pour Context7 et pour Exa.
- Contrôles sans libellé : aucun. Le réglage « Publier les projets en privé par défaut » est le seul sans phrase d'explication.
- Hésitations : aucune. La console du navigateur ne contient aucune erreur ni aucun avertissement sur toute la session.

Une modification persiste après la session : le réglage « Projets construits en même temps (max) » vaut maintenant 3 au lieu de 2. Les états de départ ont aussi changé : Carnet de recettes et Convertisseur echec sont maintenant en « Attente déploiement », et le projet « Minuteur pomodoro » a été créé.
