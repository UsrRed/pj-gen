# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur `http://pjgen-ux-app:4390/`. Le tableau de bord s'affiche avec le bandeau « Mode démonstration », la carte « Quota des 5 dernières heures : 303,6k jetons consommés », « Constructions actives (0/2) » avec deux « Emplacement de construction libre », et « Tous les projets » avec 3 cartes (S1-01-dashboard.png).
  2. Clic sur « + Nouveau projet » → un formulaire « Nouveau projet » s'ouvre dans la page. Il contient les champs Titre et Description, « Maquette (optionnel) ▸ », « Taille du projet » (Auto par défaut) et « Modèle » (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé ; il est accompagné de la note « Indique un titre et décris ton projet pour pouvoir le créer. »
  3. Saisie du titre « Minuteur pomodoro ».
  4. Saisie de la description « Un minuteur pomodoro dans le navigateur avec statistiques hebdomadaires » → le bouton devient actif (S1-02-formulaire.png).
  5. Clic sur « Créer et démarrer le cadrage » → la page du projet s'ouvre (`/projects/237079bc…`). On voit le titre « Minuteur pomodoro », le badge « Cadrage », les onglets Cadrage (sélectionné), Construction, Artefacts, Aperçu et Déploiement (S1-03-apres-creation.png).
  6. La première réponse du cadrage était déjà affichée sans attente : « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? As-tu une préférence de stack ? / Quand tu es prêt, clique sur **Générer la spécification**. » En dessous : « Taille proposée : Produit minimal », deux boutons de réponse rapide, une zone de saisie, « Envoyer » (désactivé) et « Générer la spécification » (S1-04-premiere-reponse.png).
- Textes exacts :
  - « Mode démonstration : aucune IA n'est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
  - « Indique un titre et décris ton projet pour pouvoir le créer. »
  - « Taille proposée : Produit minimal — Périmètre simulé: produit minimal utilisable de bout en bout. »
  - Panneau « Accès & secrets » : « Aucun accès requis identifié pour l'instant — le cadrage les déclarera s'il y en a. »
- Contrôles sans libellé : aucun repéré.
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord » dans la barre de navigation → la liste affiche 4 projets. La carte « Carnet de recettes » indique « Cadrage » et « → Ta réponse est attendue ».
  2. Clic sur la carte « Carnet de recettes » → l'onglet Cadrage s'ouvre. Il montre le message initial de l'utilisateur et les mêmes questions simulées qu'en S1 (S2-01-cadrage.png).
  3. Saisie de « Moi seul, stack libre » puis Entrée → la bulle de l'utilisateur apparaît avec « Chargement… ». Environ 3 s plus tard, la réponse arrive et les boutons de réponse rapide disparaissent (S2-02-reponse.png).
  4. Clic sur « Générer la spécification » → le texte « ⏳ Génération de la spécification en cours… » s'affiche et le bouton devient « Génération en cours… » (désactivé). Moins de 3 s plus tard, le badge passe à « Spécification prête ». Une région « Spécification générée » apparaît en haut de l'onglet, avec les sections Objectif, Fonctionnalités F1/F2 et Hors périmètre, et les boutons « Valider et lancer la construction » et « Ouvrir dans Artefacts » (S2-03-spec.png).
  5. Clic sur « Valider et lancer la construction » → une boîte de dialogue « Lancer la construction ? » s'ouvre avec les boutons « Revenir » et « Lancer » (S2-04-confirmation.png).
  6. Clic sur « Lancer » → l'onglet Construction est sélectionné automatiquement et le badge affiche « Construction ». On lit « Étape 3/13 — Architecture », 15 %, puis la liste des 13 étapes et le journal (S2-05-apres-validation.png).
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « ⏳ Génération de la spécification en cours… »
  - « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant. »
  - « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Dialogue : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. »
  - Infobulle de la taille après validation : « … Taille figée à la validation de la spécification »
  - Journal : « L'étape « Architecture » démarre — le journal s'affichera ici dès les premières actions de l'IA. »
