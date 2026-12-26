# Rapport du juge — 2026-12-26-iter12

**Score : 78.4 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 12.6 |
| Nombre d'actions | 12 | 10.5 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 11.38 |
| Cohérence | 12 | 7.5 |
| Mobile et accessibilité | 13 | 10.4 |
| Qualité visuelle | 15 | 9.0 |

## Comparatif avec 2026-12-26-iter11 (hors score)

**3 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] S4 — « Étape en cours » affiché pour une étape échouée** ; avant S4-02-vue-projet.png, M3-01-echec.png → après S4-02-vue-projet.png, M3-01-echec.png
   - Constat : Avant, l'en-tête affichait seulement « Mise en place du projet ». Après, il affiche « Étape en cours : Mise en place du projet » alors que le badge dit « Échec » et que la progression indique « — échouée ».
   - Suggestion : En état d'échec, afficher « Étape échouée : … » ou masquer le préfixe « en cours ».
2. **[RÉGRESSION mineur] S3 — « Petite modification rapide » n'apparaît plus en haut de l'onglet Construction** ; avant S3-02-implementation.png, S3-04-final.png, S4-02-vue-projet.png, M3-01-echec.png → après S3-02-implementation.png, S3-03-final.png, S4-02-vue-projet.png, M3-01-echec.png
   - Constat : Avant, la carte était visible en haut de l'onglet Construction, pendant la construction, en échec et à la fin. Après, elle ne figure sur aucune de ces captures. Le journal dit qu'elle réapparaît à la fin, mais hors du premier écran.
   - Suggestion : Si c'est volontaire pendant la construction ou en échec, la garder bien visible à l'état final, par exemple près de « Demander une amélioration ».
3. **[RÉGRESSION mineur] S3 — Le journal de construction montre moins d'activité, avec un libellé en double** ; avant S3-02-implementation.png → après S3-02-implementation.png
   - Constat : Avant, pendant la construction, le Journal montrait au moins une ligne (« Analyse de la consigne »). Après, le panneau est vide pendant l'audit et l'étiquette indique « Audit de conformité audit · en cours », avec le mot répété. Le testeur note qu'à chaque relevé, seul le message de démarrage apparaissait.
   - Suggestion : Supprimer le suffixe technique répété dans l'étiquette et afficher au moins le message de démarrage dans le panneau plutôt qu'un cadre vide.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | apres | Même parcours ; le tableau de bord montre « À traiter » en premier (quota réduit à une ligne de résumé) et l'en-tête projet ajoute le libellé « Dossier : ». |
