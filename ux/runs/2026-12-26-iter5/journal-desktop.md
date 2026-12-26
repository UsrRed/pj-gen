# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord. On voit « Constructions actives (0/2) », la section « Tous les projets » avec 3 cartes et le bouton « + Nouveau projet » (S1-01-dashboard.png).
  2. Clic sur « + Nouveau projet ». Un formulaire « Nouveau projet » s'ouvre dans la page. Il contient : Titre, Description (« Décris ton projet… »), « 🎨 Maquette (optionnel) ▸ », « Taille du projet » (Auto par défaut), « Modèle » (défaut (réglages)). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie du titre « Minuteur pomodoro ».
  4. Saisie de la description. Le bouton « Créer et démarrer le cadrage » devient actif (S1-02-formulaire.png).
  5. Clic sur « Créer et démarrer le cadrage ». La page du projet s'ouvre (/projects/…) avec le statut « Cadrage », l'onglet « Cadrage » sélectionné, la description reprise comme premier message (09:48) et la première réponse du cadrage déjà affichée (S1-03-apres-creation.png, S1-04-cadrage.png).
  6. Clic sur « Tableau de bord ». La carte « Minuteur pomodoro — Cadrage — → Votre réponse est attendue » apparaît dans la liste (S1-05-liste.png).
- Textes exacts :
  - Formulaire désactivé : « Indique un titre et décris ton projet pour pouvoir le créer. »
  - Aide sous la taille : « Le cadrage évaluera la taille et te la proposera. Le gabarit pilote le nombre de tâches, les budgets, les étapes du pipeline et le périmètre autorisé. »
  - Première réponse du cadrage : « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? / As-tu une préférence de stack ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - Sous la réponse : « Taille proposée : Produit minimal — Périmètre simulé: produit minimal utilisable de bout en bout. »
  - Boutons de réponse rapide : « Qui sont les utilisateurs cibles ? », « Préférence de stack ? »
  - Bandeau permanent : « 🧪 Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
  - Carte dans la liste : « → Votre réponse est attendue »
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » (statut Cadrage, « → Votre réponse est attendue »). La page du projet s'ouvre sur les questions du cadrage (09:47) (S2-01-cadrage.png).
  2. Saisie de « Moi seul, stack libre » dans le champ « Précisions, réponses aux questions… ».
  3. Clic sur « Envoyer ». Mon message s'affiche (09:48), suivi de « Chargement… ». Environ 3 s plus tard, la réponse arrive et les boutons de réponse rapide disparaissent (S2-02-reponse.png).
  4. Clic sur « 📄 Générer la spécification ». Le message « ⏳ Génération de la spécification en cours… » apparaît et le bouton devient « Génération en cours… » (désactivé). Moins de 5 s plus tard, le statut passe à « Spécification prête » et une région « Spécification générée » s'affiche au-dessus du chat (S2-03-spec.png).
  5. Clic sur « ▶ Valider et lancer la construction » (ce bouton apparaît deux fois : en en-tête et sous la SPEC). Une boîte de dialogue « Lancer la construction ? » s'ouvre (S2-04-confirmation.png).
  6. Clic sur « ▶ Lancer ». Le statut passe à « Construction », l'onglet « Construction » est sélectionné et affiche « Étape 3/13 — Architecture, 15 % ». Le bouton « Pause » apparaît (S2-05-apres-validation.png).
- Textes exacts :
  - Réponse : « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - Région SPEC : « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. » Contenu : « SPEC — Projet simulé / Objectif / Fonctionnalités F1, F2 / Hors périmètre ». Boutons : « ▶ Valider et lancer la construction », « Ouvrir dans Artefacts ».
  - Message dans le chat : « 📄 Spécification générée (« Projet simulé ») — relis-la ci-dessus, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Dialogue : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons : « Revenir » (qui a le focus), « ▶ Lancer ».
  - Après le lancement : « Taille : Produit minimal », avec l'infobulle « … Taille figée à la validation de la spécification ».