- Contrôles sans libellé : aucun repéré. Le titre de la région SPEC contient un bouton « ▾Spécification générée » qui sert de repli.
- Hésitations : aucune. Le titre de la SPEC affichée est « SPEC — Projet simulé » et non « Carnet de recettes », ce qui est annoncé par le bandeau démo.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (observation et attentes de 3 s uniquement, dans la continuité de S2)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement : « Étape 3/13 — Architecture », 15 %. Les étapes 1 et 2 sont marquées ✓ avec « 1s », l'étape 3 ● avec « 0s », les autres ○ et désactivées. L'en-tête du journal indique « Architecture · en cours » (S3-01-pendant.png).
  2. Attente de 3 s → « Étape 6/13 — Implémentation (1/3 tâches) », 38 %. Un bloc « Tâches » apparaît : T01 « Squelette CLI » ✓ (étiquette « fondations »), T02 « Logique métier » ✓, T03 « Sortie utilisateur » ●. Journal : « Implémentation T02 · en cours », « ● Analyse de la consigne (simulation) » (S3-02-pendant.png).
  3. Attente de 3 s → « Étape 10/13 — Audit de conformité », 69 % (S3-03-pendant.png).
  4. Attente de 3 s → le badge passe à « Attente déploiement ». La progression indique « 13/13 étapes terminées », 100 %, et toutes les étapes sont ✓. Un bandeau dit « ✓ Construction terminée — prochaine étape : approuver le déploiement. » avec un bouton « Voir le déploiement → ». Le bouton « Pause » est remplacé par « Demander une amélioration » (S3-04-final.png).
- Textes exacts :
  - « Étape 3/13 — Architecture », « Étape 6/13 — Implémentation (1/3 tâches) », « Étape 10/13 — Audit de conformité », « 13/13 étapes terminées »
  - « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal final : « Documentation · réussie · 3 échanges avec l'IA · Consommation : 4,7k jetons », « ✓ Tous les tests passent (simulation) »
  - « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
- Contrôles sans libellé : aucun. À noter : dans l'état final, « Contrôle de la demande » et « Vérification finale » sont des boutons ✓ mais désactivés et sans durée, alors que les autres étapes terminées sont cliquables et affichent « 1s ».
- Hésitations : aucune.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord ». Sur la carte « Convertisseur echec », on lit le badge « Échec », « Étape 5/13 · Tâches 0/3 », 31 %, « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » et « → À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte → la page projet s'ouvre sur l'onglet Construction. Le bouton principal est « ↻ Relancer l'étape échouée ». Un bloc d'alerte et la ligne « ✗ Étape 5/13 — Mise en place du projet — échouée » sont affichés. Dans la liste, l'étape 5 est marquée ✗ ; les tâches T02 et T03 portent la mention « ⤺ T01 » avec l'infobulle « En attente de » (S4-02-projet-echec.png).
  3. Capture de l'alerte seule (S4-03-cause.png).
  4. Clic sur « Relancer l'étape échouée » → la construction reprend tout de suite, sans boîte de confirmation. L'alerte disparaît et la ligne affiche « Étape 6/13 — Implémentation (1/3 tâches) », 38 % (S4-04-apres-relance.png).
  5. Attente d'environ 13 s → « 13/13 étapes terminées », 100 %, badge « Attente déploiement » et bandeau « ✓ Construction terminée — prochaine étape : approuver le déploiement. » (S4-05-final.png).
