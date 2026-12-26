# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de l'adresse de départ → tableau de bord. On y voit le bandeau « Mode démonstration », la jauge de quota, « Constructions actives (0/2) » et « Tous les projets » avec 3 cartes (`S1-01-dashboard.png`)
  2. Clic « + Nouveau projet » → un formulaire s'ouvre dans la page, avec les champs Titre et Description, « Maquette (optionnel) ▸ », les listes « Taille du projet » (Auto par défaut) et « Modèle » (selon les réglages), et les boutons Annuler et « Créer et démarrer le cadrage » (grisé)
  3. Saisie du titre « Minuteur pomodoro »
  4. Saisie de la description → le bouton devient actif (`S1-02-formulaire.png`)
  5. Clic « Créer et démarrer le cadrage » → la page du projet s'ouvre directement, badge « Cadrage », onglet Cadrage sélectionné (`S1-03-apres-creation.png`). La première réponse du cadrage est déjà là, sans attente visible (`S1-04-cadrage.png`). On voit aussi « Taille proposée : Produit minimal », deux boutons de questions rapides, une zone de saisie, le bouton « Envoyer » (grisé) et « Générer la spécification »
- Textes exacts :
  - « Indique un titre et décris ton projet pour pouvoir le créer. » (sous le formulaire vide, disparaît une fois rempli)
  - « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? As-tu une préférence de technologies (langage, outils) ? Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Taille proposée : Produit minimal — Périmètre simulé: produit minimal utilisable de bout en bout. »
  - « Aucun accès requis identifié pour l'instant — le cadrage les déclarera s'il y en a. »
- Contrôles sans libellé : aucun
- Hésitations : aucune

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Tableau de bord » dans l'en-tête → liste des projets. Le nouveau projet « Minuteur pomodoro » y figure avec « → Ta réponse est attendue »
  2. Clic sur la carte « Carnet de recettes » → onglet Cadrage avec les questions du cadrage (`S2-01-cadrage.png`)
  3. Saisie « Moi seul, stack libre » puis Entrée → mon message s'affiche, suivi de « Chargement… ». Environ 3 s plus tard, la réponse arrive et les boutons de questions rapides disparaissent (`S2-02-reponse.png`)
  4. Clic « Générer la spécification » → « ⏳ Génération de la spécification en cours… » et le bouton devient « Génération en cours… » (grisé). Environ 3 s plus tard, le badge passe à « Spécification prête » et un bloc « Spécification générée » repliable s'affiche en haut (Objectif, Fonctionnalités F1/F2, Hors périmètre), avec les boutons « Valider et lancer la construction » et « Ouvrir dans Artefacts » (`S2-03-spec.png`)
  5. Clic « Valider et lancer la construction » → fenêtre de confirmation « Lancer la construction ? » avec les boutons Revenir (focus par défaut) et Lancer (`S2-04-confirmation.png`)
  6. Clic « Lancer » → le badge passe à « Construction », l'onglet Construction s'ouvre tout seul et affiche « Étape 4/13 — Découpage en tâches 23 % ». Un bouton « Suspendre » apparaît (`S2-05-apres-validation.png`)
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant. »
  - « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Fenêtre de confirmation : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. »
  - Info-bulle de la taille après validation : « … Taille figée à la validation de la spécification »
- Contrôles sans libellé : aucun. Le titre « Spécification générée » est lui-même un bouton « ▾Spécification générée » qui sert à replier le bloc.
- Hésitations : aucune

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (observation seule, l'onglet Construction s'est ouvert seul à la fin de S2)
- Retours arrière / impasses : 0
- Étapes :
  1. Attente de 3 s → « Étape 7/13 — Finition de l'interface 46 % ». La liste des 13 étapes montre ✓ pour les étapes faites, ● pour l'étape en cours et ○ pour les suivantes (grisées), avec une durée par étape. Bloc « Tâches » : T01 « Commande de base » (étiquette « fondations »), T02 et T03 tous en ✓. Journal : « Finition de l'interface · en cours » (`S3-01-pendant.png`)
  2. Attente de 3 s → la construction est terminée. Le badge passe à « Attente déploiement ». Bandeau « ✓ Construction terminée — prochaine étape : approuver le déploiement. » avec le bouton « Voir le déploiement → ». Progression « 13/13 étapes terminées 100 % ». L'en-tête du journal affiche « Documentation · réussie · 3 échanges avec l'IA · Consommation : 4,7k jetons » (`S3-02-pendant.png`, prise juste à ce moment-là, donc elle montre déjà l'état final)
  3. Capture de l'état final (`S3-03-final.png`)
- Textes exacts :
  - « Étape 4/13 — Découpage en tâches » / « Étape 7/13 — Finition de l'interface » / « 13/13 étapes terminées »
  - « L'étape « Découpage en tâches » démarre — le journal s'affichera ici dès les premières actions de l'IA. »
  - Lignes du journal : « ● Analyse de la consigne (simulation) », « ✓ Tous les tests passent (simulation) »
  - Case à cocher : « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - Les étapes « Contrôle de la demande » et « Vérification finale » portent la mention « auto » à la place d'une durée, et leur bouton est grisé
  - « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
- Contrôles sans libellé : les icônes d'état des étapes et des tâches (✓ ● ○) sont masquées à l'accessibilité (`aria-hidden`) ou sont de simples éléments sans nom. Dans l'arbre, l'état d'une étape n'apparaît qu'à travers le fait que son bouton est grisé ou non.
- Hésitations : la pipeline a duré environ 20 s. Avec des attentes de 3 s, la deuxième capture « pendant » tombait déjà sur l'état final, donc je n'ai que **1** capture vraiment prise pendant la construction (le scénario en demande 2), plus la capture S2-05 prise à l'étape 4/13.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Tableau de bord » → la carte « Convertisseur echec » montre le badge « Échec », « Étape 5/13 · Tâches 0/3 · 31 % », la cause et « → À relancer » (`S4-01-liste-echec.png`)
  2. Clic sur la carte → page du projet, badge « Échec », bouton principal « ↻ Relancer l'étape échouée ». Un bandeau d'alerte s'affiche sous l'en-tête. La ligne de progression indique « ✗ Étape 5/13 — Mise en place du projet — échouée », et le journal « échouée · 2e essai · arrêt anormal » (`S4-02-vue-projet.png`, `S4-03-cause.png` = bandeau seul)
  3. Clic « Relancer l'étape échouée » → message de confirmation, le badge repasse à « Construction », la progression affiche « Étape 6/13 — Implémentation (1/3 tâches) 38 % » et T01 passe en ✓ (`S4-04-apres-relance.png`)
  4. Attente de « 13/13 étapes terminées » (environ 13 s) → badge « Attente déploiement », bandeau « ✓ Construction terminée — prochaine étape : approuver le déploiement. » (`S4-05-final.png`)
- Textes exacts :
  - Carte de la liste : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). → À relancer »
  - Alerte : « L'étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. » / volet repliable « Détails techniques »
  - Info-bulle « 2e essai » : « Nombre d'essais de cette étape. Quand une étape échoue pour une raison passagère, pj-gen la relance tout seul avant de te la signaler ; tes relances comptent aussi. »
  - Journal : « ✗ 3 tests ne passent pas (simulation) »
  - Après relance : « Relance prise en compte : l'étape « Mise en place du projet » repart. »
  - Dépendances des tâches : « ⤺ T01 » (info-bulle « En attente de »)
