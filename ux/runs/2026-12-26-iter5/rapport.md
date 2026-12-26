# Rapport du juge — 2026-12-26-iter5

**Score : 75.8 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 12.6 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 11.38 |
| Cohérence | 12 | 7.5 |
| Mobile et accessibilité | 13 | 7.8 |
| Qualité visuelle | 15 | 7.5 |

## Comparatif avec 2026-12-26-iter4 (hors score)

**3 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION majeur] M2 — La SPEC générée n'est plus amenée à l'écran sur mobile** ; avant M2-03-spec.png → après M2-03-apres-generation.png, M2-04-spec.png
   - Constat : Dans avant, la page défilait automatiquement vers la SPEC (scrollY=561, titre à 138 px du haut). Dans apres, la SPEC est insérée au-dessus du chat (y=553) alors que la vue reste en bas (scrollY=1114) : l'utilisateur voit seulement « relis-la ci-dessus » et doit remonter lui-même.
   - Suggestion : Rétablir le défilement automatique (scrollIntoView) vers l'en-tête « Spécification générée » une fois la génération terminée, au moins quand la SPEC est hors écran.
2. **[RÉGRESSION mineur] M2 — Onglet « Déploiement » coupé sur mobile** ; avant M2-01-cadrage.png → après M2-01-cadrage.png
   - Constat : Dans avant, les onglets passaient à la ligne et restaient tous lisibles. Dans apres, ils sont sur une seule ligne qui déborde : « Déploiement » s'affiche « Dé… » (360 à 463 px pour un écran de 390 px), sans indice qu'on peut faire défiler la barre.
   - Suggestion : Revenir au retour à la ligne, ou ajouter un dégradé ou une flèche signalant le défilement horizontal, et faire défiler l'onglet actif jusqu'à ce qu'il soit visible.
3. **[RÉGRESSION mineur] M2 — « Abandonner le projet » devient la première action visible en cadrage mobile** ; avant M2-01-cadrage.png → après M2-01-cadrage.png
   - Constat : Dans avant, ce bouton était petit et poussé à droite. Dans apres, c'est un bouton rouge pleine largeur juste au-dessus des onglets : c'est l'action la plus visible de l'écran de cadrage, alors qu'elle est destructrice. Sur desktop aussi, il est passé à la même taille que « Demander une amélioration », avec un texte rouge plus vif.
   - Suggestion : Garder « Abandonner » en style secondaire ou discret (lien ou petit bouton, ou dans un menu « … ») quand aucune action principale ne l'accompagne.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même parcours et mêmes écrans ; seuls des libellés changent (« Taille proposée » au lieu de « Gabarit proposé »), avec une aide plus explicite sous la taille. |
