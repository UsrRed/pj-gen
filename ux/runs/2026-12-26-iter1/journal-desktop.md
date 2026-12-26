# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 5 (clic « + Nouveau projet », saisie du titre, saisie de la description, clic « Créer et démarrer le cadrage », clic sur le logo pour revenir à la liste)
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord → bandeau « Fenêtre 5 h : 303,6k tokens », « Constructions actives (0/2) » avec deux « Slot libre », puis la section « Tous les projets » avec les 3 projets semés (S1-01-tableau.png)
  2. Clic « + Nouveau projet » → un formulaire « Nouveau projet » s'ouvre dans la page. Il contient les champs « Titre du projet » et « Décris ton projet… », le bouton « 🎨 Maquette (optionnel) ▸ », les listes « Taille du projet » (Auto par défaut) et « Modèle » (défaut). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie du titre et de la description → le formulaire est rempli (S1-02-formulaire.png)
  4. Clic « Créer et démarrer le cadrage » → la page du projet « Minuteur pomodoro » s'ouvre directement, avec le badge « Cadrage » et l'onglet Cadrage affiché (S1-03-apres-creation.png)
  5. La réponse du cadrage est déjà visible sans attente (S1-04-reponse-cadrage.png). Le gabarit proposé est « MVP » et deux boutons-suggestions s'affichent : « Qui sont les utilisateurs cibles ? » et « Préférence de stack ? ».
  6. Clic sur le logo « ⚡ pj-gen » → « Minuteur pomodoro » est en tête de la liste avec le statut « Cadrage » (S1-05-liste.png)
- Textes exacts :
  - « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : / Qui sont les utilisateurs cibles ? / As-tu une préférence de stack ? / Quand tu es prêt, clique sur **Générer le SPEC**. »
  - « Aucun accès requis identifié pour l'instant — le cadrage les déclarera s'il y en a. »
  - Sous la taille du projet : « Le cadrage évaluera la taille et te la proposera. Le gabarit pilote le nombre de tâches, les budgets, les étapes du pipeline et le périmètre autorisé. »
