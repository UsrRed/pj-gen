# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur `/` → j'ai vu le tableau de bord avec « À traiter (3) », « Constructions actives (0/2) », « Autres projets » et un bandeau « Mode démonstration » (S1-01-dashboard.png).
  2. Clic sur « Nouveau projet » (en haut à droite du titre « Tableau de bord ») → une fenêtre « Nouveau projet » s'ouvre. Elle contient les champs Titre du projet, Description du projet, « Maquette (optionnel) », une liste Taille du projet (par défaut « Auto — laisser le cadrage décider ») et une liste Modèle (par défaut « selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie du titre « Minuteur pomodoro » → pas de changement visible.
  4. Saisie de la description → formulaire rempli (S1-02-formulaire.png).
  5. Clic sur « Créer et démarrer le cadrage » → j'arrive sur la page du projet `/projects/047730e0-…`. On y voit le titre « Minuteur pomodoro » et « Statut : Cadrage », l'onglet Cadrage est sélectionné et la description apparaît comme message « Toi : » (S1-03-apres-creation.png).
  6. La première réponse de l'assistant était déjà là lors de la capture suivante (S1-04-cadrage.png). Elle comporte deux questions et deux boutons de suggestion : « Qui sont les utilisateurs cibles ? » et « Préférence de technologies ? ».
- Textes exacts :
  - Dans le formulaire, avant saisie : « Indique un titre et décris ton projet pour pouvoir le créer. »
  - Réponse de l'assistant : « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? As-tu une préférence de technologies (langage, outils) ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - Sous la réponse : « Taille proposée : Produit minimal »
  - Bandeau du haut : « Mode démonstration : aucune IA n'est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé : aucun. Un nœud `status` vide est présent sous l'en-tête du projet.
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 7
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le lien « Tableau de bord » du fil d'Ariane → retour au tableau de bord.
  2. Clic sur la carte « Carnet de recettes » (« Ta réponse est attendue ») → j'arrive sur l'onglet Cadrage, avec la conversation initiale et les deux questions (S2-01-cadrage.png).
  3. Saisie de « Moi seul, stack libre » dans la zone « Précisions, réponses aux questions… ».
  4. Clic sur « Envoyer » → mon message s'affiche et « Chargement… » apparaît. Environ 3 s plus tard, l'assistant répond. Les 2 premiers messages sont alors repliés derrière un bouton « Afficher les 2 messages précédents » et les boutons de suggestion disparaissent (S2-02-reponse.png).
  5. Clic sur « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé) et le message « Génération de la spécification en cours… » s'affiche. En moins de 5 s, le statut passe à « Spécification prête ». Un bloc « Spécification générée » apparaît en haut de l'onglet avec les sections Objectif, Fonctionnalités (F1, F2) et Hors périmètre, ainsi que les boutons « Ouvrir dans Livrables », « Régénérer la spécification » et « Valider et lancer la construction » (S2-03-spec.png).
  6. Clic sur « Valider et lancer la construction » → une fenêtre de confirmation « Lancer la construction ? » s'ouvre, avec les boutons « Revenir » (qui a le focus) et « Lancer » (S2-04-apres-validation.png).
  7. Clic sur « Lancer » → le statut passe à « Construction » et l'onglet Construction s'ouvre tout seul. On y lit « Étape en cours : Architecture » et un bouton « Suspendre » apparaît (S2-05-lance.png).
- Textes exacts :
  - Réponse de l'assistant : « C'est noté (mode simulation) : « Moi seul, stack libre ». / J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - Message affiché en haut de la page et dans le bloc SPEC : « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Dans le chat : « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Fenêtre de confirmation : « Lancer la construction ? — La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. »
  - Info-bulle de la taille : « … Taille figée à la validation de la spécification »
