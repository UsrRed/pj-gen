# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 3 (clic « + Nouveau projet », saisie du titre et de la description, clic « Créer et démarrer le cadrage »)
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord : 3 projets, « Constructions actives (0/2) », 2 « Emplacement de construction libre » (`/out/S1-01-dashboard.png`)
  2. Clic « + Nouveau projet » → un formulaire « Nouveau projet » s'ouvre dans la page. Il contient : titre, description, « Maquette (optionnel) ▸ », « Taille du projet » (Auto par défaut), « Modèle » (selon les réglages). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie de « Minuteur pomodoro » et de la description → le bouton devient actif et le message d'aide disparaît (`/out/S1-02-formulaire.png`)
  4. Clic « Créer et démarrer le cadrage » → redirection vers la page du projet, onglet « Cadrage » sélectionné, badge « Cadrage » (`/out/S1-03-apres-creation.png`)
  5. La première réponse du cadrage est déjà affichée à l'arrivée, sans attente visible (`/out/S1-04-cadrage.png`)
- Textes exacts :
  - Avant la saisie : « Indique un titre et décris ton projet pour pouvoir le créer. »
  - Réponse du cadrage : « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? / As-tu une préférence de stack ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Taille proposée : Produit minimal — Périmètre simulé: produit minimal utilisable de bout en bout. »
  - Bandeau global : « Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
  - Sur le tableau de bord, la carte du nouveau projet affiche ensuite « → Ta réponse est attendue ».
