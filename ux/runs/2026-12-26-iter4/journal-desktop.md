# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord. On y voit le bandeau « 🧪 Mode démonstration », le quota, « Constructions actives (0/2) » avec 2 emplacements libres, puis 3 projets (S1-01-tableau.png).
  2. Clic sur « + Nouveau projet ». Le formulaire « Nouveau projet » s'ouvre dans la page avec les champs Titre et Description, « 🎨 Maquette (optionnel) ▸ », les listes Taille du projet (Auto) et Modèle (défaut), et les boutons Annuler et « Créer et démarrer le cadrage » (ce dernier désactivé).
  3. Saisie du titre « Minuteur pomodoro ».
  4. Saisie de la description. Le bouton « Créer et démarrer le cadrage » devient actif (S1-02-formulaire.png).
  5. Clic sur « Créer et démarrer le cadrage ». La page du projet s'ouvre (URL /projects/…), avec l'onglet Cadrage sélectionné et le statut « Cadrage ». La première réponse est déjà affichée, sans attente visible (S1-03-apres-creation.png, S1-04-premiere-reponse.png).
- Textes exacts :
  - « Indique un titre et décris ton projet pour pouvoir le créer. » (avant la saisie)
  - Réponse du cadrage : « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? As-tu une préférence de stack ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Gabarit proposé : Produit minimal — Périmètre simulé: produit minimal utilisable de bout en bout. »
  - Bloc secrets : « Aucun accès requis identifié pour l'instant — le cadrage les déclarera s'il y en a. »
  - Sur le tableau de bord, le projet apparaît ensuite avec « Cadrage » et « → Votre réponse est attendue ».
- Contrôles sans libellé : aucun.
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « 🏠 Tableau de bord », puis sur la carte « Carnet de recettes » (Cadrage, « → Votre réponse est attendue »). L'onglet Cadrage s'affiche avec la même réponse simulée qu'en S1 et deux boutons de suggestion : « Qui sont les utilisateurs cibles ? » et « Préférence de stack ? » (S2-01-cadrage.png).
  2. Saisie de « Moi seul, stack libre » validée par Entrée. Mon message apparaît, puis « Chargement… ». Environ 3 s plus tard, la réponse arrive et les boutons de suggestion disparaissent (S2-02-reponse.png).
  3. Clic sur « 📄 Générer la spécification ». Le message « ⏳ Génération de la spécification en cours (30 à 90 s)… » s'affiche et le bouton devient « Génération en cours… » (désactivé). La spécification arrive en moins de 4 s.
  4. Spécification affichée : un bloc dépliable « ▾ 📄 Spécification générée », le bouton « Ouvrir dans Artefacts », et le contenu « SPEC — Projet simulé » (Objectif, Fonctionnalités F1/F2, Hors périmètre). Le statut passe à « Spécification prête » et un bouton « ▶ Valider et lancer la construction » apparaît (S2-03-spec.png).
  5. Clic sur « ▶ Valider et lancer la construction ». Une fenêtre de confirmation « Lancer la construction ? » s'ouvre, avec le focus sur « Revenir » (S2-04-confirmation.png).
  6. Clic sur « ▶ Lancer ». Le statut passe à « Construction », l'onglet Pipeline est sélectionné, on lit « Étape 3/13 — Architecture · 15 % » et « Gabarit : Produit minimal » (S2-05-apres-validation.png).
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant. »
  - « 📄 Spécification générée (« Projet simulé ») — relis-la ci-dessus, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Fenêtre : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (gabarit : Produit minimal). Tu pourras la suspendre à tout moment. »
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Fait constaté : le contenu de la spécification (« Projet simulé ») ne parle pas de recettes. Le bandeau de démonstration l'annonce.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (j'ai seulement attendu et observé)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement : « Étape 3/13 — Architecture · 15 % ». La liste des 13 étapes montre ✓ pour les terminées, ● pour celle en cours et ○ pour celles à venir (les étapes à venir sont des boutons désactivés). Le journal affiche « Architecture · en cours · tentative 1 · 0 échanges · Consommation : — » (S3-01-pendant.png).
  2. 3 s plus tard : « Étape 6/13 — Implémentation (1/3 tâches) · 38 % ». Un bloc « Tâches » apparaît : T01 Squelette CLI (étiquette « fondations »), T02 Logique métier, T03 Sortie utilisateur (S3-02-pendant.png).
  3. 3 s plus tard : « Étape 12/13 — Documentation · 85 % ». L'en-tête indique l'étape courante « Documentation » (S3-03-pendant.png).
  4. 3 s plus tard : le statut passe à « Attente déploiement ». La barre indique « ✓ Construction terminée — prochaine étape : approuver le déploiement. » et 100 %. Les 13 étapes sont à ✓ et les 3 tâches aussi. Un bandeau avec le bouton « Approuver le déploiement → » apparaît, ainsi qu'un bouton « 🔄 Demander une amélioration » (S3-04-final.png).