- Contrôles sans libellé : aucun.
- Hésitations : après le clic sur « Valider et lancer la construction », l'instantané de la zone principale n'avait pas changé. La fenêtre de confirmation se trouvait hors de la zone principale et je ne l'ai trouvée qu'en la cherchant.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (observation seulement, aucune action nécessaire : la vue Construction s'est ouverte toute seule)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement (S3-01-construction.png) → « Étape 3/13 — Architecture », 15 %, barre de progression. La liste des 13 étapes affiche « terminée » pour Étude d'inspiration visuelle et Maquette (1s chacune), « en cours » pour Architecture et « à venir » pour les autres. À droite, le panneau Journal indique « Architecture · en cours ».
  2. Attente de 6 s (S3-02-construction.png) → « Étape 7/13 — Finition de l'interface », 46 %. Une section « Tâches » est apparue avec T01 « Commande de base » (fondations), T02 « Logique métier » et T03 « Sortie utilisateur », toutes « terminée ». L'étape Implémentation affiche « 3/3 ».
  3. Attente de 5 s (S3-03-construction.png) → le statut du projet est passé à « Attente déploiement ».
  4. État final (S3-04-final.png) → « 13/13 étapes terminées », 100 %. Un bandeau de fin s'affiche avec un bouton « Voir le déploiement ». L'onglet se nomme désormais « Déploiement (déploiement à approuver) ». Les boutons « Demander une amélioration » et « Petite modification rapide » sont apparus. Les étapes « Contrôle de la demande » et « Vérification finale » sont marquées « automatique ».
- Textes exacts :
  - Statuts d'étape : « Étape 3/13 — Architecture », « Étape 7/13 — Finition de l'interface », « 13/13 étapes terminées »
  - Journal au démarrage d'une étape : « L'étape « Architecture » démarre — le journal s'affichera ici dès les premières actions de l'IA. » et la liste « Dernières étapes terminées : Maquette terminée en 1s / Étude d'inspiration visuelle terminée en 1s »
  - Lignes du journal : « Analyse de la consigne (simulation) », « Tous les tests passent (simulation) »
  - Fin : « Construction terminée — prochaine étape : approuver le déploiement. »
  - Case à cocher : « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Entre deux captures espacées de 5 à 6 s, la construction avançait de 3 à 4 étapes, et la dernière étape en cours n'a pas pu être capturée avant la fin.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord » → la carte « Convertisseur echec » est en tête de « À traiter », avec « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, un texte de cause et une étiquette « À relancer » (S4-01-liste.png).
  2. Clic sur la carte → la page du projet s'ouvre sur l'onglet Construction. Un encadré d'alerte en haut donne la cause et propose un bouton « Relancer l'étape échouée ». La liste des étapes marque « échec : Mise en place du projet ». Les tâches T01 à T03 sont « à faire », et T02/T03 portent « attend T01 » (S4-02-projet.png, encadré seul : S4-03-cause.png).
  3. Clic sur « Relancer l'étape échouée » → aucune confirmation n'est demandée. Le statut passe à « Construction » et la page affiche « Étape 6/13 — Implémentation (1/3 tâches) », 38 % (S4-04-relance.png).
  4. Attente d'environ 13 s (attente sur le texte « 13/13 étapes terminées ») → le statut est « Attente déploiement », le bandeau « Construction terminée — prochaine étape : approuver le déploiement. » et le bouton « Voir le déploiement » s'affichent (S4-05-final.png).
- Textes exacts :
  - Carte du tableau de bord : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » et « À relancer »
  - Encadré d'alerte : « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. » avec un bouton « Détails techniques »
  - En-tête : « Étape échouée : Mise en place du projet »
  - Statut d'étape : « Étape 5/13 — Mise en place du projet — échouée »
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l'IA · Consommation : 4,7k jetons · 3 tests ne passent pas (échec simulé). »
  - Info-bulle de « 1 relance » : « Nombre de fois où cette étape a été relancée. Quand une étape échoue pour une raison passagère, pj-gen la relance tout seul avant de te la signaler ; tes propres relances comptent aussi. »
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord » → retour à la liste.
  2. Clic sur la carte « Suivi de plantes » → la page s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) » : panneau « Prêt à déployer — approbation requise », champ de consignes et bouton « Approuver le déploiement » (S5-01-projet.png).
  3. Clic sur l'onglet « Livrables » → on y voit le dossier du projet (`/tmp/ux/ws/suivi-de-plantes`, boutons Copier et Ouvrir le dossier) et une rubrique « Documents clés » : Rapport de fin, Spécification, Journal de progression. Suivent l'arborescence `docs/` (ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json, dossier design) et CLAUDE.md. Le Rapport de fin est affiché par défaut sous forme de tableau Fonctionnalité / Statut / Constat / Captures (S5-02-livrables.png).
  4. Clic sur « Spécification » → la SPEC s'affiche à la place du rapport (S5-03-spec.png).
  5. Clic sur l'onglet « Construction » → « 13/13 étapes terminées », 100 %, et les tâches T01 à T03 « terminée » (S5-04-taches.png).
  6. Clic sur l'onglet « Déploiement » → la décision de déploiement s'affiche (S5-05-deploiement.png).