- Textes exacts :
  - Alerte : « L'étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. » / un repli « Détails techniques »
  - Infobulle sur la carte du tableau de bord : « scaffold: 3 tests ne passent pas (échec simulé). »
  - Journal : « Mise en place du projet · échouée · 2e essai · 1 échange avec l'IA · Consommation : 4,7k jetons · arrêt anormal » / « ✗ 3 tests ne passent pas (simulation) »
  - Infobulle « 2e essai » : « Nombre d'essais de cette étape. Quand une étape échoue pour une raison passagère, pj-gen la relance tout seul avant de te la signaler ; tes relances comptent aussi. »
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Après le clic sur relancer, aucun message de confirmation propre à la relance ne s'est affiché : seule la progression a changé.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord ».
  2. Clic sur la carte « Suivi de plantes » → la page projet s'ouvre directement sur l'onglet **Déploiement**. On y voit « Prêt à déployer — approbation requise », une zone « Consignes de déploiement (cible, accès, domaine…) » et le bouton « Approuver le déploiement » (S5-01-projet.png, S5-02-decision.png).
  3. Clic sur l'onglet « Artefacts » → la page affiche « Dossier du projet : /tmp/ux/ws/suivi-de-plantes » avec les boutons Copier et Ouvrir le dossier. Sous « Documents clés », on trouve Audit de conformité, Spécification et Journal de progression, suivis de l'arborescence docs/ (ACCESS.md, ARCHITECTURE.md, FEATURE_AUDIT.md, PROGRESS.md, SPEC.md, tasks.json, design/) et de CLAUDE.md. L'audit de conformité est affiché par défaut sous forme de tableau F1/F2 « ok » (S5-03-artefacts.png).
  4. Clic sur « Journal de progression » → la liste horodatée s'affiche : dossier créé, T01/T02/T03 terminés, « vérification finale OK — prêt à déployer » (S5-04-rapport.png).
- Textes exacts :
  - « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
  - Audit : « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout », « F2 — Sortie utilisateur | ok | simulation — rendu constaté »
  - « 2026-12-26 10:19 — vérification finale OK — prêt à déployer »
  - Le bandeau « ✓ Construction terminée — prochaine étape : approuver le déploiement. » apparaît sur l'onglet Artefacts mais pas sur l'onglet Déploiement.
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Je n'ai trouvé aucun document intitulé « rapport de fin » ; les éléments les plus proches sont l'audit de conformité et le journal de progression. Le déploiement n'a pas été approuvé : le scénario ne le demande pas.

## S6 — Réglages
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Réglages » dans la barre de navigation → la page Réglages s'ouvre avec le fil d'Ariane « Tableau de bord › Réglages » (S6-01-reglages-haut.png).
  2. Touche Fin pour descendre en bas de la page. On voit les sections Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, « Réglages avancés » (repliés), puis le statut « Aucune modification en attente » et le bouton « Enregistrer » (S6-02-reglages-bas.png).
  3. Saisie de 2 dans « Tâches en parallèle par projet » (valeur précédente : 1) → le statut devient « ● Modifications non enregistrées ».
  4. Clic sur « Enregistrer » → le statut affiche « Réglages enregistrés à 10:21 ✓ » (S6-03-apres-modif.png).
  5. Rechargement de la page `/settings` → le champ affiche toujours « 2 ».
- Réglages visibles, chacun avec une description sous le libellé :
  - Projets construits en même temps (2)
  - Assistants IA actifs en même temps (4)
  - Tâches en parallèle par projet
  - Modèle d'IA par défaut (opus)
  - Reprise automatique au démarrage (cochée)
  - Sauter l'étape « Renforcement des tests » (non cochée)
  - Étude d'inspiration visuelle (cochée)
  - Dépense max par assistant en USD (5)
  - Adresse ntfy et 3 cases d'événements
  - Publier les projets en privé par défaut
  - Vérification des issues GitHub (5 min)
  - Barrière de mise à jour
  - Exposer sur le réseau local (désactivé)
  - context7, EXA et Mémoire persistante
- Textes exacts :
  - « Aucune modification en attente » → « ● Modifications non enregistrées » → « Réglages enregistrés à 10:21 ✓ »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (le bouton « Envoyer un test » est désactivé)
  - « Barrière fermée : aucune mise à jour automatique »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. »
  - « clé requise pour activer » (context7 et EXA)
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Le seul bouton « Enregistrer » se trouve tout en bas de la page.
