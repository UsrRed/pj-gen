# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur `http://pjgen-ux-app:4390/` → tableau de bord. On y voit un bandeau de quota, « Constructions actives (0/2) » avec deux « Emplacement de construction libre », et « Tous les projets » avec 3 cartes (S1-01-tableau.png).
  2. Clic sur « + Nouveau projet » → un formulaire « Nouveau projet » s'ouvre en ligne, sur la même page. Il contient : Titre, Description, « 🎨 Maquette (optionnel) ▸ », « Taille du projet » (Auto par défaut, avec une aide), « Modèle » (défaut). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie du titre « Minuteur pomodoro ».
  4. Saisie de la description « Un minuteur pomodoro dans le navigateur avec statistiques hebdomadaires » (S1-02-formulaire.png).
  5. Clic sur « Créer et démarrer le cadrage » → redirection vers `/projects/<id>`. On y voit le titre, le badge « Cadrage » et l'onglet « Cadrage » sélectionné. La première réponse de l'assistant est déjà affichée sans délai visible (S1-03-apres-creation.png, S1-04-cadrage.png).
- Textes exacts :
  - « Bien reçu ! (mode simulation) » / « Quelques questions pour cadrer le projet : » / « Qui sont les utilisateurs cibles ? » / « As-tu une préférence de stack ? » / « Quand tu es prêt, clique sur **Générer le SPEC**. »
  - « Gabarit proposé : Produit minimal »
  - Boutons de suggestion : « Qui sont les utilisateurs cibles ? », « Préférence de stack ? »
  - Panneau latéral : « Aucun accès requis identifié pour l'instant — le cadrage les déclarera s'il y en a. »
  - Aide du formulaire : « Le cadrage évaluera la taille et te la proposera. Le gabarit pilote le nombre de tâches, les budgets, les étapes du pipeline et le périmètre autorisé. »
- Contrôles sans libellé : dans le formulaire « Nouveau projet », les deux listes déroulantes (Taille du projet, Modèle) n'ont pas de nom accessible. Leur texte « Taille du projet : » / « Modèle : » est à côté, mais pas associé.
- Hésitations factuelles : le message de l'assistant dit « Générer le SPEC », mais le bouton s'appelle « 📄 Générer la spécification ».

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « 🏠 Tableau de bord » → liste des projets.
  2. Clic sur la carte « Carnet de recettes » (« → Votre réponse est attendue ») → onglet Cadrage avec les questions de l'assistant (S2-01-cadrage.png).
  3. Saisie de « Moi seul, stack libre » dans « Précisions, réponses aux questions… » puis Entrée → la bulle s'affiche, puis « Chargement… ». Environ 3 s plus tard, l'assistant renvoie exactement les mêmes questions, et les suggestions deviennent « ✓ … (déjà répondu) » (S2-02-reponse.png).
  4. Clic sur « 📄 Générer la spécification » → « ⏳ Génération de la SPEC en cours (30–90 s selon le modèle)… » et bouton « Génération en cours… » désactivé. En environ 3 s : badge « Spécification prête » et bloc dépliable « ▾ 📄 Spécification générée » avec la SPEC rendue (titre, Objectif, Fonctionnalités F1/F2, Hors périmètre). Le bouton « ▶ Valider et lancer la construction » apparaît en haut (S2-03-spec.png).
  5. Clic sur « ▶ Valider et lancer la construction » → boîte de dialogue « Lancer la construction ? » avec « Revenir » et « ▶ Lancer » (S2-04-confirmation.png).
  6. Clic sur « ▶ Lancer » → badge « Construction », onglet Pipeline sélectionné automatiquement, « Étape 3/13 — Architecture · 15 % » (S2-05-apres-validation.png).
- Textes exacts :
  - « L'assistant a reposé les mêmes questions : précise ta réponse, ou génère la spécification si tu as tout dit. »
  - « ⏳ Génération de la SPEC en cours (30–90 s selon le modèle)… »
  - « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant. »
  - « 📄 SPEC générée (« Projet simulé ») — consulte l'onglet Artefacts, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Dialogue : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (gabarit : Produit minimal). Tu pourras la suspendre à tout moment. »
  - Infobulle du gabarit : « … Gabarit figé à la validation de la spécification »
