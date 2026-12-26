# Rapport du juge — 2026-12-26-iter4

**Score : 75.5 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 10.8 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 11.38 |
| Cohérence | 12 | 9.0 |
| Mobile et accessibilité | 13 | 7.8 |
| Qualité visuelle | 15 | 7.5 |

## Comparatif avec 2026-12-26-iter3 (hors score)

Aucune régression signalée.


| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Tableau de bord, formulaire, page après création et première réponse du cadrage identiques ; 4 actions dans les deux tours, aucune hésitation. |
| S2 | egal | Même parcours en 6 actions, SPEC affichée et fenêtre de confirmation identiques au pixel près. |
| S3 | egal | Barre d'étapes, tâches, journal et bandeau final identiques ; mêmes défauts (étapes finales désactivées sans durée, « Consommation : — » trompeur). |
| S4 | egal | Carte d'échec, alerte, bouton de relance et fin de pipeline identiques ; 3 actions dans les deux tours ; l'incohérence tentative 2 → 1 est toujours là. |
| S5 | egal | Les captures sont identiques (ouverture sur l'onglet Déploiement sans bandeau) ; la différence d'actions (6 → 5) vient du testeur. Le journal apres décrit à tort un bandeau à l'ouverture. |
| S6 | egal | Page de réglages, barre d'enregistrement fixe et confirmation identiques ; le réglage modifié est bien pris en compte (3 emplacements affichés). |
| M1 | egal | Rendu identique ; on voit moins de contenu à l'écran dans apres uniquement parce que la fenêtre d'émulation est plus courte (664 px au lieu de 844 px). |
| M2 | egal | Même défilement automatique à l'ouverture, même SPEC, 5 actions dans les deux tours. |
| M3 | egal | Écran d'échec et alerte identiques, bouton Relancer visible sans défiler ; l'action en plus vient du retour au tableau de bord par le menu au lieu du logo. |
| M4 | egal | Menu, page de réglages et retour par le fil d'Ariane identiques, 3 actions dans les deux tours. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 0.5 | S1-01-tableau.png, S6-01-reglages-haut.png, S2-03-spec.png, S1-03-apres-creation.png | Tableau de bord, réglages (fil d'Ariane) et page projet ont un titre clair. Exception : sur l'onglet Cadrage défilé (S1-03, S2-02, S2-03) et sur mobile (M2-03), le titre du projet et les onglets sont masqués ou coupés par l'en-tête fixe ; on ne voit plus dans quel projet on se trouve. |
| A2 | 0.5 | S1-01-tableau.png, S4-02-projet.png, S2-03-spec.png, M2-03-spec.png | Action dominante nette sur le tableau de bord, en cas d'échec (Relancer en violet) et en fin de construction (Approuver). Exception sur S2 : quand la SPEC s'affiche, le bouton « Valider et lancer la construction » n'est pas à l'écran (desktop et mobile). |
| A3 | 1 | S1-01-tableau.png, S4-01-liste.png, S2-04-confirmation.png, M4-03-retour-tableau.png | Statuts en clair partout : Cadrage, Spécification prête, Construction, Attente déploiement, Échec. Le code interne « scaffold: » reste caché dans « Détails techniques ». |
| A4 | 0.5 | S2-05-apres-validation.png, S4-02-projet.png, S1-01-tableau.png | Vocabulaire globalement accessible, avec des aides dans les réglages. Termes non expliqués : « Consommation : 37,2k » (unité ?), « Gabarit », « tentative 2 · 1 échanges », « Micro-modification en direct », « fondations », « stack ». |
| A5 | 0.5 | S1-01-tableau.png, S4-02-projet.png, S2-03-spec.png, S3-04-final.png | Regroupements clairs (cartes, pipeline, tâches, journal). Exceptions : onglets coupés sous l'en-tête fixe (S2-03), message « Construction terminée » affiché deux fois (bandeau + pipeline, S3-04/S4-05), bulle de chat tronquée en haut du fil (S2-03). |
| B1 | 1 | S1-02-formulaire.png, S1-04-premiere-reponse.png | 4 actions d'après le journal. |
| B2 | 1 | S2-01-cadrage.png, S2-04-confirmation.png, S2-05-apres-validation.png | 6 actions, confirmation comprise (limite atteinte, pas dépassée). |
| B3 | 1 | S4-01-liste.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord. |
| B4 | 1 | S4-05-final.png, M4-03-retour-tableau.png | Aucun retour arrière ni impasse dans les deux journaux. |
| C1 | 1 | S2-04-confirmation.png, S4-04-apres-relance.png, S6-03-enregistre.png | Retour visible immédiat : « Chargement… », bouton « Génération en cours… », statut qui passe à Construction dès la relance, « Réglages enregistrés à 09:34 ✓ ». |
| C2 | 1 | S2-05-apres-validation.png, S3-02-pendant.png, M3-03-apres-relance.png | « Étape 6/13 — Implémentation (2/3 tâches) », barre de progression et %, puces ✓/●/○, tâches visibles sans ouvrir les logs. |
| C3 | 1 | S4-01-liste.png, S3-04-final.png, S4-02-projet.png | Échec en rouge (badge, barre, alerte) et Attente déploiement en vert (badge, barre, bandeau) : distincts d'un coup d'œil. L'état « déployé » n'apparaît sur aucune capture. |
| C4 | 1 | S1-01-tableau.png, M1-02-defile.png, S6-04-tableau-verif.png | Chaque carte porte une ligne d'action : « → Votre réponse est attendue », « → À relancer », « → Déploiement à approuver ». |
| C5 | 1 | S3-01-pendant.png, S3-02-pendant.png, S3-04-final.png, M3-04-termine.png | Pipeline, statut et bandeau de fin se mettent à jour sans rechargement (S3, S4, M3). |
| D1 | 1 | S4-03-cause.png, S4-01-liste.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas » apparaît avant le repli « Détails techniques », dans la liste comme dans la vue projet. |
| D2 | 1 | S4-02-projet.png, M3-01-echec.png | « Relancer l'étape échouée » est juste au-dessus de l'alerte, et le texte de l'alerte oriente vers la relance ou une demande d'amélioration. |
| D3 | 0.5 | S2-04-confirmation.png | non_observe en partie : le lancement de la construction (irréversible, SPEC figée) demande confirmation, focus sur « Revenir ». Aucune capture ne montre la confirmation de « Abandonner le projet », « Tout suspendre » ou « Approuver le déploiement ». |
| D4 | 1 | S1-02-formulaire.png, S1-04-premiere-reponse.png, S6-02-reglages-bas.png | « Créer » désactivé avec un message explicatif, « Envoyer » désactivé si le champ est vide, « Envoyer un test » et « Enregistrer la clé » désactivés avec une explication. |
| E1 | 1 | S3-04-final.png, S5-04-deploiement.png, S4-05-final.png | Mêmes libellés et mêmes styles d'une page à l'autre (Approuver le déploiement en primaire violet, Demander une amélioration en secondaire, Abandonner le projet en rouge). |
| E2 | 1 | S4-01-liste.png, S4-02-projet.png, M1-02-defile.png, M3-04-termine.png | Échec rouge, Attente déploiement vert, Cadrage bleu, Construction violet : identiques dans la liste et la vue projet, desktop et mobile. |
| E3 | 0.5 | S2-03-spec.png, S5-03-spec.png, S2-05-apres-validation.png | Interface en français, avec quelques anglicismes non traduits : « SPEC » en titre, « stack », « Pipeline », opus/sonnet/haiku. |
| E4 | 0.5 | S4-02-projet.png, M3-01-echec.png, S2-03-spec.png | Système cohérent (cartes arrondies, puces, boutons primaire/secondaire). Exceptions : « Abandonner le projet » plus petit que ses voisins et isolé par un trait vertical ; « Ouvrir dans Artefacts » en lien souligné alors que les actions voisines sont des boutons ; sur mobile, groupe d'actions désaligné. |
| F1 | 0.5 | M1-02-defile.png, M2-03-spec.png, M2-01-cadrage.png | Pas de défilement horizontal (mesuré, 390 px). Mais après le défilement automatique, le titre « Spécification générée » est caché sous l'en-tête fixe (M2-03), et le fil de chat s'affiche coupé en haut (M2-01). |
| F2 | 0.5 | M2-01-cadrage.png, M3-03-apres-relance.png, M1-01-haut.png | Les boutons principaux sont confortables (Relancer, Menu, + Nouveau projet). Plusieurs cibles restent sous 44 px (puces d'étape, « Envoyer », « Réserver du quota », boutons de suggestion), et des textes secondaires font environ 12 px. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | M4 réussi : menu ☰, réglages, retour par le fil d'Ariane, le logo ou le menu. |
| F4 | 0.5 | S1-03-apres-creation.png, S1-01-tableau.png, S6-02-reglages-bas.png | Texte principal bien contrasté. Plusieurs textes secondaires gris foncé sur fond quasi noir sont difficiles à lire : « Aucun accès requis identifié… », « Emplacement de construction libre », « Enregistrer la clé » désactivé, horodatages. |
| F5 | 0.5 | S6-02-reglages-bas.png, M4-02-reglages.png | Contrôles visibles tous libellés (journaux : « aucun » sur S1 à S5, M1 à M3). Exception : dans « Réglages avancés », l'arbre d'accessibilité expose environ 60 options opus/sonnet/haiku sans liste déroulante nommée, plus des éléments génériques vides. |
| G1 | 0.5 | S1-01-tableau.png, S5-02-rapport.png, M4-01-menu.png | Base maîtrisée : neutres sombres, un accent violet et des couleurs de statut avec un rôle constant. Mais les emoji colorés (🏠🐙🛠📊, ⏸ orange, 📘 bleus, 📁 jaunes) ajoutent des couleurs sans rôle sur tous les écrans ; meilleur : S1-01, pire : S5-02 et M4-01. |
| G2 | 0.5 | S1-01-tableau.png, S2-01-cadrage.png, M3-01-echec.png | Rythme régulier sur le tableau de bord et les réglages (meilleur : S1-01). Zones irrégulières : bouton « Abandonner » seul sur sa ligne avec un séparateur orphelin (S2-01), groupe d'actions décalé sur mobile (M3-01, M3-04), grand vide dans le chat (S1-03), bandeau de fin en double (S4-05). |
| G3 | 0.5 | S6-01-reglages-haut.png, S4-02-projet.png, S5-02-rapport.png | Hiérarchie lisible (meilleur : réglages S6-01). Incohérences : boutons d'en-tête de tailles différentes (Abandonner plus petit), mono utilisé pour le slug sous le titre, beaucoup de texte secondaire à environ 12 px, intitulés de section en majuscules grises peu marqués. |
| G4 | 0.5 | S1-01-tableau.png, S2-03-spec.png, S5-02-rapport.png | Surfaces distinguables (fond, carte, élément actif). Mais les cadres se multiplient : SPEC encadrée dans une carte, elle-même au-dessus d'une autre carte (S2-03) ; barre de dossier, barre latérale et visionneuse toutes bordées (S5-02) ; carte « Micro-modification » pleine largeur. |
| G5 | 0.5 | S3-04-final.png, S2-05-apres-validation.png, M4-01-menu.png | Ensemble soigné et actuel (thème sombre cohérent, badges, barres de progression). Détails bruts : emoji mêlés aux pictogrammes ✓ ● ○ ↻, journal vide réduit à « … » et « Consommation : — » en début d'étape (S2-05), message « 30 à 90 s » affiché alors que la réponse arrive en moins de 5 s. |

## Problèmes (par impact)

1. **[majeur] L'en-tête fixe masque le titre du projet, les onglets et le titre de la SPEC** — critères A1, A5, F1 ; preuves S1-03-apres-creation.png, S2-02-reponse.png, S2-03-spec.png, M2-03-spec.png
   - Constat : Dans l'onglet Cadrage défilé, les onglets apparaissent coupés juste sous l'en-tête et le titre du projet n'est plus visible. Sur mobile, après le défilement automatique vers la SPEC, le titre « Spécification générée » est caché sous l'en-tête.
   - Suggestion : Faire défiler en laissant une marge égale à la hauteur de l'en-tête, et garder visible une barre compacte « nom du projet + statut + onglets » sous l'en-tête pendant le défilement.
2. **[majeur] Le bouton « Valider et lancer la construction » n'est pas visible quand la SPEC s'affiche** — critères A2 ; preuves S2-03-spec.png, M2-03-spec.png, S2-04-confirmation.png
   - Constat : Au moment où l'utilisateur lit la SPEC, l'action suivante du scénario critique S2 est hors de l'écran (en haut de la page). Le texte demande de cliquer sur un bouton qu'on ne voit pas.
   - Suggestion : Placer « Valider et lancer la construction » en bouton primaire au bas du bloc SPEC (et/ou dans une barre d'action fixe), à côté de « Ouvrir dans Artefacts ».
3. **[majeur] Actions du projet désalignées et onglets qui passent à la ligne sur mobile** — critères G2, E4, F2 ; preuves M3-01-echec.png, M3-04-termine.png, M2-01-cadrage.png
   - Constat : « Abandonner le projet » est décalé à droite d'un trait vertical orphelin, sous les autres boutons. Les onglets tiennent sur deux lignes, « Déploiement » se retrouve seul.
   - Suggestion : Sur mobile, empiler les actions en pleine largeur (primaire, secondaire, puis action dangereuse discrète ou dans un menu « ⋯ ») et rendre les onglets défilables horizontalement sur une seule ligne.
4. **[mineur] Jargon et unités non expliqués** — critères A4 ; preuves S4-02-projet.png, S2-05-apres-validation.png, S1-01-tableau.png
   - Constat : « Consommation : 37,2k » et « Quota… 303,6k consommés » sans unité, « Gabarit », « tentative 2 · 1 échanges », « Micro-modification en direct », étiquette « fondations ».
   - Suggestion : Afficher l'unité (« 37 200 jetons »), ajouter une courte aide au survol ou une ligne d'explication pour Gabarit et Micro-modification, et remplacer « échanges » par un libellé parlant.
5. **[mineur] « Rapport de fin » ouvre un audit de conformité sans « ce qu'il reste à faire »** — critères A4, A5 ; preuves S5-02-rapport.png
   - Constat : La carte promet « Ce qui a été construit, vérifié, et ce qu'il reste à faire », mais le document affiché est FEATURE_AUDIT.md, un tableau F1/F2 « ok ». Titre et chemin sont aussi collés dans le nom accessible (« Rapport de findocs/… »).
   - Suggestion : Aligner la description sur le contenu réel, ou compléter la vue par une section « Prochaine étape : approuver le déploiement ». Séparer visuellement et sémantiquement le titre et le chemin.
6. **[mineur] Message de fin de construction affiché deux fois** — critères A5, G2 ; preuves S3-04-final.png, S4-05-final.png, S5-02-rapport.png
   - Constat : « ✓ Construction terminée — prochaine étape : approuver le déploiement. » apparaît dans le bandeau vert et de nouveau en tête de la pipeline.
   - Suggestion : Garder le bandeau avec le bouton d'action et remplacer le titre de la pipeline par un résumé neutre (« 13/13 étapes terminées »).
7. **[mineur] Compteur de tentatives incohérent après la relance** — critères C2 ; preuves S4-02-projet.png, S4-04-apres-relance.png
   - Constat : Le journal indique « tentative 2 » avant la relance, puis « tentative 1 » juste après, ce qui laisse croire que l'historique a été remis à zéro.
   - Suggestion : Afficher un compteur qui progresse (« tentative 3 ») ou dire explicitement « nouvelle exécution, 2 tentatives précédentes ».
8. **[mineur] Durée annoncée sans rapport avec la durée réelle** — critères C1 ; preuves M2-03-spec.png
   - Constat : « ⏳ Génération de la spécification en cours (30 à 90 s)… » reste dans le fil alors que la SPEC arrive en moins de 5 s, juste au-dessus du message « Spécification générée ».
   - Suggestion : Remplacer le message d'attente par le résultat une fois la SPEC générée, et adapter l'estimation au mode démonstration.
9. **[mineur] Emoji colorés mêlés aux pictogrammes** — critères G1, G5 ; preuves S1-01-tableau.png, M4-01-menu.png, S5-02-rapport.png
   - Constat : La navigation et les boutons utilisent des emoji multicolores (🏠🐙🛠📊⚙, ⏸ orange, 📘, 📁) à côté de glyphes monochromes (✓ ● ○ ↻ ▸). Ils ajoutent des couleurs sans rôle.
   - Suggestion : Adopter un seul jeu d'icônes linéaires monochromes, dans la couleur du texte, et réserver la couleur à l'accent et aux statuts.
10. **[mineur] États vides bruts dans le journal** — critères G5 ; preuves S2-05-apres-validation.png
   - Constat : Au démarrage d'une étape, le journal n'affiche que « … » dans un grand cadre vide, avec « Consommation : — ».
   - Suggestion : Afficher un état d'attente explicite (« L'étape Architecture démarre… ») avec un indicateur animé, et masquer la consommation tant qu'il n'y a pas de donnée.
11. **[mineur] Imbrication de cadres** — critères G4 ; preuves S2-03-spec.png, S5-02-rapport.png
   - Constat : SPEC encadrée dans une carte, elle-même au-dessus d'une autre carte. Dans Artefacts, la barre de dossier, la liste et la visionneuse sont toutes bordées.
   - Suggestion : Retirer la bordure intérieure de la SPEC et distinguer les zones par l'espacement ou un léger changement de fond plutôt que par des cadres.
12. **[mineur] Textes secondaires peu contrastés** — critères F4 ; preuves S1-03-apres-creation.png, S1-01-tableau.png, S6-02-reglages-bas.png
   - Constat : « Aucun accès requis identifié pour l'instant », « Emplacement de construction libre », les horodatages et « Enregistrer la clé » sont en gris foncé sur fond quasi noir.
   - Suggestion : Éclaircir le gris secondaire jusqu'à un contraste d'au moins 4,5:1 et garder le gris foncé uniquement pour les éléments désactivés.
13. **[mineur] Cibles tactiles et textes petits sur mobile** — critères F2 ; preuves M2-01-cadrage.png, M3-03-apres-relance.png, M1-01-haut.png
   - Constat : Puces d'étape, « Envoyer », « Réserver du quota » et boutons de suggestion font moins de 44 px de haut. Plusieurs textes secondaires font environ 12 px.
   - Suggestion : Porter la hauteur minimale des cibles à 44 px sur mobile et passer le texte secondaire à 13 ou 14 px.
14. **[mineur] Options des réglages avancés sans liste nommée** — critères F5 ; preuves S6-02-reglages-bas.png, M4-02-reglages.png
   - Constat : Dans « Réglages avancés » replié, l'arbre d'accessibilité expose environ 60 options opus/sonnet/haiku sans liste déroulante parente nommée, plus des éléments génériques vides.
   - Suggestion : Donner à chaque liste de modèle par étape un libellé visible et associé (« Modèle — Architecture »), et sortir du rendu accessible le contenu replié.
15. **[mineur] Anglicismes dans l'interface** — critères E3 ; preuves S2-03-spec.png, S5-03-spec.png
   - Constat : Titre « SPEC — Projet simulé », « stack », noms de modèles opus/sonnet/haiku sans traduction, au milieu d'une interface en français.
   - Suggestion : Titrer « Spécification — … », remplacer « stack » par « technologies », et présenter les modèles avec un libellé français (« Opus — le plus capable »).