| S2 | apres | Même nombre d'actions ; l'annonce trompeuse « 30 à 90 s » a disparu et le bouton « Valider et lancer » apparaît aussi sous la SPEC, là où l'œil se trouve. |
| S3 | apres | L'écran final ne répète plus deux fois le message de fin (« 13/13 étapes terminées » dans la pipeline), et le journal a des libellés explicites (« jetons », « échanges avec l'IA », message d'attente au démarrage d'une étape). |
| S4 | apres | Même chemin en 3 actions, et l'incohérence du compteur est corrigée : la relance devient « tentative 3 » au lieu de repasser à « tentative 1 ». |
| S5 | apres | Le document par défaut porte un nom fidèle (« Audit de conformité ») au lieu d'un « Rapport de fin » qui promettait un contenu absent, et le titre n'est plus collé au chemin ; le testeur cherche un « rapport » sans en trouver, mais c'était déjà un manque dans avant. |
| S6 | egal | Page identique, enregistrement confirmé de la même façon ; l'écart « 0/3 » contre 2 emplacements affichés persiste dans les deux tours. |
| M1 | egal | Captures quasi identiques ; dans les deux cas, la première carte projet n'apparaît qu'en bas du premier écran. |
| M2 | avant | Dans avant, la page défilait d'elle-même jusqu'à la SPEC générée ; dans apres, elle reste hors écran au-dessus et il faut remonter. En plus, la barre d'onglets est coupée. |
| M3 | apres | Boutons « Relancer », « Demander une amélioration » et « Abandonner » empilés en pleine largeur avec une hiérarchie claire, compteur de tentatives cohérent, une action de moins. |
| M4 | egal | Même chemin en 3 actions (menu → Réglages → fil d'Ariane) ; seules les icônes du menu ont disparu, sans perte fonctionnelle. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-01-cadrage.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un repère clair : titre « Tableau de bord », nom du projet avec l'onglet actif souligné, fil d'Ariane « Tableau de bord › Réglages ». Pareil sur mobile. |
| A2 | 0.5 | S2-01-cadrage.png, M2-01-cadrage.png, S2-02-reponse.png, S4-02-vue-projet.png, S2-03-spec.png | L'action principale est bien dominante en échec (« Relancer l'étape échouée ») et sur la SPEC. Exception notable en cadrage : au premier écran, le seul bouton visible est « Abandonner le projet », encadré de rouge (pleine largeur sur mobile), et « Générer la spécification » n'apparaît qu'après défilement. Doublons : « Valider et lancer la construction » et « Approuver le déploiement » apparaissent deux fois. |
| A3 | 1 | S1-05-liste.png, S4-02-vue-projet.png, S2-05-apres-validation.png | Les statuts sont en clair : Cadrage, Spécification prête, Construction, Échec, Attente déploiement. Aucun code interne visible ; « scaffold: » n'apparaît que dans l'infobulle et dans « Détails techniques », replié. |
| A4 | 0.5 | S5-03-progression.png, S5-02-artefacts.png, S2-03-spec.png, S1-04-cadrage.png | Les aides sont nombreuses et bien rédigées (réglages, taille, socle technique). Mais il reste beaucoup de jargon non expliqué : « jetons », « stack », « SPEC », « workspace initialisé », « Squelette CLI », « Étude d'inspiration : défaut (réglages) », « Réserver du quota », noms de fichiers (CLAUDE.md, tasks.json), chemin /tmp/ux/ws/…, horodatages ISO. |
| A5 | 0.5 | S1-04-cadrage.png, M2-01-cadrage.png, M2-03-apres-generation.png, M3-02-cause.png, S3-04-final.png | Regroupements lisibles sur desktop (étapes, tâches, journal). En-tête du projet chargé : ligne de métadonnées avec deux listes déroulantes, badge flottant, bouton isolé. Sur mobile, des éléments sont tronqués : onglet « Dé… », message « Spécification générée… » coupé dans le chat, « 31 % » sur deux lignes. |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | Création aboutie en 4 actions (ouvrir, titre, description, créer). Le journal en compte 5 parce qu'il ajoute le retour au tableau de bord, qui sert de vérification et n'est pas nécessaire au succès. |
| B2 | 1 | S2-01-cadrage.png, S2-04-confirmation.png, S2-05-apres-validation.png | 6 actions selon le journal, confirmation comprise. |
| B3 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord (journal S4). |
| B4 | 1 | S5-04-decision-deploiement.png, M4-03-retour-tableau.png | 0 retour arrière ou impasse dans les 10 scénarios (journaux). Seule hésitation : en S5, aucun document ne s'appelle « rapport ». |
| C1 | 1 | S2-02-reponse.png, S6-03-apres-modif.png, M2-03-apres-generation.png, S4-04-apres-relance.png | Retour immédiat partout : « Chargement… », « Génération en cours… », « Réglages enregistrés à 09:50 ✓ », changement de statut à la relance. Réserve : sur mobile, le résultat (la SPEC) s'affiche hors de l'écran visible (voir problèmes). |
| C2 | 1 | S2-05-apres-validation.png, S3-02-implementation.png, S3-03-audit.png, M3-04-progression.png | « Étape 6/13 — Implémentation (2/3 tâches) », pourcentage, barre de progression et étapes ✓/●/○ visibles sans ouvrir les logs. |
| C3 | 1 | S4-01-liste-echec.png, S3-04-final.png, S4-02-vue-projet.png | Échec en rouge (badge, barre, alerte), prêt à déployer en vert avec bandeau « ✓ Construction terminée ». L'état « déployé / terminé » n'est pas observé. |
| C4 | 1 | S1-05-liste.png, S4-01-liste-echec.png, M1-02-defile.png | Chaque carte indique l'action attendue en jaune : « → Votre réponse est attendue », « → À relancer », « → Déploiement à approuver ». Sur mobile, il faut défiler pour les voir (problème mineur). |
| C5 | 1 | S3-02-implementation.png, S3-03-audit.png, S3-04-final.png, M3-04-progression.png | Progression, statut et fin de construction se mettent à jour sans recharger la page (S3, S4, M3). |
| D1 | 1 | S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas », suivi d'un conseil, avec les détails techniques repliés. |
| D2 | 1 | S4-02-vue-projet.png, M3-01-echec.png | « ↻ Relancer l'étape échouée » (principal) et « Demander une amélioration » sont placés juste au-dessus de l'alerte, sur desktop comme sur mobile. |
| D3 | 0.5 | S2-04-confirmation.png, S4-02-vue-projet.png | non_observe en partie. Le lancement (irréversible : la spécification est figée) demande confirmation, avec le focus sur « Revenir ». « Abandonner le projet », « Approuver le déploiement » et « Tout suspendre » n'ont pas été cliqués : leur confirmation n'est pas observée. |
| D4 | 1 | S1-02-formulaire.png, S2-02-reponse.png | « Créer et démarrer le cadrage » reste désactivé, avec une explication, tant que le titre ou la description manque. « Envoyer » est désactivé si le champ est vide. « Envoyer un test » est désactivé avec la raison affichée. |
| E1 | 0.5 | M2-02-saisie.png, M2-03-apres-generation.png, S3-04-final.png, S5-04-decision-deploiement.png | Libellés globalement stables. Mais « Générer la spécification » passe de bouton plein à bouton contour, et « Envoyer » désactivé prend la teinte principale (M2-02 → M2-03). Deux entrées voisines pour une même intention : « Demander une amélioration » et « ⚡ Petite modification rapide ». « Pause » et « Tout suspendre » coexistent. |
| E2 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, S1-05-liste.png, S1-04-cadrage.png | Échec rouge, Attente déploiement vert, Cadrage bleu, Construction indigo, identiques dans la liste et dans la vue projet. |
| E3 | 0.5 | S5-03-progression.png, S2-03-spec.png, S1-05-liste.png | Interface en français, mais avec des termes anglais : « workspace initialisé », « SPEC », « stack », « Squelette CLI », opus/sonnet/haiku. Registre mêlé : « Votre réponse est attendue » (vous) contre « Relis-la », « Indique tes consignes » (tu). |
| E4 | 0.5 | S3-04-final.png, S6-01-reglages-haut.png, S1-04-cadrage.png | Cartes, onglets et boutons cohérents. Mais trois familles de badges coexistent (statut arrondi, « Taille » rectangulaire, « socle technique » plein). Cases à cocher natives bleu clair et listes déroulantes natives compactes dans l'en-tête, hors du système. |
| F1 | 0.5 | M2-01-cadrage.png, M3-02-cause.png, M3-03-apres-relance.png, M1-01-haut.png | Pas de défilement horizontal de la page (scrollWidth = 390). Mais la barre d'onglets est coupée sur toutes les pages projet (« Dé… » de 360 à 463 px), sans indice de défilement. « 31 % » passe sur deux lignes. |
| F2 | 0.5 | M3-01-echec.png, M2-02-saisie.png, M1-01-haut.png, M3-02-cause.png | Les boutons principaux sont grands, en pleine largeur. Cibles petites en revanche : « Réserver du quota », « Détails techniques », « Rafraîchir », lien du fil d'Ariane, étiquettes d'étapes (≈ 30 px). Textes d'aide ≈ 12 px. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | M4 réussi en 3 actions : menu ☰, Réglages, retour par le fil d'Ariane. |
| F4 | 0.5 | S2-02-reponse.png, M2-02-saisie.png, S4-03-cause.png, S6-01-reglages-haut.png | Texte principal bien contrasté. Texte secondaire gris foncé sur fond quasi noir peu lisible : « Aucun accès requis identifié… », « Détails techniques » sur rouge sombre, aides des réglages, étapes à venir. |
| F5 | 0.5 | S6-02-reglages-bas.png, M4-02-reglages.png | Contrôles visibles libellés et icônes aria-hidden (journaux). Anomalies dans l'arbre d'accessibilité des réglages : environ 20 groupes d'option opus/sonnet/haiku sans liste déroulante parente nommée, deux éléments génériques vides près des cases context7/EXA, un status vide. |
| G1 | 0.5 | S1-01-dashboard.png, S2-04-confirmation.png, S2-03-spec.png, S5-02-artefacts.png | Meilleure : tableau de bord, avec neutres sombres, accent indigo et statuts rouge, vert, bleu. Pire : les emoji colorés tiennent lieu de couleur (▶️ orange dans les boutons indigo, ⏸ orange, 🧪, 📁 jaunes). Le jaune des lignes « → action » s'ajoute comme accent supplémentaire. |
| G2 | 0.5 | S1-01-dashboard.png, S1-04-cadrage.png, S2-05-apres-validation.png | Rythme régulier sur le tableau de bord et les réglages. En-tête projet irrégulier : badge flottant, « Abandonner » seul sur sa ligne avec un grand vide, métadonnées tassées. Grand cadre de journal vide, étiquettes d'étapes qui passent à la ligne de façon inégale. |
| G3 | 0.5 | S5-03-progression.png, S3-03-audit.png, S5-02-artefacts.png | Hiérarchie lisible. Incohérences : des titres de même niveau tantôt en majuscules grises (« TOUS LES PROJETS », « DOCUMENTS CLÉS »), tantôt en gras blanc (« Tâches », « Journal ») ; police mono pour l'identifiant sous le titre ; horodatages ISO bruts en corps de texte. |
| G4 | 0.5 | S3-04-final.png, S2-05-apres-validation.png, S1-01-dashboard.png | Surfaces distinguables, mais tout est encadré : quota, modification rapide, étapes, chaque étiquette d'étape, tâches, journal. L'écran projet est morcelé. Le fond (noir) et les cartes (quasi noir) sont très proches. |
| G5 | 0.5 | S5-02-artefacts.png, S1-02-formulaire.png, S2-05-apres-validation.png, M1-02-defile.png | Aspect sombre, moderne et soigné dans l'ensemble (cartes, barres de progression, dialogue). Mais les icônes sont hétérogènes sur tous les écrans : emoji ⚡🧪✂️📄📋📂📁🔐⚠️▶️🎨 mêlés aux glyphes ✓✗○●↻▸⤺. Contrôles natifs non stylés, chemin /tmp affiché brut. |