- Textes exacts :
  - « Construction terminée — prochaine étape : approuver le déploiement. »
  - « Prêt à déployer — approbation requise / La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - Aide du champ : « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
  - Rapport : « Rapport de fin — Audit de conformité — passe 1 ». Lignes : « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
  - Descriptions des documents clés : « Audit de conformité : chaque fonctionnalité de la spécification, vérifiée une à une », « Ce qui a été demandé et validé », « Ce qui a été fait, étape par étape »
- Contrôles sans libellé : aucun. Le panneau Déploiement contient un `generic` vide (ref e1553) à côté du champ de consignes.
- Hésitations : aucune. Le déploiement n'a pas été approuvé, car le scénario demande seulement de trouver la prochaine action.

## S6 — Réglages
- Résultat : réussi
- Actions : 5 (plus un défilement avec la touche Fin)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Réglages » dans la navigation principale → la page Réglages s'ouvre. Haut de la page (S6-01-reglages-haut.png) : section Construction avec « Projets construits en même temps (max) » = 2, « Assistants IA actifs en même temps (max) » = 4, « Tâches en parallèle par projet » = 1, « Modèle d'IA par défaut » = Opus, les cases « Reprise automatique au démarrage » (cochée), « Sauter l'étape « Renforcement des tests » » (décochée) et « Étude d'inspiration visuelle avant la maquette » (cochée), puis « Dépense max par assistant (USD) » = 5. Chaque réglage a une phrase d'explication.
  2. Défilement jusqu'en bas (touche Fin) → sections Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles (Context7, Exa, Mémoire persistante), « Réglages avancés » (repliés), puis la barre d'enregistrement avec un statut et le bouton « Enregistrer » (S6-02-reglages-bas.png).
  3. Saisie de 3 dans « Projets construits en même temps (max) » → le statut passe à « Modifications non enregistrées ».
  4. Clic sur « Enregistrer » → le statut affiche « Réglages enregistrés à 15:33 » (S6-03-enregistre.png).
  5. Contrôle : je suis retourné au tableau de bord, qui affiche « Constructions actives (0/3) » (au lieu de 0/2 auparavant). Après un clic sur « Réglages », le champ vaut toujours 3 (S6-04-verifie.png).
- Textes exacts :
  - « Aucune modification en attente », « Modifications non enregistrées », « Réglages enregistrés à 15:33 »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (bouton « Envoyer un test » désactivé)
  - « Aucune mise à jour autorisée pour l'instant »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case « Exposer pj-gen sur le réseau local » désactivée)
  - « Aucune authentification : n'active ceci que sur un réseau de confiance — tout appareil du réseau pourra piloter pj-gen. »
  - « clé requise pour activer » (Context7 et Exa)
  - « Réglages avancés (modèle et limites par étape) — Les valeurs par défaut conviennent dans la plupart des cas. »
- Contrôles sans libellé : aucun.
- Hésitations : mon premier clic sur « Réglages » a échoué parce que l'outil utilisait une référence d'élément périmée. C'est un incident de l'outil, pas de la page, et je ne l'ai pas compté comme action. Les trois cases à cocher des Notifications (« Projet prêt à déployer », etc.) n'ont pas de phrase d'explication, contrairement aux réglages de la section Construction.

Remarque : la console du navigateur n'a enregistré ni erreur ni avertissement pendant la session. Les données de démo ont été modifiées : un projet « Minuteur pomodoro » a été créé, « Carnet de recettes » et « Convertisseur echec » sont maintenant en attente de déploiement, et le réglage « Projets construits en même temps (max) » vaut 3 au lieu de 2.