- Contrôles sans libellé : aucun.
- Hésitations : aucune. La SPEC affichée est un contenu simulé générique (« Projet simulé ») et ne parle pas des recettes.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (j'ai seulement attendu et observé)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement (vers 09:49:17) : « Étape 3/13 — Architecture, 15 % ». La liste montre 13 étapes : ✓ pour celles terminées, avec une durée (1s), ● pour l'étape en cours et ○ pour celles à venir (désactivées). Le panneau « Journal » affiche « Architecture · en cours · tentative 1 » (S3-01-construction.png).
  2. +7 s : « Étape 6/13 — Implémentation (1/3 tâches), 38 % ». Le journal affiche « Implémentation T02 · en cours · tentative 1 » et « ● Analyse de la consigne (simulation) » (S3-02-implementation.png).
  3. +7 s : « Étape 10/13 — Audit de conformité, 69 % ». Le panneau « Tâches » liste T01, T02 et T03 (S3-03-audit.png).
  4. +7 s : « 13/13 étapes terminées, 100 % ». Le statut passe à « Attente déploiement » et un bandeau de fin s'affiche avec le bouton « Approuver le déploiement → ». Les 3 tâches sont marquées ✓ (S3-04-final.png).
- Textes exacts :
  - Journal au démarrage d'une étape : « L’étape « Architecture » démarre — le journal s’affichera ici dès les premières actions de l’IA. »
  - Journal final : « Documentation · réussie · tentative 1 · 3 échanges avec l’IA · Consommation : 4,7k jetons », puis « ✓ Tous les tests passent (simulation) »
  - Case : « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - Bandeau de fin : « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
  - Étiquette de T01 : « socle technique », avec l'infobulle « Socle technique : modèle de données, boucle principale, plomberie dont tout le reste dépend. »
- Contrôles sans libellé : aucun. Dans l'état final, « Contrôle de la demande » et « Vérification finale » sont des boutons désactivés, sans durée et sans texte visible de nom à côté du ✓ (leur nom n'existe que dans le libellé du bouton).
- Hésitations : aucune.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord ». La carte « Convertisseur echec » affiche le badge « Échec », « Étape 5/13 · Tâches 0/3 — 31 % », la cause et « → À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte. La page du projet a le statut « Échec » et une alerte en haut, avec les boutons « ↻ Relancer l’étape échouée », « Demander une amélioration » et « Abandonner le projet ». La pipeline affiche « ✗ Étape 5/13 — Mise en place du projet — échouée » (S4-02-vue-projet.png, S4-03-cause.png qui ne montre que l'alerte).
  3. Clic sur « Relancer l’étape échouée ». L'alerte disparaît et le statut passe à « Construction ». Le journal affiche « Mise en place du projet · en cours · tentative 3 » (S4-04-apres-relance.png).
  4. Attente d'environ 6 s : « Étape 8/13 — Renforcement des tests, 54 % ». Environ 7 s plus tard : « 13/13 étapes terminées, 100 % », statut « Attente déploiement » et bandeau de fin (S4-05-final.png).
- Textes exacts :
  - Carte : « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). → À relancer » (infobulle : « scaffold: 3 tests ne passent pas (échec simulé). »)
  - Alerte : « L’étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. » Section repliable : « Détails techniques ».
  - Journal avant la relance : « Mise en place du projet · échouée · tentative 2 · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal », puis « ✗ 3 tests ne passent pas (simulation) »
  - Tâches bloquées : « ⤺ T01 » (infobulle « En attente de »)
  - Fin : « ✓ Construction terminée — prochaine étape : approuver le déploiement. »
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Le journal indiquait déjà « tentative 2 » avant ma relance, et ma relance est devenue la tentative 3.

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Tableau de bord ».
  2. Clic sur la carte « Suivi de plantes » (« Attente déploiement », « 13/13 · Tâches 3/3 100 % », « → Déploiement à approuver »). La page du projet s'ouvre directement sur l'onglet **Déploiement**, sous le bandeau « ✓ Construction terminée … » (S5-01-vue-projet.png).
  3. Clic sur l'onglet « Artefacts ». On y trouve « Dossier du projet : /tmp/ux/ws/suivi-de-plantes » (boutons « 📋 Copier » et « 📂 Ouvrir le dossier »), la section « Documents clés » (Audit de conformité, Spécification, Journal de progression) et l'arborescence des fichiers (docs/…, CLAUDE.md). L'audit de conformité s'affiche par défaut sous forme de tableau (S5-02-artefacts.png).
  4. Clic sur « Journal de progression ». La liste des étapes horodatées s'affiche (S5-03-progression.png).
  5. Clic sur l'onglet « Déploiement ». L'écran de décision s'affiche (S5-04-decision-deploiement.png). Je n'ai pas approuvé.