## Problèmes (par impact)

1. **[majeur] En cadrage, l'action principale est hors écran et « Abandonner » domine** — critères A2, A5 ; preuves S2-01-cadrage.png, S1-04-cadrage.png, M2-01-cadrage.png
   - Constat : À l'ouverture d'un projet en cadrage, le seul bouton visible au premier écran est « Abandonner le projet », en rouge (pleine largeur sur mobile). La zone de réponse et « Générer la spécification » sont sous la ligne de flottaison (y = 796 et 864 sur mobile).
   - Suggestion : Remonter « Générer la spécification » dans l'en-tête du projet tant que le statut est Cadrage, ou fixer la zone de saisie en bas d'écran. Ranger « Abandonner le projet » dans un menu « ⋯ » ou en lien discret en bas de page.
2. **[majeur] Jargon technique et anglicismes visibles par l'utilisateur** — critères A4, E3 ; preuves S5-03-progression.png, S5-02-artefacts.png, S2-03-spec.png, S1-04-cadrage.png
   - Constat : On lit « workspace initialisé », des horodatages « 2026-12-26T09:48:19.761Z », « SPEC », « stack », « Squelette CLI », « jetons », « Étude d'inspiration : défaut (réglages) », « Réserver du quota », des noms de fichiers .md/.json et le chemin /tmp/ux/ws/….
   - Suggestion : Afficher des libellés métier (« Spécification », « Technologies », « Dossier créé ») et des heures lisibles (« 09:48 »). Ajouter une infobulle sur « jetons » et « quota ». Placer les noms de fichiers et chemins derrière un « Afficher les fichiers » secondaire.
