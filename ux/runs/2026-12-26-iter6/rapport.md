# Rapport du juge — 2026-12-26-iter6

**Score : 78.8 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 12.6 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 11.38 |
| Cohérence | 12 | 10.5 |
| Mobile et accessibilité | 13 | 7.8 |
| Qualité visuelle | 15 | 7.5 |

## Comparatif avec 2026-12-26-iter5 (hors score)

**4 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION majeur] S4 — Le bouton « Abandonner le projet » a disparu** ; avant S4-02-vue-projet.png, S3-04-final.png, S5-03-progression.png, M2-01-cadrage.png → après S4-02-projet-echec.png, S3-04-final.png, S5-03-rapport.png, M2-01-cadrage.png
   - Constat : Avant, « Abandonner le projet » était dans l'en-tête du projet dans tous les états (échec, attente de déploiement, cadrage, sur desktop comme sur mobile). Après, il n'apparaît plus dans aucune capture, et les journaux S4 et M3 ne citent que « Relancer l'étape échouée » et « Demander une amélioration ».
   - Suggestion : Remettre l'action dans l'en-tête, ou l'accès vers elle (menu « ⋯ », zone de danger), en particulier quand le projet est en échec.
2. **[RÉGRESSION mineur] S5 — Heures du journal de progression décalées d'une heure** ; avant S5-03-progression.png → après S5-03-rapport.png
   - Constat : Avant, l'heure ISO (09:48Z) concordait avec celle du chat (09:48). Après, le journal affiche 11:03–11:04 alors que le chat indique 10:03–10:04 et « Réglages enregistrés à 10:06 ». C'est une incohérence nouvelle.
   - Suggestion : Convertir les horodatages du journal dans le même fuseau que le reste de l'interface (heure locale).
3. **[RÉGRESSION mineur] S1 — L'unité a disparu de la ligne de quota** ; avant S1-01-dashboard.png → après S1-01-dashboard.png
   - Constat : « 303,6k jetons consommés » est devenu « 303,6k de consommation » : on ne sait plus de quelle unité il s'agit, alors que les cartes et l'en-tête du projet disent toujours « jetons ».
   - Suggestion : Garder « jetons » dans la ligne de quota (par ex. « 303,6k jetons consommés »).
4. **[RÉGRESSION mineur] S5 — Deux flèches à la suite dans l'arborescence des Artefacts** ; avant S5-03-progression.png → après S5-03-rapport.png
   - Constat : L'icône de dossier a été remplacée par un « ▸ », ce qui donne « ▼ ▸ docs/ » et « ▶ ▸ design/ ». Les deux flèches se contredisent (ouvert ou fermé ?), alors qu'avant on avait « ▼ 📁 docs ».
   - Suggestion : Supprimer la seconde flèche ou la remplacer par une icône de dossier neutre.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même parcours en 5 étapes sans hésitation ; seules différences : « Ta réponse » au lieu de « Votre réponse » (tutoiement cohérent) et les emojis retirés. |
