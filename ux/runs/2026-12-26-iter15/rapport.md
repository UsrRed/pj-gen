# Rapport du juge — 2026-12-26-iter15

**Score : 84.5 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 12.6 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 13.0 |
| Cohérence | 12 | 9.0 |
| Mobile et accessibilité | 13 | 10.4 |
| Qualité visuelle | 15 | 10.5 |

## Comparatif avec 2026-12-26-iter14 (hors score)

**1 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] S2 — Bandeau « Spécification rédigée / Voir la spécification » redondant qui cache le dernier message** ; avant S2-03-spec.png → après S2-03-spec.png
   - Constat : Dans iter15, une barre « Spécification rédigée : elle s'affiche en haut de cet onglet » avec le bouton « Voir la spécification » s'ajoute au-dessus de la zone de saisie, alors que la spécification occupe déjà l'écran. Elle réduit la conversation : la bulle « Moi seul, stack libre », visible dans iter14, est maintenant coupée. La phrase « La spécification est prête… », plus longue (3 lignes), est affichée deux fois (statut sous l'en-tête et en-tête de la spécification), d'après le journal.
   - Suggestion : N'afficher le bandeau « Voir la spécification » que si le bloc de la spécification est hors de l'écran (ou replié). Garder une seule fois la phrase « La spécification est prête… ».

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | apres | La première réponse de l'assistant (« Réponds ci-dessous : la spécification sera rédigée dès ta réponse ») et le texte d'aide de la zone de saisie décrivent maintenant le vrai fonctionnement. Il y a une action de moins (4 contre 5). |
| S2 | apres | L'incohérence « clique sur Générer la spécification » alors que la spécification existe déjà a disparu, et un état « Génération en cours… » est visible. En contrepartie, un bandeau redondant cache le dernier message de la conversation (voir régression). |
| S3 | egal | Même progression (étape n/13, %, liste des étapes, tâches), même bandeau de fin avec « Voir le déploiement », aucune action. |
| S4 | egal | Même parcours en 3 actions : cause sur la carte et dans l'alerte, bouton « Relancer l'étape échouée », confirmation et fin visibles. Le compteur « 1 relance » affiché avant toute relance manuelle reste ambigu dans les deux tours. |
| S5 | egal | Même ouverture sur l'onglet Déploiement, mêmes livrables (rapport, spécification, journal) et même écran de décision. Dans iter15, le bandeau sans « Voir le déploiement » ne s'affiche que sur l'onglet Construction, qu'iter14 n'avait pas visité. |
| S6 | egal | Page de réglages identique (captures du haut identiques), même enregistrement confirmé et conservé après rechargement, 4 actions. |
| M1 | egal | Même tableau de bord mobile sans débordement horizontal, mêmes cartes « À traiter » avec l'action attendue. |
| M2 | apres | La spécification est visible sans défiler (iter14 obligeait à remonter la page) et le message de l'assistant n'est plus en contradiction avec les boutons affichés. |
| M3 | egal | Même parcours en 4 actions : alerte, « Détails techniques », relance qui aboutit. L'impasse comptée dans iter14 n'était que le retour au tableau de bord, que les deux tours font. |
| M4 | egal | Même menu (« Menu » puis « Réglages »), même fil d'Ariane pour revenir, 3 actions dans les deux tours. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-01-cadrage.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet + badge, Réglages), un fil de retour, et la navigation montre où l'on est (onglet de nav actif, onglet de projet souligné). La fenêtre de confirmation a aussi un titre. |
| A2 | 0.5 | S2-01-cadrage.png, M2-02-saisie.png, S6-03-apres-modif.png, S4-02-projet-echec.png | Action principale nette presque partout (Nouveau projet, Relancer l'étape échouée, Valider et lancer, Voir le déploiement, Approuver). Exceptions : sur le cadrage en attente, c'est « Générer la spécification » (violet) qui domine, même quand une réponse est saisie, alors que « Envoyer » reste gris. Dans les Réglages, « Enregistrer » est un bouton secondaire sombre. « Tout suspendre » est en bouton plein dans l'en-tête de toutes les pages. |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-projet-echec.png, M4-03-retour-tableau.png | Les statuts sont en langage clair : Cadrage, Spécification prête, Construction, Attente déploiement, Échec. Aucun code interne visible. |
| A4 | 0.5 | S5-03-livrables-rapport.png, S3-04-final.png, S3-02-construction.png, S6-02-reglages-bas.png | Le vocabulaire est généralement expliqué (jetons, taille du projet, réglages commentés). Plusieurs termes restent sans explication : « Audit de conformité — passe 1 », « automatique » à la place d'une durée, l'étiquette « fondations », Context7/Exa. Le compteur « 1 relance » s'affiche avant toute relance de l'utilisateur (journal S4). |
| A5 | 0.5 | S2-03-spec.png, M2-01-cadrage.png, S3-02-construction.png, S1-01-dashboard.png | Les regroupements sont clairs sur desktop. Mais S2-03 empile trois messages redondants sur la spécification prête (bandeau vert, « Spécification rédigée… », « Voir la spécification »), et le journal confirme le doublon. Sur mobile, le texte d'aide de la zone de saisie est coupé et la ligne « Périmètre simulé… » est masquée par la zone de saisie fixe. |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | 4 actions (journal desktop S1). |
| B2 | 1 | S2-01-cadrage.png, S2-03-spec.png, S2-05-confirmation.png, S2-06-apres-lancement.png | 6 actions, à la limite du seuil (journal S2). Mobile : 3 actions jusqu'à la SPEC (M2). |
| B3 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord (journal S4). |
| B4 | 1 | S4-05-final.png, M4-03-retour-tableau.png | Aucune impasse ni aucun retour arrière, dans les deux journaux. |
| C1 | 1 | S2-02-reponse-envoyee.png, S2-04-apres-validation.png, S4-04-apres-relance.png, S6-03-apres-modif.png | Retour immédiat après chaque action : « Génération en cours… » avec indicateur, fenêtre de confirmation (déjà visible sur S2-04), message de relance, « Réglages enregistrés à 21:03 ». |
| C2 | 1 | S2-06-apres-lancement.png, S3-02-construction.png, S3-03-construction.png, M3-03-apres-relance.png | « Étape n/13 — nom », pourcentage, barre de progression, liste des étapes avec leur état, tâches T01–T03 et étape en cours dans l'en-tête, sans ouvrir les logs. |
| C3 | 1 | S4-02-projet-echec.png, S3-04-final.png, S4-01-liste-echec.png | Échec : badge, texte et barre en rouge. Prêt à déployer : badge vert, bandeau vert, barre verte à 100 %. Les deux se distinguent d'un coup d'œil. L'état « déployé » n'a pas été observé. |
| C4 | 1 | S1-01-dashboard.png, S4-01-liste-echec.png, M1-01-haut.png, M4-03-retour-tableau.png | Section « À traiter (n) » triée par urgence, avec l'action attendue sur chaque carte (À relancer, Déploiement à approuver, Ta réponse est attendue, Spécification à valider). |
| C5 | 1 | S3-02-construction.png, S3-03-construction.png, S3-04-final.png, M2-03-apres-envoi.png | La progression, la spécification et l'état final arrivent en direct, sans rechargement (journaux S3, M2). |
| D1 | 1 | S4-03-cause.png, M3-01-echec.png, S4-01-liste-echec.png | « L'étape « Mise en place du projet » a échoué — 3 tests ne passent pas » apparaît en clair. Les détails techniques sont repliés en dessous. |
| D2 | 1 | S4-03-cause.png, M3-02-cause.png | « Relancer l'étape échouée » est dans l'alerte même, avec l'alternative « Demander une amélioration » expliquée. |
| D3 | 1 | S2-05-confirmation.png | Le lancement de la construction (qui fige la spécification) demande confirmation, et le focus est sur « Revenir ». Approuver le déploiement et Tout suspendre n'ont pas été déclenchés : rien ne contredit le critère. |
| D4 | 1 | S1-02-formulaire.png, S2-01-cadrage.png, S6-02-reglages-bas.png | Bouton de création désactivé avec un message explicatif tant que le formulaire est vide (journal S1). « Envoyer » est désactivé si la réponse est vide. « Enregistrer la clé » est désactivé sans clé. |
| E1 | 0.5 | S2-01-cadrage.png, S6-01-reglages-haut.png, M2-01-cadrage.png, M4-02-reglages.png | Libellés globalement stables. Mais deux modèles de retour coexistent : « ‹ Tableau de bord » en lien simple sur les pages projet desktop, fil d'Ariane sur Réglages, puce-bouton sur mobile. L'action d'enregistrement des Réglages n'a pas le style principal des autres actions de validation. Les messages sur la spécification varient (générée / rédigée / prête). |
| E2 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S5-02-decision-deploiement.png, M2-03-apres-envoi.png, M4-03-retour-tableau.png | Échec rouge, Attente déploiement vert, Cadrage et Spécification prête bleus : même couleur dans la liste et dans la vue projet. |
| E3 | 1 | S1-01-dashboard.png, S6-01-reglages-haut.png, S5-03-livrables-rapport.png | Interface entièrement en français. Restent des noms propres (GitHub, Context7, Opus), des noms de fichiers et « ok » dans le rapport, ce qui est acceptable. |
| E4 | 0.5 | S6-01-reglages-haut.png, S1-01-dashboard.png, S3-04-final.png | Cartes, badges, onglets et boutons sont cohérents, sauf dans les Réglages : cases à cocher d'aspect natif (bleu navigateur), colonne plus étroite que le reste de l'app, bouton Enregistrer secondaire. |
| F1 | 0.5 | M2-01-cadrage.png, M1-01-haut.png, M3-01-echec.png | Pas de défilement horizontal (document de 390 px, journal mobile). Mais du contenu est coupé : texte d'aide de la zone de saisie tronqué, ligne « Périmètre simulé… » masquée sous la zone de saisie fixe. |
| F2 | 0.5 | M2-01-cadrage.png, M3-01-echec.png, M1-01-haut.png | Boutons principaux d'environ 44 px. Les onglets de projet sont bas et serrés (« Déploiement » colle au bord droit). Le texte secondaire est petit (≈12–13 px : Taille, Consommation, horodatages). Émulation sans profil tactile. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | M4 réussi : Menu → Réglages → retour par le fil d'Ariane. |
| F4 | 1 | S1-01-dashboard.png, S6-01-reglages-haut.png, M1-02-defile.png | Texte secondaire gris clair sur fond très sombre, lisible. Seuls les éléments désactivés sont plus pâles, ce qui est attendu. |
| F5 | 1 | S6-01-reglages-haut.png, M4-02-reglages.png | Journaux : aucun contrôle sans libellé. Les éléments signalés (régions status vides, un heading sans nom) ne sont pas des contrôles. L'arbre des Réglages mobile n'a pas été déroulé entièrement, mais les mêmes contrôles sont libellés sur desktop. |
| G1 | 1 | S1-01-dashboard.png, S4-02-projet-echec.png, S3-04-final.png | Neutres sombres, un accent violet (action principale, onglet actif, étape en cours) et des couleurs de statut au rôle stable : rouge échec, vert terminé, bleu cadrage, ambre action attendue. Aucun emoji. |
| G2 | 0.5 | S1-01-dashboard.png, M2-01-cadrage.png, M4-02-reglages.png, S3-02-construction.png | Rythme régulier sur desktop (meilleur exemple : S1-01). Mais sur mobile, la ligne « Tableau de bord / Autres actions » et le fil d'Ariane collent au titre. La description de « Tâches » est coupée à mi-largeur avec un guillemet orphelin. La colonne des Réglages a une largeur différente du reste. |
| G3 | 0.5 | S1-01-dashboard.png, S2-03-spec.png, S3-02-construction.png | Hiérarchie lisible et usage pertinent du mono (dossiers, T01). Mais les titres de page et de section sont en graisse normale, à peine distincts du corps de texte. Le paragraphe vert de la spécification est long et resserré en demi-colonne. |
| G4 | 1 | S1-01-dashboard.png, S5-03-livrables-rapport.png, S4-02-projet-echec.png | Niveaux de surface nets et discrets (fond, carte, élément actif), peu de bordures. Les alertes colorées se détachent sans dureté. |
| G5 | 0.5 | S1-01-dashboard.png, S6-01-reglages-haut.png, M3-03-apres-relance.png, M4-01-menu.png | Icônes homogènes, état vide « Aucune construction en cours » soigné (meilleur exemple : S1-01). Détails bruts : cases à cocher natives dans les Réglages, indicateur de chargement qui reste sur « Relance prise en compte » bien après la reprise, page Réglages moins finie que le reste. |

## Problèmes (par impact)

1. **[majeur] Au cadrage, « Générer la spécification » domine au lieu de « Envoyer »** — critères A2 ; preuves S2-01-cadrage.png, M2-02-saisie.png, S1-03-apres-creation.png
   - Constat : Sur un cadrage qui attend une réponse, le seul bouton plein violet est « Générer la spécification ». « Envoyer » reste gris, même quand une réponse est saisie (M2-02). L'utilisateur risque de générer la spécification sans répondre aux questions.
   - Suggestion : Quand des questions sont en attente et qu'une réponse est saisie, mettre « Envoyer » en bouton principal et passer « Générer la spécification » en secondaire. Garder « Générer » en principal seulement quand le chat n'attend plus rien.
2. **[mineur] Trois messages redondants quand la spécification est prête** — critères A5, E1 ; preuves S2-03-spec.png, M2-03-apres-envoi.png
   - Constat : Le même message s'affiche dans le bandeau vert de la spécification, dans le fil du chat et au-dessus de la zone de saisie, avec un bouton « Voir la spécification ». Le texte est long et formulé de trois façons (générée / rédigée / prête).
   - Suggestion : Garder un seul message court près du bouton « Valider et lancer la construction ». Retirer « Voir la spécification » quand la spécification est déjà à l'écran. Harmoniser sur « Spécification prête ».
3. **[mineur] Termes non expliqués et compteur de relances trompeur** — critères A4 ; preuves S5-03-livrables-rapport.png, S3-04-final.png, S4-02-projet-echec.png
   - Constat : « Audit de conformité — passe 1 », « automatique » à la place d'une durée et l'étiquette « fondations » ne sont pas expliqués. Le journal affiche « 1 relance » avant que l'utilisateur ait relancé (il s'agit d'une relance automatique).
   - Suggestion : Ajouter une courte infobulle ou une phrase pour « passe », « automatique » (« étape sans IA, instantanée ») et « fondations ». Écrire « 1 relance automatique » plutôt que « 1 relance ».
4. **[mineur] « Relance prise en compte » reste affiché avec un indicateur de chargement** — critères C1, G5 ; preuves M3-03-apres-relance.png, M4-01-menu.png, S4-04-apres-relance.png
   - Constat : Le message de relance et son indicateur de chargement restent affichés alors que la construction est déjà passée à Implémentation T02, puis à Finition de l'interface. On croit qu'une opération attend encore.
   - Suggestion : Remplacer l'indicateur par une coche, puis faire disparaître le message quelques secondes plus tard ou dès que l'étape relancée est terminée.
5. **[mineur] Espacements tassés sur mobile et largeurs de colonne irrégulières** — critères G2 ; preuves M2-01-cadrage.png, M4-02-reglages.png, S3-02-construction.png, S6-01-reglages-haut.png
   - Constat : Sur mobile, les boutons « Tableau de bord » et « Autres actions » et le fil d'Ariane des Réglages collent au titre. Sur desktop, la description de « Tâches » est coupée à mi-largeur avec un « » » orphelin, et la page Réglages utilise une colonne plus étroite que les autres pages.
   - Suggestion : Laisser un espace régulier entre la barre d'actions et le titre. Afficher le texte d'aide de « Tâches » en pleine largeur. Aligner la largeur de la page Réglages sur celle des autres pages, ou justifier l'écart par une mise en page à deux colonnes.
6. **[mineur] Titres trop légers par rapport au texte courant** — critères G3 ; preuves S1-01-dashboard.png, S3-02-construction.png, S6-01-reglages-haut.png
   - Constat : « Tableau de bord », « À traiter (3) », « Tâches », « Journal » et les sections des Réglages sont en graisse normale, avec une taille proche du corps de texte. La hiérarchie repose surtout sur la taille.
   - Suggestion : Passer les titres de page et de section en graisse moyenne ou demi-grasse. Fixer 3 niveaux (page, section, corps) et les appliquer partout.
7. **[mineur] Contenu coupé ou masqué dans le cadrage mobile** — critères F1, A5 ; preuves M2-01-cadrage.png
   - Constat : Le texte d'aide « Ta réponse : la spécification sera rédigée dès l'envoi » est tronqué dans la zone de saisie. La ligne « Périmètre simulé… » passe sous la zone de saisie fixe.
   - Suggestion : Raccourcir le texte d'aide sur mobile (« Ta réponse… ») et ajouter sous le fil une marge égale à la hauteur de la zone de saisie fixe.
8. **[mineur] Onglets de projet serrés et texte secondaire petit sur mobile** — critères F2 ; preuves M3-01-echec.png, M2-01-cadrage.png
   - Constat : Les cinq onglets tiennent de justesse sur 390 px, avec des zones de clic basses et rapprochées. Les métadonnées (Taille, Consommation, horodatages) sont en très petit corps.
   - Suggestion : Rendre la barre d'onglets défilable horizontalement avec des cibles d'au moins 44 px de haut, et remonter le texte secondaire à environ 14 px sur mobile.
9. **[mineur] Page Réglages au style à part** — critères E4, E1, G5 ; preuves S6-01-reglages-haut.png, S6-03-apres-modif.png
   - Constat : Les cases à cocher ont un aspect natif de navigateur, contrairement aux autres composants. « Enregistrer » est un bouton secondaire sombre, alors que les autres validations sont des boutons principaux violets.
   - Suggestion : Remplacer les cases à cocher par les interrupteurs ou cases du système visuel de l'app. Passer « Enregistrer » en bouton principal dès qu'il y a des modifications non enregistrées.
10. **[mineur] Deux modèles de navigation de retour** — critères E1 ; preuves S2-01-cadrage.png, S6-01-reglages-haut.png, M2-01-cadrage.png, M4-02-reglages.png
   - Constat : Les pages projet utilisent « ‹ Tableau de bord » (lien simple sur desktop, puce-bouton sur mobile). Les Réglages utilisent un fil d'Ariane « Tableau de bord › Réglages », dont le premier élément apparaît en puce sur mobile.
   - Suggestion : Choisir un seul modèle (fil d'Ariane ou lien de retour) et le même style sur toutes les pages et tous les profils.