3. **[majeur] Sur mobile, la SPEC générée s'affiche hors de l'écran visible** — critères C1, A5 ; preuves M2-03-apres-generation.png, M2-04-spec.png
   - Constat : Après « Générer la spécification », la SPEC s'insère au-dessus du chat (y = 553) alors que la page reste défilée en bas (scrollY = 1114). L'utilisateur ne voit qu'un message tronqué « Spécification générée… relis-la ci-dessus » et doit remonter.
   - Suggestion : Faire défiler automatiquement jusqu'à la SPEC quand elle apparaît, ou rendre le message du chat cliquable (« Voir la spécification ↑ ») et y répéter le bouton « Valider et lancer la construction ».
4. **[majeur] Icônes hétérogènes : emoji mêlés aux pictogrammes** — critères G5, G1, E4 ; preuves S5-02-artefacts.png, S2-04-confirmation.png, S1-02-formulaire.png, S2-02-reponse.png
   - Constat : Les emoji colorés ⚡ 🧪 ✂️ ⏸ ▶️ 📄 📋 📂 📁 🔐 ⚠️ 🎨 côtoient des glyphes monochromes ✓ ✗ ○ ● ↻ ▸ ⤺. Le ▶️ orange jure dans les boutons indigo.
   - Suggestion : Adopter un seul jeu d'icônes linéaires monochromes, colorées par l'accent ou par la couleur de statut, et supprimer les emoji des boutons et des titres.