- Textes exacts : « ✓ Construction terminée — prochaine étape : approuver le déploiement. » ; dans le journal : « Documentation · réussie · tentative 1 · 3 échanges », « ✓ Tous les tests passent (simulation) », « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) ».
- Contrôles sans libellé : aucun. Les icônes ✓/●/○ sont marquées aria-hidden, et chaque bouton d'étape porte le nom de l'étape.
- Hésitations : aucune. Faits constatés : à la fin, « Contrôle de la demande » et « Vérification finale » sont des boutons désactivés, sans durée affichée, contrairement aux autres étapes. Le journal indique « Consommation : — » avec l'infobulle « Aucune donnée de consommation (exécutions antérieures à cette version) » pour une étape qui venait de démarrer.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « 🏠 Tableau de bord ». La carte « Convertisseur echec » affiche « Échec », « Étape 5/13 · Tâches 0/3 · 31 % », la cause en clair et « → À relancer » (S4-01-liste.png).
  2. Clic sur la carte. La page du projet affiche le statut « Échec » et une alerte en haut, avec les boutons « ↻ Relancer l'étape échouée », « 🔄 Demander une amélioration » et « Abandonner le projet ». Dans la pipeline : « ✗ Étape 5/13 — Mise en place du projet — échouée » (S4-02-projet.png, S4-03-cause.png pour l'alerte seule).
  3. Clic sur « ↻ Relancer l'étape échouée ». Le statut passe tout de suite à « Construction », l'alerte disparaît, l'étape 5 repasse à ● et un bouton « ⏸ Pause » apparaît (S4-04-apres-relance.png).
  4. Attente d'environ 12 s : statut « Attente déploiement », « ✓ Construction terminée — prochaine étape : approuver le déploiement. », 100 % (S4-05-final.png).
- Textes exacts :
  - Carte : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » et « → À relancer ». L'infobulle de la cause indique « scaffold: 3 tests ne passent pas (échec simulé). »
  - Alerte : « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. » Elle contient aussi un repli « Détails techniques ».
  - Journal avant relance : « Mise en place du projet · échouée · tentative 2 · 1 échanges · Consommation : 4,7k · arrêt anormal » et « ✗ 3 tests ne passent pas (simulation) ».
  - Journal après relance : « Mise en place du projet · en cours · tentative 1 · 0 échanges ».
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Faits constatés : avant la relance, le journal indiquait « tentative 2 » et, juste après, « tentative 1 ». Pendant l'échec, les tâches T02 et T03 étaient marquées « ⤺ T01 » avec l'infobulle « En attente de ».

## S5 — Lire un rapport / les livrables
- Résultat : réussi (je n'ai pas cliqué sur l'approbation du déploiement, je l'ai seulement repérée)
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « 🏠 Tableau de bord », puis sur la carte « Suivi de plantes » (« Attente déploiement », « 13/13 · Tâches 3/3 · 100 % », « → Déploiement à approuver »). La page du projet s'ouvre sur le bandeau « ✓ Construction terminée — prochaine étape : approuver le déploiement. » avec le bouton « Approuver le déploiement → » (S5-01-projet.png).
  2. Clic sur l'onglet « Artefacts ». On y trouve « Dossier du projet : /tmp/ux/ws/suivi-de-plantes » avec les boutons « 📋 Copier » et « 📂 Ouvrir le dossier ». Le bloc « Documents clés » contient 📘 Rapport de fin (« Ce qui a été construit, vérifié, et ce qu'il reste à faire »), 📘 Spécification (docs/SPEC.md) et 📘 Journal de progression (docs/PROGRESS.md), suivis d'une arborescence de fichiers. Par défaut, le rapport de fin est ouvert : titre « Rapport de findocs/FEATURE_AUDIT.md », puis « Audit de conformité — passe 1 » sous forme de tableau (F1 et F2 « ok ») (S5-02-rapport.png).
  3. Clic sur « 📘 Spécification ». La spécification s'affiche : « SPEC — Projet simulé » (S5-03-spec.png).
  4. Clic sur l'onglet « Déploiement ». Titre « Prêt à déployer — approbation requise », un champ de consignes, un avertissement et le bouton « Approuver le déploiement » (S5-04-deploiement.png).