- Contrôles sans libellé :
  - La liste « Modèle » du formulaire de création n'a pas de nom accessible (combobox ref e91).
  - Un élément `generic` porte seulement l'infobulle « Périmètre simulé: produit minimal utilisable de bout en bout. » et n'a aucun contenu texte.
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 7 (clic sur la carte « Carnet de recettes », saisie de la réponse, clic « Envoyer », clic « 📄 Générer le SPEC », clic onglet « Artefacts », clic « ▶ Valider et lancer la construction », clic « Confirmer le lancement ? »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → onglet Cadrage avec la demande d'origine et les questions du cadrage (S2-01-cadrage.png)
  2. Saisie de « Moi seul, stack libre » puis clic « Envoyer » → mon message s'affiche, suivi de « Chargement… ». Environ 3 s plus tard arrive une réponse identique à la première : mêmes deux questions, même invitation à cliquer sur « Générer le SPEC » (S2-02-reponse.png).
  3. Clic « 📄 Générer le SPEC » → le message « ⏳ Génération de la SPEC en cours (30–90 s selon le modèle)… » s'affiche et le bouton devient « Génération en cours… » (désactivé). En moins de 5 s, le badge passe à « SPEC prêt » et le bouton « ▶ Valider et lancer la construction » apparaît en haut.
  4. Clic onglet « Artefacts » → arborescence avec docs/ (ACCESS.md, PROGRESS.md, SPEC.md) et CLAUDE.md. docs/SPEC.md s'affiche, mis en forme : « SPEC — Projet simulé », Objectif, Fonctionnalités F1/F2, Hors périmètre (S2-03-spec.png).
  5. Clic « ▶ Valider et lancer la construction » → le même bouton devient « Confirmer le lancement ? » (S2-04-confirmer.png)
  6. Clic « Confirmer le lancement ? » → le badge passe à « Construction » et un badge « MVP » apparaît. Les boutons « ⏸ Pause » et « ✕ Annuler » s'affichent, ainsi qu'un nouveau bloc « ⚡ Micro-modification en direct ». Les listes « Taille du projet » et « Benchmark design » ne sont plus dans l'en-tête (S2-05-apres-validation.png).
- Textes exacts :
  - « ⏳ Génération de la SPEC en cours (30–90 s selon le modèle)… »
  - « 📄 SPEC générée (« Projet simulé ») — consulte l'onglet Artefacts, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Badges successifs : « Cadrage » → « SPEC prêt » → « Construction »
  - Infobulle du badge MVP : « … Gabarit figé à la validation du SPEC »
- Contrôles sans libellé : aucun nouveau.
- Hésitations :
  - Après « Envoyer », la réponse ne tenait pas compte de « Moi seul, stack libre » : les mêmes questions étaient reposées.
  - La confirmation du lancement se fait en recliquant au même endroit sur le bouton renommé, pas dans une boîte de dialogue.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 1 (clic onglet « Pipeline »), puis 3 attentes de 3 s
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Pipeline » → une liste de 13 étapes avec des icônes ✓ / ● / ○ et leur durée. Benchmark design, Maquette, Architecture et Découpage sont « ✓ … 1s ». Scaffolding est « ● 0s » et Implémentation est « ○ 0/3 ». Sous la liste, un bloc « Logs » : « run #24 · Scaffolding · tentative 1 · 0 tours · — tok ». L'en-tête indique l'étape courante « Scaffolding » (S3-01-pipeline.png).
  2. Après 3 s → Implémentation est « ● 2/3 0s » et un bloc « Tâches » est apparu : T01 « Squelette CLI » ✓ (badge « socle »), T02 « Logique métier » ✓, T03 « Sortie utilisateur » ●. L'en-tête indique « Implémentation T03 » (S3-02-implementation.png).
  3. Après 3 s → Implémentation 3/3, Finition UX et Durcissement tests sont ✓. « Revue & corrections » est en cours (●) et l'en-tête l'indique (S3-03-revue.png).
  4. Après 3 s → les 13 étapes sont ✓, le badge passe à « Attente déploiement » et le bouton « ⏸ Pause » devient « 🔄 Améliorer ». Les logs indiquent « run #32 · Documentation · tentative 1 · 3 tours · 4,7k tok », puis « ● Analyse de la consigne (simulation) / → Bash npm test / ✓ tests verts (simulation) » (S3-04-final.png).
- Textes exacts :
  - Infobulle du « — tok » : « Aucune donnée de tokens (runs antérieurs à cette version) »
  - Ligne de session : « ▶ session … — modèle sonnet (simulation) », puis « modèle haiku (simulation) » à la fin
  - État final : « Attente déploiement »
- Contrôles sans libellé : aucun.
- Hésitations :
  - Aucun compteur global du type « étape X sur 13 » n'est affiché ; j'ai compté les ○ restants.
  - À la fin, les logs affichent le run de « Documentation » et non celui de la dernière étape, « Vérification finale ».
  - « Contrôle de la demande » et « Vérification finale » n'affichent pas de durée une fois terminées.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 5 (clic logo, clic carte « Convertisseur echec », clic étape « ✗ Scaffolding », clic « ↻ Réessayer », clic logo en fin de scénario)
- Retours arrière / impasses : 1 (le clic sur l'étape « ✗ Scaffolding » n'a rien changé à l'affichage)
- Étapes :
  1. Retour à la liste → la carte « Convertisseur echec » a le badge « Échec », l'étape « Scaffolding », « Tâches: 0/3 0% » et le message d'erreur sur la carte (S4-01-liste-echec.png)
  2. Clic sur la carte → la page projet s'ouvre directement sur l'onglet Pipeline. On y voit le badge « Échec », les boutons « 🔄 Améliorer », « ↻ Réessayer » et « ✕ Annuler », et un bandeau d'erreur sous l'en-tête. L'étape « ✗ Scaffolding 1s » est marquée et les tâches T01 à T03 sont désactivées (« ⤺ T01 » = en attente de T01). Les logs : « run #14 · Scaffolding · tentative 2 · 1 tours · 4,7k tok · crash » et « ✗ 3 tests en échec (simulation) » (S4-02-projet-echec.png).
  3. Clic sur « ✗ Scaffolding » → l'étape prend le focus, rien d'autre ne change (S4-03-cause.png)
  4. Clic « ↻ Réessayer » → sans demande de confirmation, le badge passe immédiatement à « Construction », le bandeau d'erreur disparaît, Scaffolding passe à « ● 0s » et « ⏸ Pause » apparaît (S4-04-apres-relance.png)
  5. Attente du texte « Attente déploiement » → environ 13 s. La page bascule d'elle-même sur le contenu de l'onglet Déploiement : « Prêt à déployer — approbation requise ». La liste des étapes n'est plus affichée (S4-05-final.png).
- Textes exacts :
  - Erreur (carte et bandeau) : « scaffold: Échec simulé (PJGEN_FAKE_FAIL_ONCE) : la session s'est arrêtée avec des tests rouges. »
  - Logs : « · crash », « ✗ 3 tests en échec (simulation) »
  - Badges : « Échec » → « Construction » → « Attente déploiement »
- Contrôles sans libellé : aucun.
- Hésitations :
  - L'erreur commence par « scaffold: » (identifiant interne) alors que l'étape s'appelle « Scaffolding », et elle cite un nom de variable (PJGEN_FAKE_FAIL_ONCE).
  - J'ai d'abord cliqué sur l'étape en échec pour voir le détail de la cause ; aucun panneau ne s'est ouvert.
  - Le passage automatique à l'onglet Déploiement à la fin masque la pipeline, qui était l'écran suivi jusque-là.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 6 (clic logo, clic carte « Suivi de plantes », clic onglet « Artefacts », clic « PROGRESS.md », clic « FEATURE_AUDIT.md », clic onglet « Déploiement »)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte → la page projet s'ouvre sur le contenu de l'onglet Déploiement : « Prêt à déployer — approbation requise », un champ de consignes et le bouton « Approuver le déploiement » (S5-01-projet.png)
  2. Clic « Artefacts » → chemin du workspace « /tmp/ux/ws/suivi-de-plantes » avec les boutons « 📋 Copier » et « 📂 Ouvrir le dossier ». Arborescence : docs/ (design/, ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json) et CLAUDE.md. SPEC.md s'affiche par défaut.
  3. Clic « PROGRESS.md » → titre « Progression » et la chronologie horodatée : workspace initialisé, T01 à T03 terminés, « vérification finale OK — prêt à déployer » (S5-02-livrables.png)
  4. Clic « FEATURE_AUDIT.md » → titre « Audit de conformité — passe 1 ». Le tableau Markdown s'affiche brut, sur une seule ligne avec les barres verticales et « |---|---| » (S5-03-audit.png).
  5. Clic « Déploiement » → la décision de déploiement s'affiche (S5-04-deploiement.png)
- Textes exacts :
  - « Prêt à déployer — approbation requise »
  - « Le pipeline est terminé et vérifié. Fournis les consignes de déploiement puis approuve pour lancer la session assistée. »
  - « ⚠️ Ne colle pas de secrets ici : crée plutôt un fichier .env directement dans le workspace. Ces consignes sont transmises à la session de déploiement. »
  - Fin de PROGRESS : « 2026-12-26T01:16:29.319Z — vérification finale OK — prêt à déployer »
- Contrôles sans libellé : aucun.
- Hésitations :
  - Je n'ai trouvé aucun fichier ni écran intitulé « rapport de fin ». J'ai utilisé PROGRESS.md et FEATURE_AUDIT.md à la place.
  - Je n'ai pas ouvert les tâches : tasks.json est présent dans Artefacts, et la liste des tâches est visible dans l'onglet Pipeline (vue en S3/S4).
  - Les horodatages de PROGRESS.md sont au format ISO UTC brut.

## S6 — Réglages
- Résultat : réussi
- Actions : 4 (clic « ⚙ Réglages », saisie de 2 dans « Tâches en parallèle par projet », clic « Enregistrer », rechargement de la page pour vérifier)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « ⚙ Réglages » → page longue (S6-01-reglages-haut.png, viewport). Elle contient, dans l'ordre :
     - un bloc général : Constructions simultanées max = 2, Sessions claude simultanées max = 4, Tâches en parallèle par projet = 1, Modèle par défaut = opus, Reprise automatique au démarrage (coché), Sauter l'étape de durcissement des tests (non coché), Benchmark design avant la maquette (coché), Budget max par session (USD, garde-fou) = 5 ;
     - Notifications ;
     - GitHub ;
     - Mise à jour de pj-gen ;
     - Accès réseau local ;
     - Intégrations optionnelles ;
     - Modèle par étape (19 listes) ;
     - Caps par étape (tours / minutes) (19 lignes) ;
     - un seul bouton « Enregistrer », tout en bas.
  2. Saisie de 2 dans « Tâches en parallèle par projet » puis clic « Enregistrer » → la page défile jusqu'au bas et « Enregistré ✓ » s'affiche à côté du bouton (S6-02-reglages-bas.png)
  3. Rechargement de /settings → le champ affiche toujours « 2 » (S6-03-apres-modif.png). Aucune erreur ni avertissement dans la console.
- Textes exacts :
  - Confirmation : « Enregistré ✓ »
  - « Barrière fermée : aucune mise à jour automatique »
  - « Le serveur est déjà exposé via PJGEN_HOST — ce réglage est sans effet. » (case « Exposer pj-gen sur le réseau local » désactivée)
  - « clé requise pour activer » (context7, EXA)
  - Aide de « Tâches en parallèle par projet » : « Implémente plusieurs tâches indépendantes à la fois, chacune dans son propre arbre de travail git, fusionnées au fil de l'eau. 1 = exécution séquentielle. Le gabarit du projet peut réduire cette valeur. »
- Contrôles sans libellé :
  - Les 19 listes de la section « Modèle par étape » n'ont pas de nom accessible : le libellé de l'étape est un texte voisin, non associé (refs f1e521 à f1e575).
  - Dans « Caps par étape », les 38 champs numériques s'appellent tous « tours max » ou « minutes max », sans le nom de l'étape.
  - Les deux champs de clé API s'appellent « Coller la clé… » (placeholder), sans le nom de l'intégration.
- Hésitations :
  - Certains réglages n'ont pas de texte d'aide visible : Constructions simultanées max, Modèle par défaut, Reprise automatique, Sauter le durcissement, Budget max, Caps.
  - Le seul bouton « Enregistrer » est sous environ 40 champs. Je n'ai pas cherché à savoir s'il s'applique aussi aux sections Notifications et Intégrations, qui ont leurs propres boutons (« Envoyer un test », « Enregistrer la clé »).
  - Je n'ai pas remis la valeur d'origine : « Tâches en parallèle par projet » vaut toujours 2.