5. **[majeur] Barre d'onglets coupée sur mobile** — critères F1, A5 ; preuves M2-01-cadrage.png, M3-03-apres-relance.png, M3-02-cause.png
   - Constat : L'onglet « Déploiement » est coupé (« Dé… », de 360 à 463 px) sur toutes les pages projet, sans indice de défilement. « 31 % » passe sur deux lignes à côté du titre d'étape.
   - Suggestion : Raccourcir les libellés ou passer à des onglets défilants avec un dégradé ou une flèche visible, ou les remplacer par une liste déroulante « Section : Cadrage ▾ ». Réserver une largeur fixe au pourcentage.
6. **[mineur] Boutons d'action principale en double** — critères A2, E1 ; preuves S2-03-spec.png, S3-04-final.png
   - Constat : « Valider et lancer la construction » apparaît dans l'en-tête et sous la SPEC. « Approuver le déploiement » apparaît dans le bandeau de fin et dans l'onglet Déploiement, avec des libellés légèrement différents (avec ou sans →).
   - Suggestion : Garder une seule occurrence par écran. Le bandeau peut mener à l'onglet Déploiement (« Préparer le déploiement → ») plutôt que de dupliquer l'approbation.
7. **[mineur] Pas de « rapport de fin » ni de vue d'ensemble d'un projet terminé** — critères A5, A1 ; preuves S5-01-vue-projet.png, S5-02-artefacts.png
   - Constat : Le testeur a cherché un rapport de fin sans en trouver. Le projet s'ouvre directement sur l'onglet Déploiement. Le bilan est éclaté entre « Audit de conformité » et « Journal de progression ».
   - Suggestion : Ajouter en tête des Artefacts (ou dans le bandeau de fin) un « Rapport de fin » : ce qui a été construit, tests, fonctionnalités vérifiées, prochaine étape.