- Textes exacts :
  - « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - Champ : « Consignes de déploiement (cible, accès, domaine…) »
  - « ⚠️ Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
- Contrôles sans libellé : aucun.
- Hésitations : faits constatés :
  - L'en-tête de la visionneuse colle le titre et le chemin sans espace (« Rapport de findocs/FEATURE_AUDIT.md », « Spécificationdocs/SPEC.md »).
  - Le « Rapport de fin » ouvre FEATURE_AUDIT.md, un audit de conformité, et ne contient pas de partie « ce qu'il reste à faire ».
  - Je n'ai pas cherché la liste des tâches dans Artefacts : elle était visible dans Pipeline et tasks.json figure dans l'arborescence.

## S6 — Réglages
- Résultat : réussi
- Actions : 6
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ⚙ Réglages ». Haut de la page : fil d'Ariane « Tableau de bord › Réglages », puis des réglages chiffrés et des cases, chacun avec une phrase d'aide (S6-01-reglages-haut.png).
  2. Touche Fin pour aller en bas de page. On voit les sections Intégrations optionnelles et « Réglages avancés (modèle et limites par étape) » (repliée), puis le bouton « Enregistrer » (S6-02-reglages-bas.png).
  3. Changement de « Projets construits en même temps (max) » de 2 à 3.
  4. Clic sur « Enregistrer ». Le message « Réglages enregistrés à 09:34 ✓ » s'affiche (S6-03-enregistre.png).
  5. Rechargement de l'adresse de départ. Le tableau de bord affiche « Constructions actives (0/3) » (S6-04-tableau-verif.png).
  6. Retour sur « ⚙ Réglages » : le champ vaut bien 3.
- Réglages visibles, avec leur aide affichée :
  - **Projets construits en même temps (max)** : 2.
  - **Assistants IA actifs en même temps (max)** : 4.
  - **Tâches en parallèle par projet** : 1.
  - **Modèle d'IA par défaut** : opus, avec l'aide « Opus : le plus capable… Haiku : rapide et économe ».
  - **Reprise automatique au démarrage** : cochée.
  - **Sauter l'étape « Renforcement des tests »** : non cochée.
  - **Étude d'inspiration visuelle avant la maquette** : cochée.
  - **Dépense max par assistant (USD)** : 5, avec l'aide « 0 = pas de limite ».
  - **Notifications** : adresse ntfy vide et 3 cases cochées. Le bouton « Envoyer un test » est désactivé, avec « Saisis une adresse de notification pour pouvoir envoyer un test. »
  - **GitHub** : « Publier les projets en privé par défaut » est coché, vérification des issues toutes les 5 minutes.
  - **Mise à jour de pj-gen** : « Barrière fermée : aucune mise à jour automatique » et le bouton « Autoriser la mise à jour ».
  - **Accès réseau local** : la case est désactivée, avec « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » et « Accessible depuis : http://172.30.6.2:4390 ».
  - **Intégrations optionnelles** : context7 et EXA, avec « clé requise pour activer », et « Mémoire persistante en cadrage » sur Désactivée.
  - **Réglages avancés** : section repliée, avec « Les valeurs par défaut conviennent dans la plupart des cas. »
- Textes exacts : « Réglages enregistrés à 09:34 ✓ ». Avant l'enregistrement, la zone « status » existe mais est vide.
- Contrôles sans libellé :
  - Dans le groupe replié « Réglages avancés », l'arbre d'accessibilité montre environ 19 séries d'options « opus / sonnet / haiku » isolées, sans liste déroulante nommée au-dessus d'elles.
  - Les noms accessibles des champs chiffrés et des cases reprennent la phrase d'aide entière (ex. « Projets construits en même temps (max) Nombre de projets dont… »).
- Hésitations : aucune pour trouver le réglage ou l'enregistrer. Fait constaté : après le passage à 3, le tableau de bord affiche « Constructions actives (0/3) » mais montre toujours 2 cases « Emplacement de construction libre ».

Les 16 captures obligatoires et les captures supplémentaires sont toutes dans `/out/`, sous le format de nom `<ID>-<nn>-<mot>.png`.
