# Journal testeur — profil mobile

Les quatre scénarios ont réussi. Toutes les captures sont dans `/out/`. Le viewport mesurait 390 × 664 px.

## M1 — Tableau de bord sur mobile
- Résultat : réussi
- Actions : 0 (aucun clic : chargement de la page et un défilement de 332 px, qui est le défilement maximal, puisque la page fait 996 px de haut)
- Retours arrière / impasses : 0
- Étapes :
  1. Ouverture de `http://pjgen-ux-app:4390/` → en-tête « pj-gen », pastille « connecté », bouton « ☰ Menu », bandeau mode démonstration, titre « Tableau de bord », jauge de quota, « Constructions actives (0/2) » avec deux « Emplacement de construction libre » (`/out/M1-01-haut.png`)
  2. Défilement vers le bas → section « Tous les projets », bouton « + Nouveau projet » et trois cartes (`/out/M1-02-defile.png`)
- Textes exacts affichés :
  - « Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
  - « Quota des 5 dernières heures : 303,6k de consommation » · « remise à zéro à 12:08 » · bouton « Mettre du quota de côté »
  - Carte Convertisseur echec : badge « Échec », « Mise en place du projet », « Consommation : 37,2k jetons », « Étape 5/13 · Tâches 0/3 », « 31 % », « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). », « → À relancer »
  - Carte Suivi de plantes : badge « Attente déploiement », « Consommation : 69,8k jetons », « 13/13 · Tâches 3/3 », « 100 % », « → Déploiement à approuver »
  - Carte Carnet de recettes : badge « Cadrage », « Consommation : 4,7k jetons », « → Ta réponse est attendue »
- Contrôles sans libellé : aucun
- Hésitations : aucune. Les trois projets demandent chacun une action, signalée par une ligne « → … ».

## M2 — Répondre à un cadrage sur mobile
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » → onglet « Cadrage » sélectionné, conversation avec deux questions, encart « Taille proposée : Produit minimal », deux boutons de suggestion, zone de texte, « Envoyer » désactivé, « Générer la spécification » (`/out/M2-01-cadrage.png`)
  2. Saisie de « Pour moi et ma famille, pas de préférence de stack. » dans la zone « Précisions, réponses aux questions… » → texte visible dans la zone (`/out/M2-02-saisie.png`)
  3. Clic sur « Envoyer » → mon message apparaît, puis « Chargement… », puis la réponse simulée en moins de 3 s. Les boutons de suggestion disparaissent (`/out/M2-03-reponse.png`)
  4. Clic sur « Générer la spécification » → « ⏳ Génération de la spécification en cours… » et le bouton devient « Génération en cours… » (désactivé). En moins de 3 s, la région « Spécification générée » s’affiche en haut de l’onglet et le badge passe de « Cadrage » à « Spécification prête » (`/out/M2-04-spec.png`)
- Textes exacts affichés :
  - « C'est noté (mode simulation) : « Pour moi et ma famille, pas de préférence de stack. ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - « Relis-la avant de lancer la construction ; tu peux encore l’ajuster en répondant dans le chat puis en la régénérant. »
  - SPEC : « SPEC — Projet simulé », Objectif, « F1: fonctionnalité principale — critère: ça marche. », « F2: sortie utilisateur claire. », Hors périmètre « Tout le reste. »
  - Boutons « Valider et lancer la construction » et « Ouvrir dans Artefacts »
  - Message dans le chat : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
- Contrôles sans libellé : aucun
- Hésitations : aucune.

## M3 — Relancer un échec sur mobile
- Résultat : réussi
- Actions : 4 (retour au tableau de bord par le logo, ouverture du projet, dépliage de la cause, relance)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur le logo « pj-gen » → tableau de bord
  2. Clic sur la carte « Convertisseur echec » → onglet « Construction », badge « Échec », boutons « ↻ Relancer l’étape échouée » et « Demander une amélioration », encadré d’alerte, liste des étapes avec ✗ sur « Mise en place du projet » (`/out/M3-01-echec.png`)
  3. Clic sur « Détails techniques » dans l’alerte → affiche « scaffold: 3 tests ne passent pas (échec simulé). » (`/out/M3-02-cause.png`)
  4. Clic sur « Relancer l’étape échouée » → tout de suite, le badge passe à « Construction », un bouton « Pause » remplace les deux boutons, l’alerte disparaît, l’étape passe à ● et le journal affiche « Mise en place du projet · en cours · tentative 3 » (`/out/M3-03-relance.png`)
  5. Attente de 3 s → « Étape 8/13 — Renforcement des tests », « 54 % », journal « Renforcement des tests · en cours · tentative 1 » (`/out/M3-04-progression.png`)
- Textes exacts affichés :
  - Alerte : « L’étape « Mise en place du projet » a échoué » / « 3 tests ne passent pas (échec simulé). » / « Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. »
  - « ✗ Étape 5/13 — Mise en place du projet — échouée » · « 31 % »
  - Journal avant la relance : « Mise en place du projet · échouée · tentative 2 · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt anormal » ; « ● Analyse de la consigne (simulation) » ; « ✗ 3 tests ne passent pas (simulation) »
  - Case « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) »
  - Après la relance, aucun message de confirmation séparé (ni bandeau ni toast) : seuls le badge, les boutons et le journal changent.
- Contrôles sans libellé : aucun. Les icônes ✓/✗/○/▸ sont marquées `aria-hidden` et les boutons d’étape ont un nom.
- Hésitations : aucune.

## M4 — Navigation mobile
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « ☰ Menu », depuis la page du projet Convertisseur echec → le bouton devient « ✕ Menu » (ouvert) et une navigation déroule « Tableau de bord », « GitHub », « Dépannage », « Console », « Statistiques », « Réglages » et un bouton « Tout suspendre » (`/out/M4-01-menu.png`)
  2. Clic sur « Réglages » → page `/settings` avec le fil d’Ariane « Tableau de bord › Réglages », le titre « Réglages », puis les sections Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, Réglages avancés repliés et un bouton « Enregistrer » (`/out/M4-02-reglages.png`)
  3. Clic sur « Tableau de bord » dans le fil d’Ariane → retour à `/` (`/out/M4-03-retour.png`)
- Textes exacts affichés :
  - « Barrière fermée : aucune mise à jour automatique » · bouton « Autoriser la mise à jour »
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (« Envoyer un test » est désactivé)
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case « Exposer pj-gen sur le réseau local » désactivée) · « Accessible depuis : http://172.30.6.2:4390 »
  - Intégrations : « clé requise pour activer » (deux fois), boutons « Enregistrer la clé » désactivés
- Contrôles sans libellé, et anomalies dans l’arbre d’accessibilité :
  - Deux `generic` vides (e542, e552) précèdent les cases context7 et EXA ; les cases elles-mêmes ont bien un libellé.
  - Un `status` vide se trouve à côté de « Enregistrer ».
  - Section « Réglages avancés » repliée : une soixantaine d’éléments `option` (opus/sonnet/haiku) apparaissent directement sous le groupe, hors de toute combobox.
- Hésitations : aucune. La console ne contenait aucune erreur ni aucun avertissement (2 messages en tout).
