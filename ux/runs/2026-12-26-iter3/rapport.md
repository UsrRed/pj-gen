# Rapport du juge — 2026-12-26-iter3

**Score : 80.4 / 100** (seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 20 | 12.0 |
| Nombre d'actions | 15 | 15.0 |
| Feedback d'état | 20 | 20.0 |
| Gestion d'erreurs | 15 | 13.12 |
| Cohérence | 15 | 11.25 |
| Mobile et accessibilité | 15 | 9.0 |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 0.5 | S1-01-dashboard.png, S6-01-reglages-haut.png, S2-03-spec.png, S1-03-apres-creation.png, M2-01-cadrage.png | Tableau de bord, Réglages (avec fil d'Ariane) et vue projet en haut de page ont un titre clair. Exception notable : après la création (S1-03), après une réponse (S2-02), sur la SPEC (S2-03) et en M2, la page défile seule. Le nom du projet et le badge d'état disparaissent, il ne reste que des onglets à moitié coupés sous l'en-tête. |
| A2 | 0.5 | S1-01-dashboard.png, S4-02-vue-projet.png, S5-02-rapport.png, S2-03-spec.png, M2-05-spec.png | Une action principale violette par écran en général (« + Nouveau projet », « Relancer l'étape échouée », « Approuver le déploiement → », « Générer la spécification »). Mais une fois la SPEC générée (S2-03, M2-05), le bouton principal « Valider et lancer la construction » est hors de l'écran : aucune action dominante n'est visible. |
| A3 | 1 | S1-01-dashboard.png, S2-04-confirmation.png, S2-05-apres-validation.png, S4-02-vue-projet.png | Statuts en clair partout : « Échec », « Cadrage », « Spécification prête », « Construction », « Attente déploiement ». Le code interne « scaffold: » n'apparaît que dans les « Détails techniques » repliés. |
| A4 | 0.5 | S1-01-dashboard.png, S2-05-apres-validation.png, S1-04-cadrage.png, S3-02-implementation.png | Les réglages ont un texte d'aide. En revanche « Consommation : 37,2k » et « 303,6k consommés » n'ont pas d'unité, et « Gabarit : Produit minimal », « Micro-modification en direct », « stack », « fondations », « échanges » et « Périmètre simulé » ne sont expliqués nulle part sur l'écran. |
| A5 | 0.5 | S1-03-apres-creation.png, S2-03-spec.png, S2-05-apres-validation.png, S5-02-rapport.png | Bons regroupements en cartes (tâches, journal, documents clés). Mais onglets coupés sous l'en-tête fixe (S1-03, S2-02, S2-03), première bulle du fil réduite à un trait violet (S2-03) et en-tête de projet très chargé (slug, modèle, consommation, taille, étude d'inspiration, badge, 2–3 boutons). |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | 4 actions (journal desktop S1). |
| B2 | 1 | S2-01-cadrage-attente.png, S2-03-spec.png, S2-04-confirmation.png, S2-05-apres-validation.png | 6 actions, confirmation comprise (journal desktop S2) : la limite est atteinte tout juste. |
| B3 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord (journal desktop S4). |
| B4 | 1 | S6-03-apres-rechargement.png, M4-03-retour-tableau.png, M3-03-relance.png | 0 retour arrière ou impasse dans les 10 scénarios. Le clic raté en M3 vient de l'outil, pas de l'interface. |
| C1 | 1 | S2-02-reponse.png, S4-04-apres-relance.png, S6-02-reglages-bas.png, M2-04-apres-generer.png | « Chargement… », message « Génération en cours » avec bouton désactivé, changement de statut immédiat à la relance, « Réglages enregistrés à 01:58 ✓ ». |
| C2 | 1 | S2-05-apres-validation.png, S3-02-implementation.png, S4-04-apres-relance.png, M3-03-relance.png | « Étape N/13 — nom », pourcentage, barre et puces ✓/●/○ visibles sans ouvrir les logs, y compris sur mobile. Défauts mineurs : journal vide (« … ») au début d'une étape, et « Consommation : — » accompagné d'une infobulle trompeuse. |
| C3 | 1 | S3-04-final.png, S4-02-vue-projet.png, S4-01-liste-echec.png | Échec en rouge (badge, barre, ✗), terminé en vert (badge « Attente déploiement », bandeau « ✓ Construction terminée », barre à 100 %). Distinct d'un coup d'œil, couleur et libellé. |
| C4 | 1 | S1-01-dashboard.png, S4-01-liste-echec.png, M1-02-defile.png | Chaque carte indique l'action attendue : « → Votre réponse est attendue », « → À relancer », « → Déploiement à approuver ». Sur mobile, le projet qui attend une réponse est trié en dernier, sous le bas de l'écran (voir problèmes). |
| C5 | 1 | S3-02-implementation.png, S3-04-final.png, S4-04-apres-relance.png | Progression et fin de construction arrivent sans rechargement (journal S3 : observation seule). L'indicateur « connecté » est visible. |
| D1 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas » apparaît sur la carte et dans l'alerte, les détails techniques sont repliés. |
| D2 | 1 | S4-02-vue-projet.png, M3-01-echec.png | « ↻ Relancer l'étape échouée » est le bouton principal, juste au-dessus de l'alerte. L'alerte propose aussi « Demander une amélioration ». |
| D3 | 0.5 | S2-04-confirmation.png, S4-02-vue-projet.png | non_observe en partie : le lancement de la construction demande confirmation (« Revenir » a le focus). « Abandonner le projet » et « Approuver le déploiement » n'ont pas été cliqués : impossible de dire s'ils demandent confirmation. |
| D4 | 1 | S1-02-formulaire.png, S1-04-cadrage.png, M2-01-cadrage.png | Bouton de création désactivé avec un texte d'aide tant que le formulaire est vide, « Envoyer » désactivé sur un champ vide, « Envoyer un test » désactivé avec explication. Les saisies invalides en réglages n'ont pas été testées. |
| E1 | 0.5 | S1-02-formulaire.png, S2-04-confirmation.png, S2-05-apres-validation.png, S3-04-final.png, S5-01-vue-projet.png | Pour la même action d'annulation, le formulaire dit « Annuler » et la confirmation dit « Revenir ». « ⏸ Pause » (projet) côtoie « Tout suspendre » et « tu pourras la suspendre ». « Approuver le déploiement → » (bandeau) devient « Approuver le déploiement » sans flèche (onglet). |
| E2 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, S5-01-vue-projet.png, S2-01-cadrage-attente.png | Échec rouge, Attente déploiement vert, Cadrage bleu : mêmes couleurs dans la liste et dans la vue projet. |
| E3 | 0.5 | S2-05-apres-validation.png, S2-03-spec.png, S1-04-cadrage.png, S5-02-rapport.png | Interface en français, mais avec l'onglet « Pipeline », « SPEC — Projet simulé », « Préférence de stack ? », « scaffold: » et les modèles « opus/sonnet/haiku ». « Rapport de fin » ouvre FEATURE_AUDIT.md. |
| E4 | 1 | S1-01-dashboard.png, S3-04-final.png, S6-01-reglages-haut.png, M3-01-echec.png | Système visuel homogène : boutons principaux violets pleins, boutons secondaires bordés, cartes arrondies, onglets et badges identiques sur desktop et mobile. Seul écart : un séparateur vertical orphelin à côté d'« Abandonner le projet » sur mobile. |
| F1 | 0.5 | M1-01-haut.png, M2-01-cadrage.png, M2-05-spec.png | Pas de défilement horizontal (journal M1). Mais le défilement automatique fait passer le contenu sous l'en-tête fixe : titre « Spécification générée » coupé (M2-05), nom du projet invisible (M2-01). |
| F2 | 0.5 | M2-01-cadrage.png, M3-02-cause.png, M4-02-reglages.png | Les boutons principaux font environ 40 px. En dessous de 44 px : suggestions de réponse (environ 34 px), lien « Détails techniques » (environ 16 px) et cases à cocher des réglages. Textes secondaires d'environ 12 px (quota, aides, slug). |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | M4 réussi en 3 actions. Trois chemins de retour : logo, menu, fil d'Ariane. |
| F4 | 0.5 | S1-03-apres-creation.png, S1-01-dashboard.png, S6-01-reglages-haut.png | Texte principal bien contrasté. Texte secondaire gris foncé sur fond quasi noir : description « Accès & secrets » et « Aucun accès requis… », slugs, « Emplacement de construction libre », aides des réglages. |
| F5 | 0.5 | S3-04-final.png, M3-01-echec.png, M2-02-saisie.png, M4-02-reglages.png | Les contrôles ont presque tous un nom. Exceptions : icônes ✓/●/○/✗ en aria-hidden, donc l'état de chaque étape manque dans le nom de son bouton. La zone de texte du cadrage n'est nommée que par son texte indicatif. Deux éléments génériques vides près de context7/EXA, et des options opus/sonnet/haiku sans liste déroulante nommée dans « Réglages avancés ». |

## Problèmes (par impact)

1. **[majeur] Le défilement automatique cache le titre, l'état et le bouton « Valider et lancer la construction »** — critères A1, A2, A5, F1 ; preuves S2-03-spec.png, S2-02-reponse.png, S1-03-apres-creation.png, M2-01-cadrage.png, M2-05-spec.png
   - Constat : À l'ouverture d'un projet en cadrage et après la génération de la SPEC, la page défile seule. Nom du projet, badge d'état et action principale sortent de l'écran, et les onglets restent coupés sous l'en-tête fixe. Le message du fil dit « clique Valider et lancer la construction », mais ce bouton n'est pas visible.
   - Suggestion : Ne pas faire défiler la page à l'ouverture, ou garder l'en-tête du projet (nom, badge, action principale) visible en haut. Placer aussi un bouton « Valider et lancer la construction » directement sous le bloc SPEC.
2. **[majeur] Jargon et unités non expliqués** — critères A4, E3 ; preuves S1-01-dashboard.png, S2-05-apres-validation.png, S1-04-cadrage.png, S3-02-implementation.png
   - Constat : « Consommation : 37,2k » et « 303,6k consommés » sans unité. « Gabarit : Produit minimal », « Périmètre simulé », « Micro-modification en direct », « fondations », « échanges », « stack », onglet « Pipeline » et « SPEC » sont affichés sans explication.
   - Suggestion : Ajouter l'unité (« 37 200 jetons »), une courte phrase d'aide visible pour Gabarit et Micro-modification, et remplacer « Pipeline » par « Construction », « SPEC » par « Spécification », « stack » par « technologies ».
3. **[majeur] Contraste faible du texte secondaire** — critères F4 ; preuves S1-03-apres-creation.png, S1-01-dashboard.png, S6-01-reglages-haut.png
   - Constat : Descriptions « Accès & secrets », slugs, « Emplacement de construction libre », aides des réglages et horodatages : gris foncé sur fond presque noir, difficile à lire.
   - Suggestion : Éclaircir le gris secondaire pour atteindre un contraste d'au moins 4,5:1, surtout pour les textes d'aide qui portent du sens.
4. **[majeur] Cibles tactiles et textes trop petits sur mobile** — critères F2 ; preuves M2-01-cadrage.png, M3-02-cause.png, M4-02-reglages.png
   - Constat : Suggestions de réponse d'environ 34 px de haut, lien « Détails techniques » d'environ 16 px, cases à cocher d'environ 20 px, textes secondaires d'environ 12 px.
   - Suggestion : Donner au moins 44 px de zone tactile aux suggestions, aux liens dépliables et aux cases (zone cliquable sur toute la ligne du réglage), et passer les textes secondaires à 14 px au moins sur mobile.
5. **[majeur] État des étapes et nom de la zone de saisie absents pour les lecteurs d'écran** — critères F5 ; preuves S3-04-final.png, M3-01-echec.png, M2-02-saisie.png, M4-02-reglages.png
   - Constat : Le nom accessible des boutons d'étape est « Mise en place du projet 1s » sans « terminée », « en cours » ou « échouée ». La zone de texte du cadrage n'a que son texte indicatif comme nom. Des éléments vides et des options sans liste déroulante nommée apparaissent dans les réglages.
   - Suggestion : Inclure l'état dans le libellé de chaque étape (« Mise en place du projet — échouée »). Donner une étiquette permanente à la zone de texte (« Ta réponse »). Nommer chaque liste de modèle dans les réglages avancés.
6. **[mineur] Le « Rapport de fin » ne contient pas ce qu'il annonce** — critères A4, E1 ; preuves S5-02-rapport.png
   - Constat : L'entrée annonce « Ce qui a été construit, vérifié, et ce qu'il reste à faire », mais elle ouvre « Audit de conformité — passe 1 » (FEATURE_AUDIT.md), sans section sur ce qu'il reste à faire.
   - Suggestion : Faire correspondre le titre et la description au document affiché, ou ajouter en tête du rapport un résumé « Construit / Vérifié / Reste à faire ».
7. **[mineur] Sur mobile, le projet qui attend une réponse est sous le bas de l'écran** — critères C4 ; preuves M1-01-haut.png, M1-02-defile.png
   - Constat : Les cartes sont triées échec → déploiement → cadrage. « Carnet de recettes — Votre réponse est attendue » n'apparaît qu'après défilement, sous le bandeau, le quota et deux emplacements vides.
   - Suggestion : Afficher en haut un résumé « 3 projets attendent ton action » avec des liens, et sur mobile replier ou masquer les emplacements libres pour remonter les cartes.
8. **[mineur] Libellés incohérents pour les mêmes actions** — critères E1 ; preuves S1-02-formulaire.png, S2-04-confirmation.png, S2-05-apres-validation.png, S5-01-vue-projet.png, S3-04-final.png
   - Constat : « Annuler » et « Revenir » pour l'annulation, « Pause » et « suspendre » pour la mise en pause, « Approuver le déploiement → » et « Approuver le déploiement ».
   - Suggestion : Choisir un seul verbe par action (« Annuler », « Suspendre ») et un seul libellé pour l'approbation.
9. **[mineur] Indicateurs de journal contradictoires pendant la construction** — critères C2 ; preuves S2-05-apres-validation.png, S4-02-vue-projet.png, M3-03-relance.png
   - Constat : Pendant une étape lancée à l'instant : « Consommation : — » avec l'infobulle « exécutions antérieures à cette version ». Le compteur affiche « tentative 2 » avant la relance puis « tentative 1 » après. Le journal montre encore « ✗ 3 tests ne passent pas » pendant la relance. Journal vide (« … ») en début d'étape.
   - Suggestion : Afficher « en cours de calcul » au lieu de l'infobulle de version, numéroter les tentatives de façon continue, vider ou séparer le journal de la tentative précédente, et afficher « Démarrage de l'étape… » à la place de « … ».
10. **[mineur] Changements implicites non expliqués (taille, bandeau d'étape suivante)** — critères A4, E1 ; preuves S1-03-apres-creation.png, S5-01-vue-projet.png, S5-02-rapport.png
   - Constat : La taille « Auto » choisie à la création devient « Produit minimal » sans message. Le bandeau « ✓ Construction terminée — prochaine étape » est absent de l'onglet Déploiement, pourtant ouvert par défaut, alors qu'il est présent sur les autres onglets.
   - Suggestion : Annoncer dans le fil « Le cadrage propose la taille Produit minimal (modifiable) », et afficher le même bandeau d'étape suivante sur tous les onglets, ou ne l'afficher nulle part s'il fait doublon.