- Textes exacts :
  - Audit : « Audit de conformité — passe 1 ». Lignes : « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — »
  - Progression : « workspace initialisé / T01 terminé (Squelette CLI) / T02 terminé (Logique métier) / T03 terminé (Sortie utilisateur) / vérification finale OK — prêt à déployer », chaque ligne avec un horodatage ISO (ex. « 2026-12-26T09:48:19.761Z »)
  - Déploiement : « Prêt à déployer — approbation requise / La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. » Champ : « Consignes de déploiement (cible, accès, domaine…) ». Avertissement : « ⚠️ Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l’onglet Cadrage. Ces consignes sont transmises à l’assistant de déploiement. » Bouton : « Approuver le déploiement ».
- Contrôles sans libellé : aucun.
- Hésitations : j'ai cherché un document appelé « rapport » (de fin) et n'en ai trouvé aucun portant ce nom. Ce qui s'en rapproche le plus, ce sont « Audit de conformité » et « Journal de progression ». La page s'est ouverte sur l'onglet Déploiement, et non sur la vue d'ensemble de la construction.

## S6 — Réglages
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Réglages » dans l'en-tête. La page « Réglages » s'ouvre, avec un fil d'Ariane « Tableau de bord › Réglages ». En haut : nombre de projets en parallèle, assistants, tâches par projet, modèle par défaut, cases à cocher, dépense max (S6-01-reglages-haut.png).
  2. Défilement jusqu'à « Enregistrer » (survol). On voit les sections Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles et « Réglages avancés » (repliée), puis le bouton « Enregistrer » (S6-02-reglages-bas.png).
  3. Changement de « Projets construits en même temps (max) » de 2 à 3.
  4. Clic sur « Enregistrer ». Un message de confirmation s'affiche à côté du bouton (S6-03-apres-modif.png).
  5. Retour à l'adresse de départ pour vérifier. Le titre affiche « Constructions actives (0/3) », mais seuls **2** blocs « Emplacement de construction libre » apparaissent (S6-04-verification-dashboard.png).
- Textes exacts :
  - Confirmation : « Réglages enregistrés à 09:50 ✓ »
  - Chaque réglage visible a une aide. Par exemple : « Nombre de projets dont la construction avance en parallèle. Les autres attendent leur tour dans la file. » ; « Garde-fou : un assistant qui dépasse ce montant est arrêté. 0 = pas de limite. »
  - Notifications : « Saisis une adresse de notification pour pouvoir envoyer un test. » (« Envoyer un test » est désactivé)
  - Mise à jour : « Barrière fermée : aucune mise à jour automatique »
  - Réseau local : « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case désactivée)
  - Intégrations : « clé requise pour activer »
  - Avancés : « Les valeurs par défaut conviennent dans la plupart des cas. »
- Contrôles sans libellé :
  - Avant l'enregistrement, un élément `status` vide (zone de message) se trouve à côté d'« Enregistrer ».
  - Dans le groupe replié « Réglages avancés », environ 20 listes d'`option` (opus/sonnet/haiku) sont exposées dans l'arbre sans liste déroulante nommée qui les contienne.
- Hésitations : aucune pour trouver et enregistrer le réglage. J'ai constaté un écart entre « (0/3) » et les 2 emplacements affichés sur le tableau de bord.