| S2 | apres | Même parcours et même confirmation ; la SPEC a des intertitres plus lisibles et le message d'état précise qu'on peut l'ajuster par le chat puis la régénérer. |
| S3 | apres | L'en-tête indique « Étape en cours : … » et les tâches sont expliquées ; petit bémol : le panneau Journal reste presque vide pendant la construction. |
| S4 | egal | Même alerte claire, même bouton de relance, même fin ; l'en-tête « Étape en cours » sur une étape échouée introduit une légère incohérence. |
| S5 | egal | Écrans Livrables et Déploiement pratiquement identiques ; l'action supplémentaire (onglet Construction pour les tâches) est un choix du testeur. |
| S6 | egal | Page identique ; seule l'aide de « Tâches en parallèle » est reformulée (« taille du projet » au lieu de « gabarit »), un peu plus claire. |
| M1 | egal | Même ordre et mêmes cartes ; le bandeau de démo est plus long sur 2 lignes, ce qui décale le contenu d'environ 18 px sans perte. |
| M2 | apres | Les 5 onglets tiennent sans débordement ni chevron masqué, et le menu d'actions a un libellé ; la SPEC commence un peu plus bas mais reste visible sans défiler. |
| M3 | apres | Même alerte et même bouton de relance, avec des onglets entièrement visibles et un écran d'échec moins chargé. |
| M4 | egal | Même menu, même fil d'Ariane, 3 actions dans les deux cas. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S4-02-vue-projet.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet, Réglages). Les pages projet ont un lien « Tableau de bord » et les réglages un fil d'Ariane. Sur desktop, la navigation surligne la page active. |
| A2 | 0.5 | S1-01-dashboard.png, S2-03-spec.png, S4-03-cause.png, M2-03-spec.png | Sur desktop, une seule action violette domine à chaque fois : Nouveau projet, Générer, Valider et lancer, Relancer, Voir le déploiement, Approuver, Enregistrer. Exception notable sur mobile après la génération de la spécification (M2-03) : aucune action principale à l'écran, « Valider et lancer la construction » est hors champ et la page ne défile pas toute seule. |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, M4-03-retour-tableau.png | Statuts en langage clair : Cadrage, Spécification prête, Construction, Échec, Attente déploiement. Aucun code interne visible. À noter tout de même, dans le journal d'échec, la mention « arrêt inattendu de l'IA » qui contredit la cause affichée (voir problèmes). |
| A4 | 0.5 | S1-02-formulaire.png, S6-01-reglages-haut.png, M1-02-defile.png | Vocabulaire globalement expliqué : les jetons sont définis, Opus/Sonnet/Haiku décrits, « fondations » expliqué. Restent du jargon non expliqué : dans la création de projet, « Modèle : force les étapes sans réglage dédié », et « MVP » dans les réglages alors que l'interface dit « Produit minimal » partout ailleurs. |
| A5 | 0.5 | S1-01-dashboard.png, S4-02-vue-projet.png, M2-02-saisie.png, M2-03-spec.png | Sur desktop, la densité est raisonnable et les regroupements sont clairs (cartes, onglets, bandeaux). Sur mobile, la zone de saisie fixée en bas (champ, deux boutons, texte d'aide, environ 290 px) cache les questions de l'assistant pendant qu'on y répond (M2-02). |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | 4 actions selon le journal : Nouveau projet, titre, description, Créer et démarrer le cadrage. |
| B2 | 0.5 | S2-01-cadrage.png, S2-02-reponse.png, S2-03-spec.png, S2-04-validation.png, S2-05-apres-validation.png | Le journal compte 7 actions (limite : 6). Ses deux premières entrées, « ouverture du projet depuis le tableau de bord » et « clic sur la carte », semblent décrire le même geste ; la liste des étapes n'en détaille que 6. Le décompte est ambigu, d'où 0.5. Sur desktop, le testeur a fait Envoyer puis Générer séparément, et la validation demande une confirmation de plus. |
| B3 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, S4-04-apres-relance.png | 3 actions en comptant le retour au tableau de bord. Sur mobile (M3), « Détails techniques » était facultatif. |
| B4 | 1 | S2-04-validation.png, M4-03-retour-tableau.png | Aucune impasse ni retour arrière dans les deux journaux. La seule hésitation (S2) vient de l'outil du testeur, qui ne voyait pas la boîte de dialogue dans son relevé ; à l'écran, elle est bien visible. |
| C1 | 1 | S2-04-validation.png, S4-04-apres-relance.png, S6-03-enregistre.png | Chaque action a un retour visible : « Chargement… », « Génération en cours… », boîte de dialogue, bandeau « Relance prise en compte », « Réglages enregistrés à 15:17 », bouton Créer désactivé avec un texte d'aide. |
| C2 | 1 | S3-01-construction.png, S3-02-implementation.png, S4-04-apres-relance.png, M3-03-apres-relance.png | Étape x/13, nom de l'étape, pourcentage, barre de progression, étapes terminées / en cours / à venir et avancement des tâches : tout est visible sans ouvrir les logs. En revanche, le journal reste presque vide pendant chaque étape. |
| C3 | 1 | S4-01-liste-echec.png, S4-05-final.png, S3-03-final.png | Échec en rouge (badge, barre, texte), Attente déploiement en vert (badge, barre à 100 %, bandeau vert). L'état « déployé / terminé » n'apparaît sur aucune capture. |
| C4 | 1 | S1-01-dashboard.png, M1-01-haut.png, M4-03-retour-tableau.png | Section « À traiter (n) » triée par urgence, et chaque carte indique l'action attendue : À relancer, Déploiement à approuver, Ta réponse est attendue, Spécification à valider. |
| C5 | 1 | S3-01-construction.png, S3-02-implementation.png, S3-03-final.png | La progression et le passage à « Attente déploiement » se font en direct, sans recharger la page. Le testeur n'a rechargé qu'une fois, en S6, pour vérifier l'enregistrement. |
| D1 | 1 | S4-03-cause.png, M3-01-echec.png | Phrase claire avant tout log : « L'étape Mise en place du projet a échoué / 3 tests ne passent pas ». Les détails techniques sont repliés. Le journal ajoute cependant une cause contradictoire, « arrêt inattendu de l'IA ». |
| D2 | 1 | S4-03-cause.png, M3-02-cause.png | Le bouton « Relancer l'étape échouée » est dans le bandeau d'erreur. La consigne propose aussi « Demander une amélioration ». |
| D3 | 0.5 | S2-04-validation.png | non_observe en partie : le lancement de la construction, irréversible, demande bien une confirmation. L'approbation du déploiement, « Tout suspendre » et les éventuelles suppressions sous « Autres actions » n'ont pas été déclenchés. |
| D4 | 1 | S1-02-formulaire.png, S2-01-cadrage.png, S6-02-reglages-bas.png | Créer est désactivé avec un texte d'aide tant que les champs sont vides. Envoyer est désactivé si le message est vide. « Envoyer un test » et « Enregistrer la clé » sont désactivés avec une explication. Aucune saisie numérique invalide n'a été testée. |
| E1 | 0.5 | S2-01-cadrage.png, M2-01-cadrage.png, M2-02-saisie.png | Libellés globalement stables. Exception : le même menu s'appelle « Autres actions » sur desktop et « Actions » sur mobile, avec en plus un style différent (bouton à contour sur mobile). |
| E2 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, M4-03-retour-tableau.png, M2-03-spec.png | Échec en rouge, Attente déploiement en vert, Cadrage et Spécification prête en bleu, Construction en violet : identiques entre la liste et la vue projet, sur desktop comme sur mobile. |
| E3 | 0.5 | S6-01-reglages-haut.png, S5-02-livrables.png | Interface en français presque partout. Exceptions : « MVP » dans les réglages (alors que l'interface dit « Produit minimal »), statut « ok » dans le rapport de fin, noms de documents en anglais (FEATURE_AUDIT.md, PROGRESS.md) mis en avant dans les livrables. |
| E4 | 0.5 | S4-02-vue-projet.png, M3-01-echec.png, S1-02-formulaire.png, S2-05-apres-validation.png | Boutons, cartes, onglets et badges suivent un système cohérent. Écarts : bouton « Actions » à contour sur mobile, seul de ce style ; listes déroulantes natives ; case « Afficher les détails techniques » sans style, différente des cases des réglages. |
| F1 | 1 | M1-01-haut.png, M3-03-apres-relance.png, M4-02-reglages.png | Pas de défilement horizontal (vérifié par le testeur). Les onglets tiennent dans les 390 px. Le recouvrement par la zone de saisie relève de A5. |
| F2 | 0.5 | M4-01-menu.png, M3-01-echec.png, M2-01-cadrage.png | Boutons principaux et entrées du menu à environ 44–48 px, texte lisible. En revanche, les liens « Tableau de bord » (retour) et « Détails techniques » sont de petites cibles texte d'environ 20 px de haut. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | M4 réussi en 3 actions : Menu, Réglages, retour par le fil d'Ariane. |
| F4 | 0.5 | S3-03-final.png, S1-01-dashboard.png, S2-05-apres-validation.png | Texte principal bien contrasté. Plusieurs métadonnées en gris foncé sur fond très sombre semblent sous le seuil de lisibilité : durées « 1s », « automatique », « attend T01 », « remise à zéro à 17:13 », cases désactivées. Estimation visuelle, aucune mesure. |
| F5 | 1 | S5-01-vue-projet.png, M4-02-reglages.png | Aucun contrôle sans libellé selon les deux journaux. Seul un élément générique vide, sans rôle, précède le champ de consignes de déploiement (e1490) ; ce n'est pas un contrôle. |
| G1 | 0.5 | S1-01-dashboard.png, S6-01-reglages-haut.png, S4-05-final.png | Meilleur : Réglages (neutres + violet seul). Pire : tableau de bord, avec bordure orange sur toutes les cartes, liens d'action jaunes, badges et barres rouges, verts et bleus, bouton violet et identifiants à teinte violette. Les accents se font concurrence, et l'orange « à traiter » s'applique aussi à la carte en échec. |
| G2 | 0.5 | S1-01-dashboard.png, S4-02-vue-projet.png, S2-05-apres-validation.png | Rythme régulier dans l'ensemble (grille du tableau de bord, marges des cartes). Zones irrégulières : cartes de même hauteur avec beaucoup de vide (Carnet de recettes), puces d'étapes qui passent à la ligne de façon inégale, grand cadre de journal vide (environ 290 px), « Étape en cours » qui passe seul à la ligne dans l'en-tête en état d'échec (S4-02), guillemet « » » isolé en début de ligne dans la description des tâches. |
| G3 | 0.5 | S1-01-dashboard.png, S2-03-spec.png, S5-02-livrables.png | Hiérarchie lisible et police à chasse fixe bien employée pour les identifiants et chemins. Mais titres de section (« À traiter », « Constructions actives ») et titres de cartes ont presque la même taille et la même graisse. « Spécification générée » et « Spécification — Projet simulé » sont au même niveau visuel. |
| G4 | 1 | S2-04-validation.png, S5-02-livrables.png, S4-03-cause.png | Trois niveaux de surface discrets : fond, carte, élément actif. Bordures rares, voile de la boîte de dialogue efficace, bandeaux d'alerte et de succès bien teintés sans dureté. |
| G5 | 0.5 | S1-02-formulaire.png, S2-05-apres-validation.png, S4-04-apres-relance.png, M2-03-spec.png | Pictogrammes au trait homogènes, états vides rédigés : soigné dans l'ensemble. Détails bruts : listes déroulantes natives (flèche du système), case « détails techniques » sans style, caractères ● ✓ ✗ utilisés comme icônes dans le journal, cadre de journal presque vide pendant les étapes. |

## Problèmes (par impact)

1. **[majeur] Mobile : l'action « Valider et lancer la construction » est hors champ après la génération de la spécification** — critères A2, A5 ; preuves M2-03-spec.png
   - Constat : Une fois la spécification générée, la page reste en haut. On voit le titre et le début de la spécification, mais aucun bouton d'action. « Valider et lancer la construction » se trouve plus bas, après la spécification et la conversation.
   - Suggestion : Sur mobile, garder une barre d'action fixe en bas avec « Valider et lancer la construction » dès que le statut passe à « Spécification prête ». Ou bien ajouter ce bouton juste sous le message vert « La spécification est prête… ».
2. **[majeur] Mobile : la zone de saisie cache les questions auxquelles on répond** — critères A5, F1 ; preuves M2-02-saisie.png, M2-01-cadrage.png
   - Constat : Pendant la saisie, le bloc fixé en bas (champ, Envoyer, Envoyer et générer, texte d'aide de 4 lignes) occupe environ un tiers de l'écran. Il recouvre le message de l'assistant à partir de « Quelques questions pour cadrer le projet : ».
   - Suggestion : Réduire ce bloc pendant la saisie : masquer le texte d'aide ou le remplacer par une icône d'info, mettre les deux boutons sur une seule ligne. Ou faire défiler la conversation pour que la dernière question reste visible au-dessus du champ.
3. **[majeur] Messages contradictoires autour de l'échec et de la relance** — critères A3, D1, C1 ; preuves S4-02-vue-projet.png, S4-04-apres-relance.png, M3-03-apres-relance.png
   - Constat : Le bandeau indique « 3 tests ne passent pas », mais le journal de l'étape dit « arrêt inattendu de l'IA ». En état d'échec, l'en-tête affiche « Étape en cours : Mise en place du projet ». Après la relance, le bandeau « l'étape Mise en place du projet repart » reste affiché alors que l'étape 6 est déjà en cours, et le journal montre encore « ✗ 3 tests ne passent pas ».
   - Suggestion : Donner une seule cause partout. En échec, remplacer « Étape en cours » par « Étape échouée ». Après la relance, faire évoluer ou disparaître le bandeau quand l'étape relancée réussit (« Mise en place du projet : réussie à la 2e tentative ») et marquer l'ancienne ligne ✗ comme « tentative 1 ».
4. **[majeur] Parcours S2 au-dessus de la limite selon le journal (7 actions annoncées)** — critères B2 ; preuves S2-02-reponse.png, S2-03-spec.png, S2-04-validation.png
   - Constat : Sur desktop, le testeur a répondu puis cliqué Envoyer, puis Générer la spécification, puis Valider, puis confirmé avec Lancer. Le bouton combiné « Envoyer et générer la spécification » n'apparaît que sur la capture mobile (M2-02) ; aucune capture desktop ne montre l'état « texte saisi ».
   - Suggestion : Rendre « Envoyer et générer la spécification » bien visible sur desktop dès qu'un texte est saisi, comme bouton principal. Garder la confirmation de lancement, déjà justifiée par le figement de la spécification.
5. **[mineur] Jargon et anglicismes restants** — critères A4, E3 ; preuves S1-02-formulaire.png, S6-01-reglages-haut.png, S5-02-livrables.png
   - Constat : Dans le formulaire de création, le champ « Modèle » est expliqué par « force les étapes sans réglage dédié (voir Réglages → Modèle par étape) ». Les réglages écrivent « MVP » au lieu de « Produit minimal ». Le rapport de fin affiche « ok ».
   - Suggestion : Réécrire l'aide : « Modèle d'IA utilisé pour ce projet (sinon : celui des réglages) ». Remplacer « MVP » par « produit minimal » et « ok » par « Validée » accompagné d'une coche verte.
6. **[mineur] Tableau de bord : trop d'accents de couleur** — critères G1, C3 ; preuves S1-01-dashboard.png, M1-01-haut.png
   - Constat : Toutes les cartes « À traiter » ont une bordure gauche orange, y compris celle en échec. À cela s'ajoutent liens d'action jaunes, badges et barres rouges, verts et bleus, bouton violet et identifiants à teinte violette. L'œil ne sait plus quelle couleur porte l'information.
   - Suggestion : Supprimer la bordure orange commune, puisque la section « À traiter » suffit, ou la teinter selon le statut (rouge pour un échec). Afficher les liens d'action dans la couleur du texte ou de l'accent principal plutôt qu'en jaune, et les identifiants en gris neutre.
7. **[mineur] Journal presque vide pendant la construction** — critères C2, G2 ; preuves S3-01-construction.png, S2-05-apres-validation.png
   - Constat : À chaque relevé, le grand cadre « Journal » (environ 290 px) n'affichait que « L'étape … démarre — le journal s'affichera ici… ».
   - Suggestion : Réduire la hauteur du cadre tant qu'il est vide, ou y afficher un résumé des étapes terminées (« Architecture terminée en 1 s ») pour qu'il soit utile dès le départ.
8. **[mineur] Hiérarchie typographique peu marquée** — critères G3 ; preuves S1-01-dashboard.png, S2-03-spec.png
   - Constat : Titres de section et titres de cartes ont presque la même taille, toujours en graisse normale. « Spécification générée » et « Spécification — Projet simulé » sont au même niveau visuel.
   - Suggestion : Fixer 3 niveaux nets : titre de page, titre de section en semi-gras légèrement plus grand, titre de carte. Supprimer le titre doublon de la spécification.
9. **[mineur] Détails de finition bruts** — critères G5, E4 ; preuves S1-02-formulaire.png, S2-05-apres-validation.png, S4-04-apres-relance.png, M3-01-echec.png
   - Constat : Listes déroulantes natives (flèche du système), case « Afficher les détails techniques » sans style, caractères ● ✓ ✗ utilisés comme icônes dans le journal, bouton « Actions » à contour sur mobile alors que les autres boutons secondaires sont pleins.
   - Suggestion : Donner aux listes déroulantes et cases à cocher le style des champs des réglages. Remplacer ● ✓ ✗ par les pictogrammes déjà utilisés dans la liste des étapes. Aligner le bouton « Actions » mobile sur le style secondaire plein.
10. **[mineur] Petites cibles tactiles sur mobile** — critères F2 ; preuves M3-01-echec.png, M2-01-cadrage.png
   - Constat : Le lien de retour « Tableau de bord » et le lien « Détails techniques » sont de simples lignes de texte d'environ 20 px de haut.
   - Suggestion : Agrandir leur zone cliquable à 44 px de haut, en gardant le même rendu visuel.
11. **[mineur] Métadonnées secondaires peu contrastées** — critères F4 ; preuves S3-03-final.png, S2-05-apres-validation.png, S1-01-dashboard.png
   - Constat : Durées « 1s », « automatique », « attend T01 », « remise à zéro à 17:13 » et compteurs sont en gris foncé sur fond quasi noir.
   - Suggestion : Éclaircir le gris secondaire pour atteindre au moins un contraste de 4,5:1, et garder le gris le plus sombre pour les éléments désactivés.
12. **[mineur] Même menu nommé différemment selon l'écran** — critères E1 ; preuves S2-01-cadrage.png, M2-01-cadrage.png
   - Constat : « Autres actions » sur desktop, « Actions » sur mobile.
   - Suggestion : Utiliser un seul libellé, par exemple « Autres actions », sur toutes les tailles d'écran.