- Contrôles sans libellé : aucun nouveau.
- Hésitations factuelles : après ma réponse, l'assistant a reposé les mêmes questions sans accuser réception du contenu. La SPEC affichée s'intitule « Projet simulé » et ne mentionne pas les recettes.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (attente seule, de 3 s à chaque fois)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement → « Étape 3/13 — Architecture » à 15 %. Liste de 13 étapes avec icônes ✓ / ● / ○ et durées. Le journal indique « Architecture · en cours · tentative 1 · 0 tours · — jetons · n° 22 » (S3-01-pipeline.png).
  2. Après environ 8 s → « Étape 6/13 — Implémentation (2/3 tâches) » à 38 %. Journal : « Implémentation T03 · en cours … modèle sonnet (simulation) » (S3-02-pipeline.png).
  3. Après environ 7 s → « Étape 9/13 — Revue & corrections » à 62 % (S3-03-pipeline.png).
  4. Après environ 5 s → badge « Attente déploiement ». Un bandeau et l'en-tête du pipeline affichent « ✓ Construction terminée — prochaine étape : approuver le déploiement. » à 100 %. Toutes les étapes sont ✓, les tâches T01–T03 aussi. Boutons « ▶ Préparer le déploiement », « Préparer le déploiement → », « 🔄 Demander une amélioration » (S3-04-final.png).
- Textes exacts :
  - « Étape 3/13 — Architecture » / « Étape 6/13 — Implémentation (2/3 tâches) » / « Étape 9/13 — Revue & corrections »
  - « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal : « Documentation · réussie · tentative 1 · 3 tours · 4,7k jetons · n° 32 », « ✓ tests verts (simulation) »
  - Infobulle des jetons pendant l'étape en cours : « Aucune donnée de tokens (runs antérieurs à cette version) »
- Contrôles sans libellé : aucun. Dans l'état final, « Contrôle de la demande » et « Vérification finale » sont des boutons désactivés, cochés ✓ mais sans durée, alors que les autres étapes affichent « 1s » et sont cliquables.
- Hésitations factuelles : aucune.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « 🏠 Tableau de bord » → la carte « Convertisseur echec » est en tête, avec le badge « Échec », la cause en clair et « → À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte → vue projet, badge « Échec ». Une alerte en haut donne la cause et le conseil. Le bouton « ↻ Relancer l'étape échouée » est en tête. Dans le pipeline, l'étape 5 est marquée ✗, à 31 %. Journal : « ✗ 3 tests en échec (simulation) » (S4-02-projet-echec.png).
  3. Clic sur « Détails techniques » → la ligne « scaffold: 3 tests ne passent pas (échec simulé). » se déplie (S4-03-cause.png).
  4. Clic sur « ↻ Relancer l'étape échouée » → l'alerte disparaît. Le badge passe à « Construction » et l'étape 5 à ●. Le journal affiche encore les anciennes lignes « ✗ 3 tests en échec (simulation) » juste après le clic (S4-04-apres-relance.png).
  5. Attente d'environ 13 s → « Attente déploiement » et « ✓ Construction terminée — prochaine étape : approuver le déploiement. » à 100 % (S4-05-final.png).
- Textes exacts :
  - Carte : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » / « → À relancer »
  - Alerte : « L'étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. »
  - Journal avant relance : « Mise en place du projet · échouée · tentative 2 · 1 tours · 4,7k jetons · arrêt anormal · n° 14 »
  - Tâches bloquées : « ⤺ T01 » (infobulle « En attente de »)
