# Rapport du juge — 2026-12-26-iter8

**Score : 78.8 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 12.6 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 11.38 |
| Cohérence | 12 | 9.0 |
| Mobile et accessibilité | 13 | 7.8 |
| Qualité visuelle | 15 | 9.0 |

## Comparatif avec 2026-12-26-iter7 (hors score)

**2 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] M1 — Quota et constructions actives relégués tout en bas du tableau de bord mobile** ; avant M1-01-haut.png → après M1-01-tableau.png, M1-02-defile.png
   - Constat : Avant, le quota et « Constructions actives (0/2) » apparaissaient dès le premier écran. Après, ils sont sous les trois cartes projets, ce qui oblige à défiler jusqu'en bas pour savoir si une construction tourne ou s'il reste du quota. Le gain de place pour les projets est réel, mais on perd une information visible d'un coup d'œil.
   - Suggestion : Garder l'ordre « projets d'abord », mais ajouter sous le titre une ligne de résumé très courte (ex. « 1 construction en cours · quota 303k ») qui renvoie vers le bloc du bas, ou afficher ce bloc en haut seulement quand une construction est active.
2. **[RÉGRESSION mineur] M2 — Fil de discussion du cadrage coupé dans une petite zone qui défile à part sur mobile** ; avant M2-01-cadrage.png → après M2-01-cadrage.png
   - Constat : Avant, le message de l'IA (les questions du cadrage) s'affichait en entier, mais la zone de texte était sous le bas de l'écran. Après, la zone de texte est visible, mais le fil est enfermé dans une zone d'environ 150 px de haut. La 2e question y est coupée (« As-tu une préférence de … ») et il faut défiler à l'intérieur de ce bloc pour la lire. Les boutons de suggestion reprennent les questions, ce qui limite la gêne.
   - Suggestion : Sur mobile, laisser le fil défiler avec la page et garder seulement la zone de saisie collée en bas, ou donner au fil une hauteur minimale qui montre le dernier message en entier.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même parcours en 4 actions, sans impasse. Le tableau de bord remplace les deux « Emplacement de construction libre » par « Aucune construction en cours. », plus sobre, et la question du cadrage précise « technologies (langage, outils) ». |