8. **[mineur] Sur mobile, les projets qui attendent une action sont sous la ligne de flottaison** — critères C4 ; preuves M1-01-haut.png, M1-02-defile.png
   - Constat : Au premier écran, le bandeau démo, le quota et deux emplacements libres occupent l'espace. Les cartes commencent à y = 450 et aucune action attendue n'est visible sans défiler.
   - Suggestion : Sur mobile, placer en tête un résumé « 3 projets attendent ton action » ou les cartes à traiter, et replier quota et emplacements libres.
9. **[mineur] Typographie des titres de section incohérente** — critères G3 ; preuves S1-01-dashboard.png, S3-03-audit.png, S5-02-artefacts.png
   - Constat : Les titres de même niveau sont tantôt en majuscules grises (« TOUS LES PROJETS », « DOCUMENTS CLÉS »), tantôt en gras blanc (« Tâches », « Journal »). L'identifiant mono sous le titre et les horodatages ISO alourdissent la lecture.
   - Suggestion : Fixer un style unique pour les titres de section, réserver la police mono au contenu de code ou de journal, et formater les dates.
10. **[mineur] Cadres et bordures partout sur la vue projet** — critères G4, G2 ; preuves S3-04-final.png, S2-05-apres-validation.png
   - Constat : Quota, modification rapide, carte d'étapes, chaque étiquette d'étape, tâches et journal sont tous encadrés. Fond et cartes sont presque de la même teinte. Le grand cadre de journal reste vide en début d'étape.
   - Suggestion : Retirer les bordures des éléments internes (étiquettes d'étapes, journal), distinguer les surfaces par une légère différence de fond, réduire la hauteur du journal vide.
11. **[mineur] Texte secondaire peu contrasté** — critères F4 ; preuves S2-02-reponse.png, M2-02-saisie.png, S4-03-cause.png
   - Constat : « Aucun accès requis identifié… », « Détails techniques » sur fond rouge sombre et les aides des réglages sont gris foncé sur fond quasi noir.
   - Suggestion : Éclaircir le gris secondaire pour viser un contraste d'au moins 4,5:1, y compris sur l'alerte rouge.
12. **[mineur] Petites cibles tactiles sur mobile** — critères F2 ; preuves M1-01-haut.png, M3-02-cause.png, M2-02-saisie.png
   - Constat : « Réserver du quota », « Détails techniques », « Rafraîchir », le lien du fil d'Ariane et les étiquettes d'étapes font nettement moins de 44 px, avec des textes d'aide d'environ 12 px.
   - Suggestion : Agrandir la zone cliquable de ces liens à environ 44 px de haut et passer les textes d'aide à 14 px sur mobile.
13. **[mineur] Anomalies dans l'arbre d'accessibilité des réglages** — critères F5 ; preuves S6-02-reglages-bas.png, M4-02-reglages.png
   - Constat : Dans « Réglages avancés » replié, environ 20 groupes d'options opus/sonnet/haiku sont exposés sans liste déroulante nommée. Deux éléments vides se trouvent près des cases context7/EXA, et un status vide à côté d'« Enregistrer ».
   - Suggestion : Masquer réellement le contenu replié, donner un nom à chaque liste déroulante et ne pas exposer les zones vides aux lecteurs d'écran.
14. **[mineur] Style des boutons du chat instable et registre tu/vous mêlé** — critères E1, E3 ; preuves M2-02-saisie.png, M2-03-apres-generation.png, S1-05-liste.png
   - Constat : « Générer la spécification » passe de bouton plein à bouton contour, et « Envoyer » désactivé prend la teinte principale. Les cartes disent « Votre réponse est attendue » alors que le reste de l'interface tutoie.
   - Suggestion : Garder un style fixe par bouton (un seul bouton plein), avec un état désactivé neutre. Harmoniser le registre (« Ta réponse est attendue »).
