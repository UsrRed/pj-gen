# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4 (clic « + Nouveau projet », saisie du titre, saisie de la description, clic « Créer et démarrer le cadrage »)
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord → bandeau mode démonstration, « Constructions actives (0/2) » avec 2 emplacements libres, 3 cartes projet (S1-01-dashboard.png)
  2. Clic « + Nouveau projet » → un formulaire « Nouveau projet » s'ouvre sur la même page : titre, description, « 🎨 Maquette (optionnel) ▸ », Taille du projet (Auto par défaut), Modèle (défaut). Bouton « Créer et démarrer le cadrage » désactivé, avec le texte d'aide « Indique un titre et décris ton projet pour pouvoir le créer. »
  3. Saisie du titre et de la description → le bouton s'active (S1-02-formulaire.png)
  4. Clic « Créer et démarrer le cadrage » → la page du projet « Minuteur pomodoro » s'ouvre, statut « Cadrage », onglet Cadrage sélectionné (S1-03-apres-creation.png)
  5. La première réponse du cadrage est déjà là à l'arrivée, sans attente (S1-04-cadrage.png)
- Textes exacts :
  - « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? · As-tu une préférence de stack ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Gabarit proposé : Produit minimal — Périmètre simulé: produit minimal utilisable de bout en bout. »
  - Boutons de réponse rapide : « Qui sont les utilisateurs cibles ? », « Préférence de stack ? »
  - Panneau « 🔐 Accès & secrets » : « Aucun accès requis identifié pour l’instant — le cadrage les déclarera s’il y en a. »