| S2 | apres | Même nombre d'actions (6). Le titre « Spécification — … » est plus clair que « SPEC — … », et le bouton « Suspendre » correspond au texte du dialogue (« Tu pourras la suspendre »), alors qu'avant il s'appelait « Pause ». |
| S3 | apres | Écrans identiques, mais « Contrôle de la demande » et « Vérification finale » affichent « auto » au lieu d'une durée vide, ce qui supprime une incohérence relevée avant. Seule une capture a été prise pendant la construction : c'est un problème de rythme du testeur, pas du produit. |
| S4 | apres | Même chemin en 3 actions. La relance affiche maintenant le message « Relance prise en compte : l'étape … repart. », alors qu'avant seule la progression changeait. |
| S5 | egal | Mêmes contenus (Déploiement à l'ouverture, Artefacts, audit, journal de progression). Toujours aucun « rapport de fin » nommé comme tel, et toujours pas de bandeau avec un bouton d'action sur l'onglet Déploiement. |
| S6 | egal | Mêmes réglages, mêmes explications, et l'enregistrement est confirmé avec l'heure dans la barre du bas, dans les deux tours. L'écart d'actions (4 contre 5) vient seulement du défilement du testeur. |
| M1 | apres | Les trois cartes projets, avec leur action attendue, sont visibles sans défiler. Une partie du gain vient de l'écran plus haut (844 contre 664 px), mais les projets passent aussi devant le quota. |
| M2 | apres | Les onglets tiennent sur une ligne et la zone de saisie est visible à l'arrivée. La SPEC s'affiche sous l'en-tête sans défilement automatique. Seule ombre : le fil de discussion est coupé dans une zone qui défile à part. |
| M3 | apres | Le message de confirmation de la relance s'affiche aussi sur mobile, les onglets tiennent sur une ligne et le bouton s'appelle « Suspendre » comme sur desktop. |
| M4 | egal | Même chemin en 3 actions (Menu, Réglages, fil d'Ariane) et le menu se referme tout seul dans les deux tours. Les réglages signalent en plus qu'une construction est en cours avant un redémarrage. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S2-03-spec.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre explicite (Tableau de bord, nom du projet + badge + onglet actif, « Nouveau projet », « Réglages » avec fil d'Ariane), sur desktop comme sur mobile. |
| A2 | 0.5 | S2-03-spec.png, S4-02-vue-projet.png, M2-02-saisie.png, S6-02-reglages-bas.png | Il y a une seule action dominante presque partout (Valider et lancer, Relancer l'étape échouée, Voir le déploiement ; le bouton principal passe même sur « Envoyer » quand du texte est saisi). Exception notable : sur la page Réglages, « Autoriser la mise à jour » a le même style violet plein que « Enregistrer ». |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-vue-projet.png, M4-03-retour.png | Statuts en langage clair : Échec, Cadrage, Spécification prête, Construction, Attente déploiement. Aucun code interne visible. |
| A4 | 0.5 | S6-02-reglages-bas.png, M3-02-cause.png, S1-04-cadrage.png | Le vocabulaire des parcours est compréhensible (« 2e essai » est expliqué par une info-bulle). Les réglages restent jargonneux : « barrière armée », « nouveau commit », « compatible ntfy.sh », « context7 », « EXA », modèle « opus ». « scaffold: » apparaît dans les détails techniques et « Réserver du quota » n'est pas expliqué. |
| A5 | 0.5 | M2-01-cadrage.png, M2-02-saisie.png, S2-03-spec.png, S4-02-vue-projet.png | Hiérarchie lisible et regroupements clairs sur desktop. Sur mobile, la zone de conversation du cadrage ne montre que 2 à 3 lignes et les questions sont tronquées (M2-01, M2-02). Sur desktop, la première bulle est coupée sous le bloc Spécification (S2-03). |
| B1 | 1 | S1-02-formulaire.png, S1-03-apres-creation.png | S1 réussi en 4 actions (journal desktop). |
| B2 | 1 | S2-02-reponse.png, S2-04-confirmation.png, S2-05-apres-validation.png | S2 réussi en 6 actions, la confirmation comprise (journal desktop), soit exactement la limite. |
| B3 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, S4-04-apres-relance.png | S4 réussi en 3 actions depuis le tableau de bord. |
| B4 | 1 | S5-02-artefacts.png, M4-03-retour.png | Aucun retour arrière ni impasse dans les 10 scénarios (les deux journaux). Seule hésitation, en S5 : aucun document ne s'appelle « rapport de fin ». |
| C1 | 1 | S2-02-reponse.png, S4-04-apres-relance.png, S6-03-apres-enregistrement.png, M3-03-relance.png | Retour immédiat sur chaque action : « Chargement… », « Génération en cours… » (bouton grisé), bandeau « Relance prise en compte », « Modifications non enregistrées » puis « Réglages enregistrés à 10:38 ✓ ». |
| C2 | 1 | S2-05-apres-validation.png, S3-01-pendant.png, S4-04-apres-relance.png, M3-03-relance.png | « Étape n/13 — nom », barre et pourcentage, étape courante surlignée, étapes faites et restantes, tâches n/3 : tout est visible sans ouvrir les logs, mobile compris. |
| C3 | 1 | S4-02-vue-projet.png, S3-03-final.png, S1-01-dashboard.png | Échec : badge rouge, barre rouge, encadré rouge, ✗. Prêt à déployer : badge vert, barre verte à 100 %, bandeau vert « Construction terminée ». Les deux se distinguent d'un coup d'œil. |
| C4 | 1 | S1-01-dashboard.png, S4-01-liste-echec.png, M1-01-tableau.png, M4-03-retour.png | Chaque carte affiche l'action attendue : « → Ta réponse est attendue », « → À relancer », « → Déploiement à approuver », « → Spécification à valider ». |
| C5 | 1 | S3-01-pendant.png, S3-03-final.png, S4-05-final.png, M4-03-retour.png | Badges, progression et tableau de bord se mettent à jour sans rechargement (journaux S2, S3, S4, M3). |
| D1 | 1 | S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | Phrase claire en tête (« L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas »), conseil de suite, détails techniques repliés. |
| D2 | 0.5 | S4-02-vue-projet.png, S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | Le bouton « Relancer l'étape échouée » est juste au-dessus de l'alerte sur mobile, mais en haut à droite de l'en-tête sur desktop, pas dans l'encadré d'erreur. Sur la carte du tableau de bord, « → À relancer » n'est qu'une indication, pas une action. |
| D3 | 1 | S2-04-confirmation.png | « Lancer la construction ? » demande confirmation, avec le focus par défaut sur Revenir. Seul cas observé : « Approuver le déploiement », « Tout suspendre » et « Autoriser la mise à jour » n'ont pas été cliqués. |
| D4 | 1 | S1-02-formulaire.png, S1-04-cadrage.png, M2-02-saisie.png, S6-02-reglages-bas.png | Boutons grisés avec explication : « Indique un titre… », Envoyer désactivé si vide, « Saisis une adresse de notification… », « clé requise pour activer ». Sur mobile, un avertissement « Ta réponse n'est pas encore envoyée » apparaît. |
| E1 | 1 | S3-03-final.png, S5-02-artefacts.png, S4-02-vue-projet.png, M3-01-echec.png | Libellés stables d'un écran à l'autre : « Voir le déploiement → », « Demander une amélioration », « Autres actions ▾ », « Relancer l'étape échouée ». |
| E2 | 1 | S1-01-dashboard.png, S4-02-vue-projet.png, S5-01-vue-projet.png, M4-03-retour.png | Échec rouge, Attente déploiement vert, Cadrage bleu, Spécification prête cyan : mêmes couleurs dans la liste et dans la vue projet, desktop et mobile. |
| E3 | 0.5 | S6-02-reglages-bas.png, M3-02-cause.png, S5-02-artefacts.png | Interface en français, avec des anglicismes visibles : « commit », « scaffold: », statut « ok » dans l'audit, « opus », et les tailles de fichier mêlent « octets » et « Ko ». |
| E4 | 0.5 | S5-02-artefacts.png, S1-01-dashboard.png, S5-01-vue-projet.png, S2-03-spec.png | Cartes, onglets et badges homogènes. La hauteur des boutons varie : boutons principaux de 44 px (Nouveau projet, Valider et lancer) puis de 32 px (Approuver le déploiement, Voir le déploiement) ; Copier et Ouvrir le dossier font environ 24 px. |
| F1 | 0.5 | M2-01-cadrage.png, M2-02-saisie.png, M1-02-defile.png | Pas de défilement horizontal (journal M1). En revanche, la zone de conversation du cadrage sur mobile est réduite à environ 80 px et coupe les questions de l'assistant. |
| F2 | 0.5 | M3-01-echec.png, M4-01-menu.png, M4-02-reglages.png | Boutons principaux mobiles à environ 44 px. Les entrées du menu sont espacées d'environ 36 px, les cases à cocher font environ 20 px et les descriptions des réglages sont en texte d'environ 12 px. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour.png | M4 réussi : menu ☰, Réglages, retour par le fil d'Ariane. |
| F4 | 0.5 | S3-01-pendant.png, S4-02-vue-projet.png, S5-02-artefacts.png | Texte principal et secondaire lisibles dans l'ensemble. Les éléments très petits ont un contraste limite : étiquette bleue « fondations » sur fond bleu nuit, « ⤺ T01 » gris d'environ 10 px, tailles de fichier grises. |
| F5 | 0.5 | S3-01-pendant.png, S4-02-vue-projet.png, S6-02-reglages-bas.png | Les contrôles ont un nom (journaux). Mais l'état des étapes et des tâches (✓ ● ○ ✗) est masqué aux technologies d'assistance (aria-hidden) ; on ne le devine qu'au bouton grisé. Les blocs context7 et EXA contiennent des éléments génériques vides, et les noms accessibles des champs numériques sont très longs. |
| G1 | 1 | S1-01-dashboard.png, S4-02-vue-projet.png, S6-02-reglages-bas.png | Palette restreinte : neutres quasi noirs, un accent violet pour les actions principales et l'état en cours, puis rouge pour l'échec, vert pour le fait, jaune pour l'attention, bleu ou cyan pour le cadrage. Chaque couleur garde son rôle. Écran le plus chargé : la carte en échec du tableau de bord (rouge, jaune et vert voisins). |
| G2 | 0.5 | S1-01-dashboard.png, S5-01-vue-projet.png, M3-03-relance.png, M2-02-saisie.png | Rythme régulier dans l'ensemble (meilleur exemple : S3-03). Trois zones posent problème : sur les cartes, « Consommation » est aligné à droite alors que le reste est à gauche, ce qui laisse un grand vide sur la carte Carnet ; en S5-01, le bloc de déploiement est centré et plus étroit que les blocs pleine largeur au-dessus ; sur mobile, la liste des étapes passe à la ligne de façon irrégulière et la conversation est tassée (pire exemple : M2-02). |
| G3 | 0.5 | S3-01-pendant.png, S1-01-dashboard.png, S6-02-reglages-bas.png | La hiérarchie titre de projet > onglets > corps est claire, mais les titres de section de même niveau changent de style : « Tâches » en gras dans une carte, « Journal » en gras hors carte, « Étape 6/13… » en graisse normale, « Tous les projets » petit et gras. Descriptions des réglages en 12 px. La police mono est bien employée pour les T01 et les chemins. |
| G4 | 0.5 | S2-03-spec.png, M2-01-cadrage.png, S5-01-vue-projet.png, S4-02-vue-projet.png | Les surfaces se distinguent, mais il y a beaucoup de bordures : carte dans carte (spécification), bulles, pastilles et zone de saisie toutes cadrées dans un cadre (M2), bloc « Petite modification rapide » encadré sur chaque onglet, une carte bordée par section de réglages. L'alerte d'échec (S4-02) est le meilleur exemple de séparation. |
| G5 | 0.5 | S3-03-final.png, S2-05-apres-validation.png, S4-02-vue-projet.png, S1-01-dashboard.png | Ensemble soigné (état vide du journal traité, spinner sur la relance). Les icônes sont des caractères Unicode (✓ ● ○ ✗ ↻ ⤺ ▸ → ☰), plus l'emoji ⏳ cité dans le journal. L'état vide « Aucune construction en cours. » est brut et la moitié basse du tableau de bord reste vide. |

## Problèmes (par impact)

1. **[majeur] Conversation du cadrage écrasée sur mobile** — critères A5, F1, G2 ; preuves M2-01-cadrage.png, M2-02-saisie.png
   - Constat : Sur 390×844, la taille proposée, deux pastilles de questions rapides, la zone de saisie et deux boutons occupent le bas de la carte. La conversation ne garde qu'environ 80 px : les questions de l'assistant sont coupées (« 2. As-tu une préférence de… ») et disparaissent presque quand le clavier ou la zone de saisie s'agrandit.
   - Suggestion : Sur mobile, laisser la conversation suivre le défilement de la page au lieu d'un cadre interne. Replier « Taille proposée » en une ligne et passer les questions rapides en une rangée défilante horizontale. Garder seulement la zone de saisie et les boutons collés en bas.
2. **[majeur] Deux actions principales concurrentes sur la page Réglages** — critères A2, E4 ; preuves S6-02-reglages-bas.png
   - Constat : « Autoriser la mise à jour » (qui redémarre pj-gen et peut couper une construction) a le même style violet plein que « Enregistrer », l'action principale de la page.
   - Suggestion : Réserver le violet plein à « Enregistrer ». Passer « Autoriser la mise à jour » en bouton secondaire ou en bouton d'avertissement, avec une confirmation qui rappelle les constructions en cours.
3. **[mineur] Jargon et anglicismes dans les réglages et les détails** — critères A4, E3 ; preuves S6-02-reglages-bas.png, M3-02-cause.png, S5-02-artefacts.png
   - Constat : On lit « barrière armée », « nouveau commit », « compatible ntfy.sh », « context7 », « EXA », « opus » en minuscules, « scaffold: » dans les détails, « ok » dans l'audit, et des tailles mêlant octets et Ko.
   - Suggestion : Reformuler (« mise à jour autorisée pendant 30 min », « nouvelle version »), ajouter une courte explication aux noms de services, écrire « Opus / Sonnet / Haiku », traduire « ok » par « Conforme » et uniformiser les unités.
4. **[mineur] Bulle de conversation coupée sous la spécification** — critères A5, G2 ; preuves S2-03-spec.png
   - Constat : Quand la spécification s'affiche, la première bulle utilisateur dépasse du haut de la carte de conversation et son bord supérieur est coupé.
   - Suggestion : Ajouter une marge intérieure en haut du fil de conversation, ou faire défiler le fil jusqu'au dernier message quand la spécification apparaît.
5. **[mineur] Pas de « rapport de fin » identifiable** — critères A5 ; preuves S5-02-artefacts.png, S5-03-rapport.png
   - Constat : Les documents clés sont « Audit de conformité », « Spécification » et « Journal de progression ». Aucun ne résume ce qui a été livré, et le testeur a dû deviner lequel faisait office de rapport.
   - Suggestion : Ajouter en tête des Artefacts (ou dans l'onglet Déploiement) une carte « Ce qui a été construit » : fonctionnalités livrées, tâches, résultat de l'audit et prochaine action.
6. **[mineur] Cadres et bordures trop nombreux** — critères G4 ; preuves S2-03-spec.png, M2-01-cadrage.png, S5-01-vue-projet.png
   - Constat : Les cartes s'emboîtent : la spécification est dans une carte, les bulles, pastilles et zone de saisie sont cadrées à l'intérieur d'un cadre, et « Petite modification rapide » est encadré sur chaque onglet, même celui du déploiement.
   - Suggestion : Remplacer les bordures internes par des différences de fond. N'afficher « Petite modification rapide » que dans l'onglet Construction, ou le ranger dans « Autres actions ».
7. **[mineur] Niveaux typographiques et alignements irréguliers** — critères G2, G3 ; preuves S3-01-pendant.png, S1-01-dashboard.png, M3-03-relance.png
   - Constat : Les titres de section de même niveau changent de style (« Tâches », « Journal », « Étape 6/13… », « Tous les projets »). Sur les cartes, « Consommation » est aligné à droite et le reste à gauche. Sur mobile, les étapes passent à la ligne de façon irrégulière.
   - Suggestion : Fixer 3 ou 4 niveaux (titre de page, titre de section, corps, légende) et les appliquer partout. Aligner les métadonnées des cartes sur une même colonne. Sur mobile, afficher les étapes en liste verticale.
8. **[mineur] Icônes faites de caractères Unicode** — critères G5 ; preuves S3-03-final.png, S4-02-vue-projet.png, M4-01-menu.png
   - Constat : Les états et actions utilisent ✓ ● ○ ✗ ↻ ⤺ ▸ → ☰ (et l'emoji ⏳ pendant la génération), dont le rendu et l'épaisseur varient.
   - Suggestion : Adopter un jeu d'icônes unique (trait homogène) pour les états, les flèches, le menu et la relance. Supprimer l'emoji.
9. **[mineur] Action de reprise éloignée du message d'erreur sur desktop** — critères D2 ; preuves S4-02-vue-projet.png, S4-03-cause.png, S4-01-liste-echec.png
   - Constat : L'encadré d'échec dit « Tu peux relancer l'étape échouée » sans bouton. Le bouton est en haut à droite de l'en-tête, et sur la carte du tableau de bord « → À relancer » est un simple texte.
   - Suggestion : Placer « Relancer l'étape échouée » (et « Demander une amélioration ») dans l'encadré d'erreur. Sur la carte du tableau de bord, proposer un bouton « Relancer » direct.
10. **[mineur] Cibles tactiles et textes petits sur mobile** — critères F2 ; preuves M4-01-menu.png, M4-02-reglages.png
   - Constat : Les entrées du menu sont espacées d'environ 36 px, les cases à cocher font environ 20 px et les descriptions des réglages sont en texte d'environ 12 px.
   - Suggestion : Porter la hauteur des entrées de menu à 44 px minimum, rendre toute la ligne d'un réglage cliquable et passer les descriptions à 14 px sur mobile.
11. **[mineur] État des étapes invisible aux technologies d'assistance** — critères F5 ; preuves S3-01-pendant.png, S4-02-vue-projet.png, S6-02-reglages-bas.png
   - Constat : Les icônes ✓ ● ○ ✗ sont en aria-hidden et l'état d'une étape ne se lit qu'au bouton grisé. Les blocs context7 et EXA contiennent des éléments génériques vides.
   - Suggestion : Inclure l'état dans le nom accessible (« Maquette — terminée, 1 s »), donner un libellé aux dépendances (« attend T01 ») et retirer les éléments vides.
12. **[mineur] Contraste limite des petites étiquettes** — critères F4 ; preuves S3-01-pendant.png, S4-02-vue-projet.png, S5-02-artefacts.png
   - Constat : L'étiquette « fondations » (bleu sur bleu nuit), les dépendances « ⤺ T01 » et les tailles de fichier sont en très petit texte peu contrasté.
   - Suggestion : Agrandir ces étiquettes à 12 px minimum et éclaircir leur texte pour viser un rapport de contraste de 4,5:1.
13. **[mineur] Tailles de boutons hétérogènes** — critères E4 ; preuves S5-02-artefacts.png, S5-01-vue-projet.png, S2-03-spec.png
   - Constat : Les boutons principaux font 44 px (Nouveau projet, Valider et lancer) ou 32 px (Approuver le déploiement, Voir le déploiement), et les boutons secondaires d'Artefacts environ 24 px.
   - Suggestion : Définir deux tailles de bouton (standard et compacte) et réserver la compacte aux barres d'outils.