- Contrôles sans libellé : aucun nouveau. Les icônes ✓ ○ ✗ ont la même remarque qu'en S3.
- Hésitations : aucune. Je n'ai pas ouvert « Détails techniques ».

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Tableau de bord »
  2. Clic sur la carte « Suivi de plantes » → la page s'ouvre directement sur l'onglet **Déploiement**. On y voit « Prêt à déployer — approbation requise », un champ de consignes et le bouton « Approuver le déploiement » (`S5-01-vue-projet.png`)
  3. Clic sur l'onglet « Artefacts » → on y trouve :
     - le dossier du projet `/tmp/ux/ws/suivi-de-plantes`, avec les boutons Copier et « Ouvrir le dossier »
     - les « Documents clés » : Audit de conformité, Spécification, Journal de progression
     - l'arborescence des fichiers : docs/ (design/, ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json) et CLAUDE.md
     - l'audit affiché par défaut, sous forme de tableau F1/F2 « ok » (`S5-02-artefacts.png`)
  4. Clic « Journal de progression » → liste horodatée (`S5-03-rapport.png`)
  5. Clic « Voir le déploiement → » dans le bandeau → retour à l'onglet Déploiement, l'écran de décision (`S5-04-deploiement.png`). Je n'ai pas cliqué « Approuver ».
- Textes exacts :
  - « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
  - « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
  - Audit : « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout » ; « F2 — Sortie utilisateur | ok | simulation — rendu constaté »
  - Progression : « 2026-12-26 10:36 — dossier du projet créé », « … T01 terminé (Commande de base) », « … T02 terminé (Logique métier) », « … T03 terminé (Sortie utilisateur) », « … vérification finale OK — prêt à déployer »
- Contrôles sans libellé : aucun
- Hésitations : sur l'onglet Déploiement, à l'arrivée, le bandeau n'avait pas de bouton « Voir le déploiement » ; il est apparu dans le bandeau une fois sur Artefacts. Aucun document ne s'appelle « rapport de fin » : le plus proche est le « Journal de progression » ou l'« Audit de conformité ».

## S6 — Réglages
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Réglages » dans l'en-tête → page avec un fil d'Ariane « Tableau de bord › Réglages ». Chaque réglage a une phrase d'explication sous son libellé (`S6-01-reglages-haut.png`). Sections dans l'ordre :
     - réglages généraux : projets en même temps (2), assistants IA (4), tâches en parallèle (1), modèle par défaut (opus), reprise automatique, sauter « Renforcement des tests », étude d'inspiration, dépense max (5 USD)
     - Notifications
     - GitHub
     - Mise à jour de pj-gen
     - Accès réseau local
     - Intégrations optionnelles
     - Réglages avancés (replié)
     - barre du bas avec un état et le bouton « Enregistrer »
  2. Saisie de « 2 » dans « Tâches en parallèle par projet » → l'état passe à « ● Modifications non enregistrées » (`S6-02-reglages-bas.png`, page entière car la page est longue)
  3. Clic « Enregistrer » → « Réglages enregistrés à 10:38 ✓ » (`S6-03-apres-enregistrement.png`)
  4. Rechargement de la page → la valeur 2 est conservée
- Textes exacts :
  - « Aucune modification en attente » → « ● Modifications non enregistrées » → « Réglages enregistrés à 10:38 ✓ »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (bouton « Envoyer un test » grisé)
  - « Barrière fermée : aucune mise à jour automatique »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case grisée)
  - « clé requise pour activer » (context7 et EXA)
  - « Réglages avancés (modèle et limites par étape) — Les valeurs par défaut conviennent dans la plupart des cas. »
- Contrôles sans libellé : aucun. Les champs numériques ont un nom accessible qui contient tout le texte d'explication (ce nom est très long).
- Hésitations : aucune. La console ne montrait ni erreur ni avertissement.