- Contrôles sans libellé : aucun
- Hésitations factuelles : aucune

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6 (lien « Tableau de bord », clic sur la carte « Carnet de recettes », saisie + Entrée, « Générer la spécification », « Valider et lancer la construction », « Lancer »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » (« → Ta réponse est attendue ») → onglet Cadrage avec les 2 questions, 2 boutons de suggestion (« Qui sont les utilisateurs cibles ? », « Préférence de stack ? ») et un champ de saisie (`/out/S2-01-cadrage-attente.png`)
  2. Saisie de « Moi seul, stack libre » + Entrée → le message apparaît, « Chargement… » s'affiche, puis la réponse arrive en moins de 3 s. Les boutons de suggestion disparaissent (`/out/S2-02-reponse.png`)
  3. Clic « Générer la spécification » → « ⏳ Génération de la spécification en cours… », le bouton devient « Génération en cours… » (désactivé). Après moins de 3 s, le badge passe à « Spécification prête » et une région « Spécification générée » s'affiche en haut de l'onglet (`/out/S2-03-spec.png`)
  4. Clic « Valider et lancer la construction » → une fenêtre « Lancer la construction ? » s'ouvre avec les boutons « Revenir » (focus) et « Lancer » (`/out/S2-04-confirmation.png`)
  5. Clic « Lancer » → l'onglet Construction est sélectionné automatiquement, le badge affiche « Construction », un bouton « Pause » apparaît, et la ligne « Étape 3/13 — Architecture 15 % » s'affiche (`/out/S2-05-apres-validation.png`)
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - Contenu de la SPEC : « SPEC — Projet simulé / Objectif / Fonctionnalités : F1: fonctionnalité principale — critère: ça marche. F2: sortie utilisateur claire. / Hors périmètre : Tout le reste. »
  - Dans le fil du chat : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Fenêtre de confirmation : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. »
  - Info-bulle de taille : « Taille figée à la validation de la spécification »
- Contrôles sans libellé : aucun
- Hésitations factuelles : aucune. Constat : au retour sur la page, la région SPEC est en haut de l'onglet, au-dessus du fil de discussion.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (observation seulement, avec des attentes de 3 s)
- Retours arrière / impasses : 0
- Étapes :
  1. Environ 5 s après le lancement : « Étape 3/13 — Architecture 15 % ». Liste de 13 étapes avec ✓ / ● / ○ et durées. Journal : « Architecture · en cours · tentative 1 » (`/out/S3-01-pendant.png`)
  2. Environ 3 s plus tard : « Étape 6/13 — Implémentation (1/3 tâches) 38 % ». Un bloc « Tâches » apparaît (T01 ✓ « Squelette CLI » avec le libellé « socle technique », T02 ● « Logique métier »). Journal : « Implémentation T02 · en cours · tentative 1 » (`/out/S3-02-pendant.png`)
  3. Environ 3 s plus tard : « Étape 10/13 — Audit de conformité 69 % » (`/out/S3-03-pendant.png`)
  4. Environ 3 s plus tard : badge « Attente déploiement », bandeau de fin, « 13/13 étapes terminées 100 % », T01 à T03 ✓, le bouton « Pause » est remplacé par « Demander une amélioration » (`/out/S3-04-final.png`)
- Textes exacts :
  - « L’étape « Architecture » démarre — le journal s’affichera ici dès les premières actions de l’IA. »
  - « ✓ Construction terminée — prochaine étape : approuver le déploiement. » + bouton « Voir le déploiement → »
  - Journal final : « Documentation · réussie · tentative 1 · 3 échanges avec l’IA · Consommation : 4,7k jetons », « ✓ Tous les tests passent (simulation) »
  - Case à cocher : « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
- Contrôles sans libellé : aucun. Constat : dans l'état final, « Contrôle de la demande » et « Vérification finale » sont des boutons désactivés, marqués ✓ mais sans durée, alors que les autres étapes terminées sont cliquables et affichent « 1s ».
- Hésitations factuelles : aucune

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3 (lien « Tableau de bord », clic sur la carte « Convertisseur echec », « Relancer l’étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord : la carte affiche le badge « Échec », « Étape 5/13 · Tâches 0/3 31 % », la cause et « → À relancer » (`/out/S4-01-liste-echec.png`)
  2. Clic sur la carte → page du projet, onglet Construction. Une alerte rouge en haut, un bouton « ↻ Relancer l’étape échouée » dans l'en-tête, et l'étape 5 marquée ✗ (`/out/S4-02-projet-echec.png`)
  3. Capture de l'encadré de cause (`/out/S4-03-cause.png`)
  4. Clic « Relancer l’étape échouée » → l'alerte disparaît immédiatement, le badge passe à « Construction », un bouton « Pause » apparaît, l'étape 5 passe à ● et le journal affiche « Mise en place du projet · en cours · tentative 3 » (`/out/S4-04-apres-relance.png`)
  5. Moins de 15 s plus tard : badge « Attente déploiement », « 13/13 étapes terminées 100 % », bandeau de fin (`/out/S4-05-final.png`)
- Textes exacts :
  - Sur la carte : « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » (info-bulle : « scaffold: 3 tests ne passent pas (échec simulé). »)
  - Alerte : « L’étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. » + un repli « Détails techniques »
  - Ligne de progression : « ✗ Étape 5/13 — Mise en place du projet — échouée »
  - Journal avant la relance : « Mise en place du projet · échouée · tentative 2 · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal », « ✗ 3 tests ne passent pas (simulation) »
  - Fin : « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
- Contrôles sans libellé : aucun. Les tâches T02 et T03 portent l'info-bulle « En attente de » avec le texte « ⤺ T01 ».
- Hésitations factuelles : aucune. Constat : le journal indiquait « tentative 2 » alors que c'était le premier échec visible pour moi, et la relance est devenue « tentative 3 ».

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5 (lien « Tableau de bord », carte « Suivi de plantes », onglet « Artefacts », « Journal de progression », « Voir le déploiement »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Suivi de plantes » → la page s'ouvre directement sur l'onglet « Déploiement » avec « Prêt à déployer — approbation requise » (`/out/S5-01-projet.png`)
  2. Onglet « Artefacts » → on y voit : le dossier du projet (`/tmp/ux/ws/suivi-de-plantes` avec « Copier » et « Ouvrir le dossier »), les « Documents clés » (Audit de conformité, Spécification, Journal de progression), une arborescence (docs/ avec ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json, design/, plus CLAUDE.md), et l'audit de conformité ouvert par défaut. Le bandeau « ✓ Construction terminée » est aussi visible (`/out/S5-02-artefacts.png`)
  3. Clic « Journal de progression » → la liste horodatée s'affiche (`/out/S5-03-rapport.png`)
  4. Clic « Voir le déploiement → » → onglet Déploiement : champ de consignes et bouton « Approuver le déploiement » (`/out/S5-04-deploiement.png`). Je n'ai pas approuvé.
- Textes exacts :
  - « Prêt à déployer — approbation requise / La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l’onglet Cadrage. Ces consignes sont transmises à l’assistant de déploiement. »
  - Audit : tableau Fonctionnalité / Statut / Constat / Captures. « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
  - Progression : « 2026-12-26 11:03 — dossier du projet créé », « … T01 terminé (Squelette CLI) », « … T02 terminé (Logique métier) », « … T03 terminé (Sortie utilisateur) », « 2026-12-26 11:04 — vérification finale OK — prêt à déployer »
- Contrôles sans libellé : aucun
- Hésitations factuelles :
  - Je n'ai trouvé aucun document intitulé « rapport de fin ». Le plus proche est l'entrée « Journal de progression » et l'audit de conformité.
  - Les heures du journal de progression (11:03 / 11:04) diffèrent d'une heure de celles affichées ailleurs dans l'interface (chat à 10:03–10:04, « Réglages enregistrés à 10:06 »).

## S6 — Réglages
- Résultat : réussi
- Actions : 4 (lien « Réglages », touche Fin, saisie de 2 dans « Tâches en parallèle par projet », clic « Enregistrer ») + 1 rechargement de la page pour vérifier
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Réglages » dans l'en-tête → page avec un fil d'Ariane « Tableau de bord › Réglages » (`/out/S6-01-reglages-haut.png`). Chaque réglage du haut a une description sous son libellé : projets en même temps (2), assistants IA (4), tâches en parallèle (1), modèle par défaut (opus), reprise automatique (cochée), sauter « Renforcement des tests » (décochée), étude d’inspiration (cochée), dépense max par assistant (5 USD).
  2. Touche Fin → bas de la page (`/out/S6-02-reglages-bas.png`) : sections Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, le repli « Réglages avancés (modèle et limites par étape) », et le bouton « Enregistrer »
  3. Saisie de 2 dans « Tâches en parallèle par projet » puis clic « Enregistrer » → le message d'état « Réglages enregistrés à 10:06 ✓ » s'affiche (`/out/S6-03-enregistre.png`)
  4. Rechargement de /settings → la valeur affiche toujours « 2 » (`/out/S6-04-apres-rechargement.png`)
- Textes exacts :
  - « Réglages enregistrés à 10:06 ✓ »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (bouton « Envoyer un test » désactivé)
  - « Barrière fermée : aucune mise à jour automatique »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case « Exposer pj-gen sur le réseau local » désactivée)
  - « clé requise pour activer » (context7 et EXA)
  - « Les valeurs par défaut conviennent dans la plupart des cas. »
- Contrôles sans libellé :
  - Repli « Réglages avancés » fermé : l'arbre d'accessibilité contient environ 19 groupes d'options (« opus / sonnet / haiku ») sans combobox parent ni libellé.
  - Le conteneur `status` près d'« Enregistrer » est vide avant l'enregistrement.
- Hésitations factuelles : aucune. Le bouton « Enregistrer » est seulement en bas de la page, sous les « Réglages avancés ». Je l'ai atteint avec la touche Fin.