- Contrôles sans libellé : aucun nouveau.
- Hésitations factuelles : aucune.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « 🏠 Tableau de bord ».
  2. Clic sur la carte « Suivi de plantes » (« → Déploiement à approuver ») → la vue s'ouvre directement sur l'onglet « Déploiement ». Contenu : « Prêt à déployer — approbation requise », un champ de consignes, le bouton « Approuver le déploiement ». Dans cette vue, il n'y a ni le bandeau « Construction terminée » ni le bouton « ▶ Préparer le déploiement » (S5-01-projet.png).
  3. Clic sur l'onglet « Artefacts » → on y voit le « Dossier du projet : /tmp/ux/ws/suivi-de-plantes » avec les boutons « 📋 Copier » et « 📂 Ouvrir le dossier ». L'arborescence comprend docs/ (design, ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json) et CLAUDE.md, et SPEC.md est affiché par défaut. Dans cet onglet, le bandeau « ✓ Construction terminée… » et le bouton « ▶ Préparer le déploiement » apparaissent (S5-02-artefacts.png).
  4. Clic sur « PROGRESS.md » → « Progression » s'affiche avec des lignes horodatées en ISO, de « workspace initialisé » jusqu'à « vérification finale OK — prêt à déployer » (S5-03-rapport.png).
  5. Clic sur « FEATURE_AUDIT.md » → « Audit de conformité — passe 1 ». Le tableau Markdown s'affiche comme un seul paragraphe de texte brut avec les `|` et `|---|` (S5-04-audit.png).
  6. Clic sur l'onglet « Déploiement » → formulaire d'approbation (S5-05-deploiement.png). Je ne l'ai pas approuvé : le scénario ne le demande pas.
- Textes exacts :
  - « Prêt à déployer — approbation requise »
  - « Le pipeline est terminé et vérifié. Fournis les consignes de déploiement puis approuve pour lancer la session assistée. »
  - « ⚠️ Ne colle pas de secrets ici : crée plutôt un fichier .env directement dans le workspace. Ces consignes sont transmises à la session de déploiement. »
  - Audit (texte brut) : « | Fonctionnalité | Statut | Constat | Captures | |---|---|---|---| | F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — | | F2 — Sortie utilisateur | ok | simulation — rendu constaté | — | »
- Contrôles sans libellé : aucun nouveau.
- Hésitations factuelles :
  - Je n'ai pas trouvé de fichier nommé « rapport ». J'ai pris PROGRESS.md et FEATURE_AUDIT.md comme rapport.
  - Les boutons d'en-tête changent selon l'onglet : « ▶ Préparer le déploiement » est absent sur l'onglet Déploiement et présent sur Artefacts.

## S6 — Réglages
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ⚙ Réglages » → page `/settings` (S6-01-reglages-haut.png). Elle est longue. Sections, de haut en bas :
     - réglages généraux : constructions simultanées, sessions simultanées, tâches en parallèle, modèle par défaut, reprise auto, sauter le durcissement, étude d'inspiration, budget USD ;
     - Notifications ;
     - GitHub ;
     - Mise à jour de pj-gen ;
     - Accès réseau local ;
     - Intégrations optionnelles ;
     - Modèle par étape (19 listes) ;
     - Limites par étape (19 lignes tours/minutes) ;
     - un seul bouton « Enregistrer », tout en bas.
  2. « Tâches en parallèle par projet » passé de 1 à 2.
  3. Survol, ce qui fait défiler la page jusqu'à « Enregistrer » (S6-02-reglages-bas.png), puis clic → « Enregistré ✓ » apparaît à côté du bouton (S6-03-enregistre.png).
  4. Rechargement de `/settings` → la valeur est bien à « 2 » (S6-04-verif-rechargement.png).
- Textes exacts :
  - « Enregistré ✓ »
  - « Barrière fermée : aucune mise à jour automatique »
  - « Le serveur est déjà exposé via PJGEN_HOST — ce réglage est sans effet. » (la case « Exposer pj-gen sur le réseau local » est désactivée)
  - « ⚠️ Aucune authentification : n'active ceci que sur un réseau de confiance — tout appareil du réseau pourra piloter pj-gen. »
  - Intégrations : « clé requise pour activer »
  - Le bouton « Envoyer un test » (Notifications) est désactivé tant que l'adresse est vide.
- Contrôles sans libellé :
  - Section « Modèle par étape » : les 19 listes déroulantes (Cadrage … Import de dépôt) n'ont pas de nom accessible.
  - Section « Limites par étape » : 38 champs numériques nommés seulement « tours max » / « minutes max », répétés, sans le nom de l'étape.
- Hésitations factuelles :
  - Il n'y a qu'un seul « Enregistrer », en bas d'une page très longue, et rien en haut.
  - Plusieurs réglages n'ont pas d'explication visible : « Constructions simultanées max », « Modèle par défaut », « Reprise automatique au démarrage », « Sauter l'étape de durcissement des tests », « Budget max par session », « Intervalle de scan des issues ».
  - La console navigateur n'a montré aucun avertissement ni aucune erreur.