| S2 | apres | Le même nombre d'actions, mais la SPEC s'affiche avec l'en-tête du projet et les onglets visibles ; avant, les onglets étaient coupés en haut de l'écran. |
| S3 | apres | Le suivi est identique, mais le bouton du bandeau de fin s'appelle « Voir le déploiement » et ne promet plus une approbation qu'il ne fait pas ; en revanche, « Abandonner le projet » a disparu de l'en-tête. |
| S4 | egal | Cause et relance aussi claires (3 actions), avec un lien « Détails techniques » plus visible ; mais l'action « Abandonner le projet » n'est plus proposée à côté de la relance. |
| S5 | apres | Dates lisibles et descriptions des documents clés plus parlantes (« Ce qui a été fait, étape par étape ») ; mais les heures sont décalées d'1 h et l'arborescence a une double flèche. |
| S6 | apres | Le testeur a vérifié l'enregistrement par un rechargement (valeur conservée) ; avant, il avait trouvé un écart entre « (0/3) » et les 2 emplacements affichés, qui n'a pas été revérifié ici. |
| M1 | egal | Même mise en page, une capture haute et une défilée ; libellés harmonisés (« Ta réponse est attendue »). |
| M2 | apres | Une action de moins, et la SPEC apparaît en haut de l'onglet au lieu d'être hors écran au-dessus ; les onglets passent à la ligne au lieu de dépasser à droite. |
| M3 | egal | Même parcours en 4 actions avec la cause lisible, mais « Abandonner le projet » n'est plus disponible. |
| M4 | egal | Même navigation en 3 actions (menu, Réglages, fil d'Ariane) ; mêmes défauts d'accessibilité dans les Réglages avancés. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-05-apres-validation.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre explicite (Tableau de bord, nom du projet + onglet actif souligné, Réglages avec fil d'Ariane), sur desktop comme sur mobile. |
| A2 | 0.5 | S1-03-apres-creation.png, S2-01-cadrage-attente.png, S2-03-spec.png, S4-02-projet-echec.png | Une seule action primaire violette par écran (Nouveau projet, Valider et lancer, Relancer, Voir le déploiement). Exception : sur l'onglet Cadrage en 1440×900, « Générer la spécification » est coupé par le bas de l'écran ; on ne voit que le haut du bouton. |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-projet-echec.png, S3-04-final.png | Statuts en clair : Échec, Cadrage, Spécification prête, Construction, Attente déploiement. Pas de code interne dans les badges. Le terme « scaffold: » n'apparaît que dans l'info-bulle et dans « Détails techniques » (journal S4, M3-02-cause.png). |
| A4 | 0.5 | S1-01-dashboard.png, S3-02-pendant.png, S4-02-projet-echec.png, S2-03-spec.png | Jargon non expliqué hors des réglages : « Consommation : 37,2k jetons », « Quota des 5 dernières heures », « tentative 2 » sur un premier échec visible, « socle technique », « SPEC », « stack », « Étude d'inspiration », « Modèle: défaut ». Les réglages, eux, sont bien décrits (S6-01). |
| A5 | 0.5 | S1-03-apres-creation.png, M2-01-cadrage.png, M1-01-haut.png, S4-02-projet-echec.png | Regroupements clairs dans l'ensemble. Exceptions : zone de saisie du cadrage coupée sur desktop ; sur mobile, la conversation n'affiche que le bas d'une bulle à l'arrivée, sans les questions ; le bandeau démo et la barre de quota, répétés sur chaque page, repoussent le contenu (sur mobile, le titre du projet n'apparaît qu'à ~240 px). |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | 3 actions (journal S1). |
| B2 | 1 | S2-01-cadrage-attente.png, S2-03-spec.png, S2-04-confirmation.png, S2-05-apres-validation.png | 6 actions, confirmation comprise (journal S2) : à la limite du seuil. |
| B3 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord (journal S4). |
| B4 | 1 | S4-05-final.png, M4-03-retour.png | 0 retour arrière ou impasse dans les 10 scénarios (journaux desktop et mobile). |
| C1 | 1 | S2-02-reponse.png, S4-04-apres-relance.png, S6-03-enregistre.png, M3-03-relance.png | « Chargement… », « Génération en cours… », changement immédiat du badge et des boutons après la relance, « Réglages enregistrés à 10:06 ✓ ». Sur mobile, la relance n'affiche pas de toast, mais l'état change tout de suite. |
| C2 | 1 | S2-05-apres-validation.png, S3-02-pendant.png, M3-04-progression.png | « Étape 6/13 — Implémentation (1/3 tâches) 38 % », barre de progression, pastilles d'étapes ✓/●/○ et liste des tâches, visibles sans ouvrir le journal, desktop et mobile. |
| C3 | 1 | S3-04-final.png, S4-02-projet-echec.png, S4-01-liste-echec.png | Échec : badge, alerte et barre rouges. Terminé : badge vert « Attente déploiement », bandeau vert « ✓ Construction terminée » et barre verte à 100 %. |
| C4 | 1 | S1-01-dashboard.png, M1-02-defile.png | Chaque carte porte une ligne d'action : « → Ta réponse est attendue », « → À relancer », « → Déploiement à approuver ». |
| C5 | 1 | S3-02-pendant.png, S3-04-final.png, M3-04-progression.png | La progression avance sans rechargement (journal S3, M3). Le rechargement de S6 servait seulement à vérifier l'enregistrement. |
| D1 | 1 | S4-03-cause.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas » + conseil, avant le repli « Détails techniques ». |
| D2 | 1 | S4-02-projet-echec.png, M3-01-echec.png | « ↻ Relancer l'étape échouée » (primaire) et « Demander une amélioration » juste au-dessus de l'alerte ; l'action est aussi indiquée sur la carte du tableau de bord. |
| D3 | 0.5 | S2-04-confirmation.png, S2-05-apres-validation.png, S5-04-deploiement.png | non_observe en partie : le lancement irréversible demande confirmation (« Lancer la construction ? », focus sur « Revenir »), mais « Abandonner le projet », « Tout suspendre » et « Approuver le déploiement » n'ont pas été déclenchés. |
| D4 | 1 | S1-02-formulaire.png, M2-03-reponse.png, S6-02-reglages-bas.png | Bouton de création désactivé avec un message d'aide ; « Envoyer » désactivé si le champ est vide ; « Envoyer un test » et « Enregistrer la clé » désactivés avec une explication. |
| E1 | 1 | S3-04-final.png, S4-02-projet-echec.png, S5-02-artefacts.png | « Demander une amélioration », « Voir le déploiement → », « Relancer… » : mêmes noms et mêmes styles partout. Écart mineur : en fin de construction, « Contrôle de la demande » et « Vérification finale » ne sont ni cliquables ni accompagnés d'une durée (journal S3). |
| E2 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S5-02-artefacts.png, M1-02-defile.png | Échec en rouge, Attente déploiement en vert, Cadrage en bleu : identiques dans la liste et dans la vue projet. |
| E3 | 0.5 | S2-03-spec.png, S3-02-pendant.png, S5-02-artefacts.png, S6-02-reglages-bas.png | Interface en français, mais anglais résiduel visible : « SPEC », « stack », « Squelette CLI », statut « ok » dans l'audit, « opus/sonnet/haiku », « Console », « context7 », noms de fichiers .md. |
| E4 | 1 | S1-01-dashboard.png, S3-04-final.png, S6-01-reglages-haut.png, M3-01-echec.png | Boutons (primaire violet, secondaire à contour), cartes arrondies, badges en pastille et onglets soulignés : même système visuel sur tous les écrans. |
| F1 | 0.5 | M2-01-cadrage.png, M2-02-saisie.png, M3-03-relance.png, M1-02-defile.png | Aucun défilement horizontal. En revanche, le fil du cadrage mobile n'affiche qu'un bas de bulle coupé (questions invisibles), les onglets passent sur 2 lignes (« Déploiement » seul) et des séparateurs « · » restent seuls en fin de ligne dans les métadonnées. |
| F2 | 0.5 | M1-01-haut.png, M3-01-echec.png, M3-03-relance.png | Grandes cibles pour Relancer, Pause, Menu et Enregistrer. Trop petites : « + Nouveau projet » (~32 px), lien « Mettre du quota de côté », pastilles d'étapes (~26 px) ; texte de 12 px environ pour les métadonnées des cartes et les emplacements libres. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour.png | M4 réussi : menu ☰ → Réglages → fil d'Ariane → Tableau de bord. |
| F4 | 0.5 | S3-02-pendant.png, S4-02-projet-echec.png, S6-02-reglages-bas.png | Texte principal bien contrasté. Contraste faible sur certains textes secondaires : lignes grisées du journal (« ✓ Tous les tests passent »), identifiants T01–T03 en gris mono, heures dans les bulles, placeholders « Coller la clé… ». |
| F5 | 0.5 | S6-02-reglages-bas.png, M4-02-reglages.png | Boutons et cases ont un libellé (journaux), mais « Réglages avancés » expose ~19 groupes d'options (desktop) et ~60 options (mobile) sans liste déroulante parente ni libellé ; il y a aussi des generic et un status vides. |
| G1 | 0.5 | S1-01-dashboard.png, S2-02-reponse.png, S6-02-reglages-bas.png | Base maîtrisée (neutres sombres + violet + couleurs de statut). Mais le jaune a plusieurs rôles (bandeau démo, lignes « → action », avertissements orangés), les bulles utilisateur en violet saturé dominent la vue Cadrage, et le vert sert aussi pour un lien (« Accessible depuis »). |
| G2 | 0.5 | S2-05-apres-validation.png, S4-02-projet-echec.png, S1-03-apres-creation.png, M2-01-cadrage.png | Rythme régulier sur le tableau de bord et les réglages (meilleur : S1-01). Dans l'en-tête du projet, les badges flottent entre le titre et les métadonnées, et la disposition change selon l'état (bouton Relancer sur une ligne à part en échec). Grand vide dans la zone de chat sur desktop ; métadonnées mal coupées sur mobile (pire : S4-02, M2-01). |
| G3 | 0.5 | S2-03-spec.png, S3-02-pendant.png, S1-01-dashboard.png | Hiérarchie lisible (titres, intertitres en majuscules, corps). Mais la police mono est utilisée pour des phrases en français dans le journal (« Analyse de la consigne »), il y a beaucoup de texte à 12 px, et la SPEC mêle plusieurs tailles de titre dans un même bloc. |
| G4 | 0.5 | S4-02-projet-echec.png, S3-04-final.png, S1-01-dashboard.png | Surfaces distinctes (fond, carte). Mais trop de cadres empilés dans la vue projet (quota, Petite modification rapide, étapes avec chaque pastille encadrée, tâches, journal), alors que le tableau de bord est plus aéré. |
| G5 | 0.5 | S5-02-artefacts.png, S2-03-spec.png, S2-05-apres-validation.png, M4-01-menu.png | Ensemble soigné, avec un état vide du journal bien traité (S2-05). Détails bruts : pictogrammes Unicode hétérogènes (✓ ✗ ○ ▸ ☰ ↻ ⏳ →), double flèche « ▼ ▸ docs/ » dans l'arborescence, bandeau démo à moitié recouvert par l'en-tête collant (S2-03), tailles en « 91 o ». |

## Problèmes (par impact)

1. **[majeur] Zone de réponse et bouton « Générer la spécification » coupés sur desktop** — critères A2, A5, G2 ; preuves S1-03-apres-creation.png, S2-01-cadrage-attente.png, S2-02-reponse.png
   - Constat : En 1440×900, sur l'onglet Cadrage, le champ « Précisions, réponses aux questions… » n'est qu'à moitié visible, et les boutons « Envoyer » et « Générer la spécification » sont coupés par le bas de l'écran, alors que le chat laisse un grand vide au-dessus.
   - Suggestion : Faire tenir l'onglet Cadrage dans la hauteur de l'écran : fil de discussion défilant et barre de saisie toujours visible en bas, avec l'action principale entière et visible sans défiler.
2. **[majeur] Jargon technique non expliqué dans les vues principales** — critères A4, E3 ; preuves S1-01-dashboard.png, S4-02-projet-echec.png, S3-02-pendant.png, S2-03-spec.png
   - Constat : « Consommation : 37,2k jetons », « Quota des 5 dernières heures », « tentative 2 · arrêt anormal », « socle technique », « SPEC », « stack », « Squelette CLI », « Modèle: défaut », statut « ok » : rien n'est expliqué en dehors des Réglages. Le testeur ne comprend pas pourquoi le premier échec visible est la « tentative 2 ».
   - Suggestion : Remplacer par des termes simples (« Spécification », « technologies », « 2e essai automatique »), ajouter une info-bulle explicative sur jetons et quota, et masquer le compteur de tentatives tant qu'il n'apporte rien à l'utilisateur.
3. **[majeur] Cadrage mobile : les questions à traiter ne sont pas visibles** — critères F1, A5 ; preuves M2-01-cadrage.png, M2-02-saisie.png, M2-03-reponse.png
   - Constat : À l'ouverture du projet sur mobile, la zone de conversation n'affiche que le bas d'une bulle coupée. Les deux questions du cadrage sont hors champ, sous l'en-tête, la barre de quota, les métadonnées et des onglets sur deux lignes.
   - Suggestion : Sur mobile, ouvrir le cadrage avec le dernier message de l'assistant entièrement visible, réduire l'en-tête du projet (métadonnées repliables, quota masqué) et rendre les onglets défilables sur une seule ligne.
4. **[majeur] Options des réglages avancés sans libellé accessible** — critères F5 ; preuves S6-02-reglages-bas.png, M4-02-reglages.png
   - Constat : Section « Réglages avancés » repliée : l'arbre d'accessibilité expose ~19 groupes (desktop) ou ~60 éléments (mobile) « opus / sonnet / haiku » sans liste déroulante parente ni libellé. S'y ajoutent des generic vides avant context7 et EXA, et un status vide près d'« Enregistrer ».
   - Suggestion : Retirer de l'arbre d'accessibilité les contenus repliés et donner à chaque sélecteur de modèle par étape un libellé visible (« Modèle — Architecture »).
5. **[mineur] Vue projet trop dense et trop encadrée** — critères G4, A5 ; preuves S4-02-projet-echec.png, S3-04-final.png
   - Constat : Dans la vue projet, il faut passer le bandeau démo, la barre de quota, l'en-tête, l'alerte ou le bandeau de fin et le bloc « Petite modification rapide » avant d'atteindre les onglets. Chaque bloc et chaque pastille d'étape a sa propre bordure.
   - Suggestion : Sortir la barre de quota de la vue projet, intégrer « Petite modification rapide » dans un onglet ou un bouton, et afficher les étapes sous forme de frise sans bordure par pastille.
6. **[mineur] En-tête du projet qui change de disposition selon l'état** — critères G2, E4 ; preuves S2-01-cadrage-attente.png, S2-05-apres-validation.png, S4-02-projet-echec.png
   - Constat : Le badge de statut passe de droite à côté du titre ; « Taille du projet » est une liste déroulante puis un badge ; les actions sont à droite (Pause) ou sur une ligne à part (Relancer). Les badges sont alignés ni sur le titre ni sur les métadonnées.
   - Suggestion : Fixer une grille d'en-tête unique : titre et badge de statut alignés sur la même ligne, métadonnées dessous, zone d'actions à droite toujours au même endroit.
7. **[mineur] Pictogrammes hétérogènes et détails non finis** — critères G5, G3 ; preuves S5-02-artefacts.png, S2-03-spec.png, S3-02-pendant.png
   - Constat : Mélange de caractères Unicode (✓ ✗ ○ ▸ ☰ ↻ ⏳ →), double flèche « ▼ ▸ docs/ », bandeau démo à moitié recouvert par l'en-tête collant après défilement, phrases du journal en police mono.
   - Suggestion : Adopter un seul jeu d'icônes vectorielles, supprimer la flèche en double de l'arborescence, faire disparaître proprement le bandeau démo au défilement, et réserver la police mono aux commandes et identifiants.
8. **[mineur] Petites cibles tactiles et texte de 12 px sur mobile** — critères F2, F4 ; preuves M1-01-haut.png, M3-03-relance.png, S3-02-pendant.png
   - Constat : « + Nouveau projet » (~32 px), lien « Mettre du quota de côté » et pastilles d'étapes (~26 px) sont sous 44 px. Les métadonnées des cartes, les heures et les lignes secondaires du journal sont petites et peu contrastées.
   - Suggestion : Porter les cibles mobiles à 44 px minimum, passer le texte secondaire à 14 px et l'éclaircir pour atteindre un contraste AA.
9. **[mineur] Pas de « rapport de fin » identifiable et heures incohérentes** — critères A4, E1 ; preuves S5-02-artefacts.png, S5-03-rapport.png
   - Constat : Le testeur ne trouve aucun document « rapport de fin ». Le journal de progression affiche 11:03–11:04 alors que le chat et les réglages affichent 10:03–10:06.
   - Suggestion : Ajouter en tête des Artefacts une entrée « Rapport de fin » qui résume ce qui a été construit et la prochaine action, et afficher toutes les heures dans le même fuseau horaire.
10. **[mineur] Étapes finales sans durée ni détail** — critères E1 ; preuves S3-04-final.png, S4-05-final.png
   - Constat : « Contrôle de la demande » et « Vérification finale » sont marquées ✓ mais ne sont ni cliquables ni accompagnées d'une durée, contrairement aux autres étapes terminées.
   - Suggestion : Donner à toutes les étapes terminées le même comportement (durée et détail consultable), ou signaler visuellement pourquoi certaines n'en ont pas.