- Contrôles sans libellé : aucun.
- Hésitations : aucune. La taille passe de « Auto » (choisie à la création) à « Produit minimal » dans l'en-tête du projet, sans message qui l'explique.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6 (clic « Tableau de bord », clic carte « Carnet de recettes », saisie et Entrée « Moi seul, stack libre », clic « 📄 Générer la spécification », clic « ▶ Valider et lancer la construction », clic « ▶ Lancer » dans la fenêtre de confirmation)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » (« → Votre réponse est attendue ») → onglet Cadrage avec les 2 questions (S2-01-cadrage-attente.png)
  2. Saisie de la réponse et Entrée → la bulle de réponse apparaît, puis « Chargement… », puis la réponse du cadrage en environ 3 s ; les boutons de réponse rapide disparaissent (S2-02-reponse.png)
  3. Clic « 📄 Générer la spécification » → « ⏳ Génération de la spécification en cours (30 à 90 s)… », bouton « Génération en cours… » désactivé ; terminé en moins de 3 s
  4. La SPEC s'affiche en haut de l'onglet, dans un bloc repliable « ▾ 📄 Spécification générée » avec un bouton « Ouvrir dans Artefacts ». Le statut passe à « Spécification prête » et un bouton « ▶ Valider et lancer la construction » apparaît dans l'en-tête (S2-03-spec.png)
  5. Clic « ▶ Valider et lancer la construction » → fenêtre « Lancer la construction ? » (S2-04-confirmation.png)
  6. Clic « ▶ Lancer » → le statut passe à « Construction », l'onglet Pipeline s'ouvre de lui-même, « Étape 3/13 — Architecture 15 % » (S2-05-apres-validation.png)
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - « 📄 Spécification générée (« Projet simulé ») — relis-la ci-dessus, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - SPEC : « SPEC — Projet simulé / Objectif : Projet de démonstration (mode simulation, aucun appel réel). / Fonctionnalités : F1: fonctionnalité principale — critère: ça marche. F2: sortie utilisateur claire. / Hors périmètre : Tout le reste. »
  - Fenêtre : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (gabarit : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons « Revenir » (focus par défaut) / « ▶ Lancer »
  - En-tête après le lancement : « Gabarit : Produit minimal » (infobulle « Gabarit figé à la validation de la spécification »)
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 clic (observation seule, 4 attentes de 3 s)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement → « Étape 3/13 — Architecture 15 % ». Liste des 13 étapes : ✓ avec durée pour celles qui sont finies, ● pour l'étape en cours, ○ pour les étapes à venir (boutons désactivés). Journal : « Architecture · en cours · tentative 1 · 0 échanges · Consommation : — » (S3-01-pendant.png)
  2. Environ 6 s plus tard → « Étape 6/13 — Implémentation (2/3 tâches) 38 % ». Un bloc « Tâches » apparaît (T01 Squelette CLI « fondations », T02 Logique métier, T03 Sortie utilisateur). Journal : « Implémentation T03 · en cours… » (S3-02-implementation.png)
  3. Ensuite → « Étape 7/13 — Finition de l’interface 46 % », Implémentation « 3/3 » ✓
  4. Ensuite → « Étape 12/13 — Documentation 85 % » (S3-03-documentation.png)
  5. Fin → statut « Attente déploiement », bandeau « ✓ Construction terminée — prochaine étape : approuver le déploiement. » avec le bouton « Approuver le déploiement → ». Barre à 100 %. Bouton « 🔄 Demander une amélioration » dans l'en-tête (S3-04-final.png)
- Textes exacts :
  - « Étape N/13 — <nom> », pourcentage à côté
  - « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal : « Analyse de la consigne (simulation) », « ✓ Tous les tests passent (simulation) », « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - Infobulle de consommation pendant l'étape : « Aucune donnée de consommation (exécutions antérieures à cette version) »
- Contrôles sans libellé : aucun. Constats dans l'arbre : à la fin, « Contrôle de la demande » et « Vérification finale » sont marquées ✓ mais restent des boutons désactivés, sans durée (les autres étapes terminées sont des boutons actifs avec durée). Les icônes ✓/●/○ sont marquées aria-hidden ; le statut de chaque étape n'apparaît donc pas dans le nom accessible des boutons.
- Hésitations : l'étape 4/13 et les étapes 8 à 11 n'ont pas été vues pendant leur exécution (intervalle d'observation de 3 s). Le texte « Consommation : — » avec l'infobulle « exécutions antérieures à cette version » apparaît sur une étape lancée à l'instant.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3 (clic « Tableau de bord », clic carte « Convertisseur echec », clic « ↻ Relancer l’étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → la carte montre le badge « Échec », « Étape 5/13 · Tâches 0/3 31 % », la cause en clair et « → À relancer » (S4-01-liste-echec.png)
  2. Clic sur la carte → page du projet, onglet Pipeline. Encadré d'alerte en haut, bouton « ↻ Relancer l’étape échouée » en premier dans l'en-tête, étape 5 marquée ✗ (S4-02-vue-projet.png, S4-03-cause.png pour l'encadré)
  3. Clic « ↻ Relancer l’étape échouée » → effet immédiat : statut « Construction », l'alerte disparaît, bouton « ⏸ Pause », étape 5 en ● (S4-04-apres-relance.png). Aucune fenêtre de confirmation.
  4. Attente d'environ 13 s → « Attente déploiement », « ✓ Construction terminée — prochaine étape : approuver le déploiement. », 100 % (S4-05-final.png)
- Textes exacts :
  - Carte : « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). → À relancer » (infobulle « scaffold: 3 tests ne passent pas (échec simulé). »)
  - Alerte : « L’étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. » avec un bloc repliable « Détails techniques »
  - Barre : « ✗ Étape 5/13 — Mise en place du projet — échouée 31 % »
  - Journal avant la relance : « Mise en place du projet · échouée · tentative 2 · 1 échanges · Consommation : 4,7k · arrêt anormal » ; « ✗ 3 tests ne passent pas (simulation) »
  - Après la relance : « Mise en place du projet · en cours · tentative 1 · 0 échanges »
  - Tâches en attente : « ⤺ T01 » (infobulle « En attente de »)
- Contrôles sans libellé : aucun. Constat : l'infobulle « En attente de » n'est pas complétée (le nom de la tâche figure seulement dans le texte visible « ⤺ T01 »).
- Hésitations : le compteur de tentatives affiche « tentative 2 » avant la relance, puis « tentative 1 » après.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 6 (clic « Tableau de bord », clic carte « Suivi de plantes », clic onglet Artefacts, clic « 📘 Spécification », clic onglet Pipeline, clic onglet Déploiement)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte → la page s'ouvre directement sur l'onglet **Déploiement** : « Prêt à déployer — approbation requise », zone de consignes, bouton « Approuver le déploiement ». Le bandeau « ✓ Construction terminée… » n'apparaît pas sur cet onglet (S5-01-vue-projet.png)
  2. Onglet Artefacts → le bandeau « ✓ Construction terminée — prochaine étape : approuver le déploiement. » apparaît. On voit « Dossier du projet : /tmp/ux/ws/suivi-de-plantes » (boutons « 📋 Copier », « 📂 Ouvrir le dossier »), un bloc « Documents clés » (📘 Rapport de fin, 📘 Spécification, 📘 Journal de progression) et l'arborescence (docs/design, ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json, CLAUDE.md). Le rapport de fin est affiché par défaut (S5-02-rapport.png)
  3. Clic « 📘 Spécification » → SPEC affichée (S5-03-spec.png)
  4. Onglet Pipeline → 13 étapes ✓, tâches T01 à T03 ✓ (S5-04-taches.png)
  5. Onglet Déploiement → la décision de déploiement. Je ne l'ai pas approuvée : l'objectif était d'identifier la prochaine action (S5-05-deploiement.png)
- Textes exacts :
  - « Prêt à déployer — approbation requise / La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - « ⚠️ Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l’onglet Cadrage. Ces consignes sont transmises à l’assistant de déploiement. »
  - Description de l'entrée « 📘 Rapport de fin » : « Ce qui a été construit, vérifié, et ce qu’il reste à faire »
  - En-tête du visualiseur : « Rapport de findocs/FEATURE_AUDIT.md » (sans espace entre les deux) ; contenu « Audit de conformité — passe 1 », tableau Fonctionnalité/Statut/Constat/Captures : « F1 — Fonctionnalité principale · ok · simulation — câblée de bout en bout · — » ; « F2 — Sortie utilisateur · ok · simulation — rendu constaté · — »
  - En-tête pour la SPEC : « Spécificationdocs/SPEC.md »
- Contrôles sans libellé : aucun.
- Hésitations : le « Rapport de fin » ouvre FEATURE_AUDIT.md, intitulé « Audit de conformité — passe 1 ». Je n'y ai pas trouvé de section « ce qu’il reste à faire », alors que la description de l'entrée l'annonce. Le bandeau « prochaine étape » est absent de l'onglet ouvert par défaut (Déploiement) et présent sur les autres.

## S6 — Réglages
- Résultat : réussi
- Actions : 5 (clic « ⚙ Réglages », saisie « Tâches en parallèle par projet » 1 → 2, clic « Enregistrer », clic « ⚙ Réglages » après être revenu à l'accueil, vérification de la valeur). J'ai aussi navigué une fois vers l'adresse de départ pour quitter la page avant de vérifier.
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « ⚙ Réglages » → page « Réglages » avec le fil d'Ariane « Tableau de bord › Réglages ». Chaque réglage a un texte d'aide (S6-01-reglages-haut.png)
  2. Sections vues : réglages généraux (Projets construits en même temps 2, Assistants IA actifs 4, Tâches en parallèle par projet 1, Modèle d’IA par défaut opus, Reprise automatique ☑, Sauter « Renforcement des tests » ☐, Étude d’inspiration visuelle ☑, Dépense max par assistant 5 USD), Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, « Réglages avancés (modèle et limites par étape) » replié, bouton « Enregistrer » en bas
  3. Passage de « Tâches en parallèle par projet » à 2, puis clic « Enregistrer » → message d'état à côté du bouton (S6-02-reglages-bas.png)
  4. Retour à l'accueil, puis de nouveau Réglages → la valeur est toujours « 2 » (S6-03-apres-rechargement.png)
- Textes exacts :
  - Confirmation : « Réglages enregistrés à 01:58 ✓ »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (« Envoyer un test » désactivé)
  - « Barrière fermée : aucune mise à jour automatique » ; « Autoriser la mise à jour »
  - Accès réseau local : case désactivée, « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. », « Accessible depuis : http://172.30.6.2:4390 »
  - Intégrations : « clé requise pour activer » (context7, EXA) ; « Mémoire persistante en cadrage : Désactivée »
- Contrôles sans libellé : dans le groupe replié « Réglages avancés », l'arbre d'accessibilité expose environ 19 séries d'options « opus / sonnet / haiku » directement sous le groupe, sans combobox ni nom de liste parent. Un élément `status` vide existe à côté d'« Enregistrer » avant l'enregistrement (normal pour une zone live).
- Hésitations : aucune pour trouver la page ou le bouton. L'enregistrement n'est pas automatique : il faut cliquer « Enregistrer » en bas de page, après toutes les sections. Je n'ai pas cherché d'indication de modifications non enregistrées.
