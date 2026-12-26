# Rapport du juge — 2026-12-26-iter14

**Score : 87.7 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 16.2 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 15.3 |
| Gestion d'erreurs | 13 | 13.0 |
| Cohérence | 12 | 9.0 |
| Mobile et accessibilité | 13 | 11.7 |
| Qualité visuelle | 15 | 10.5 |

## Comparatif avec 2026-12-26-iter13 (hors score)

**3 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] S2 — Message de l'assistant contradictoire depuis la génération automatique de la SPEC** ; avant S2-02-reponse.png, S2-03-spec.png → après S2-02-reponse.png, S2-03-spec.png, M2-03-spec.png
   - Constat : Avant, le message « clique sur Générer la spécification quand tu veux » était juste, car le bouton existait. Après, la SPEC est déjà générée et le bouton s'appelle « Régénérer la spécification », mais le message est resté le même. Le testeur a noté cette incohérence sur desktop et sur mobile.
   - Suggestion : Quand la SPEC est générée automatiquement, adapter la réponse de l'assistant (par exemple : « J'ai rédigé la spécification, elle s'affiche en haut : relis-la puis valide-la »).
2. **[RÉGRESSION mineur] M2 — Sur mobile, la SPEC générée n'est plus visible sans remonter la page** ; avant M2-04-spec.png → après M2-03-spec.png
   - Constat : Avant, après le clic sur « Générer », le haut de l'onglet était affiché et « Objectif » se trouvait à y = 613 px, donc visible. Après, la génération se déclenche depuis la zone de saisie en bas : l'écran reste sur la conversation et il faut remonter pour voir la SPEC (relevé par le testeur).
   - Suggestion : Une fois la SPEC générée, faire défiler jusqu'au bloc « Spécification générée » ou afficher un lien « Voir la spécification ↑ » près de la zone de saisie.
3. **[RÉGRESSION mineur] M3 — Titre du projet coupé sur deux lignes dans l'en-tête mobile** ; avant M3-03-relance.png → après M3-03-apres-relance.png
   - Constat : Avant, « Convertisseur echec » tenait sur une ligne sous le lien « Tableau de bord ». Après, le lien est devenu un bouton et le titre passe sur deux lignes (« Convertisseur / echec »), ce qui alourdit l'en-tête.
   - Suggestion : Donner toute la largeur au titre sur mobile, en plaçant « Autres actions » sur la ligne du fil d'Ariane et non à côté du titre.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même formulaire et même cadrage initial ; seule différence, les cartes « À traiter » du tableau de bord sont mieux mises en avant (bordure et action en jaune). |
| S2 | apres | La SPEC se génère dès l'envoi de la réponse, sans clic sur « Générer la spécification » (5 actions contre 7) ; en revanche, le message de l'assistant contredit désormais l'écran. |
| S3 | egal | Même vue Construction : étape n/13, pourcentage, liste des étapes et bandeau de fin identiques ; les instants intermédiaires sont simplement mieux échantillonnés après. |
| S4 | apres | Après la relance, un bandeau « Relance prise en compte : l'étape … repart. » confirme l'action, alors qu'avant aucun retour explicite ne s'affichait. |
| S5 | egal | Mêmes onglets Livrables et Déploiement et même rapport de fin ; l'écart d'actions vient seulement de l'onglet Construction que le testeur n'a pas revisité. |
| S6 | egal | Page et confirmation « Réglages enregistrés à … » identiques ; après enregistrement, le bouton repasse en style neutre, ce qui est cohérent puisqu'il n'y a plus rien à enregistrer. |
| M1 | apres | Même contenu, mais les cartes qui demandent une action se repèrent plus vite grâce à la bordure et à l'appel à l'action jaunes. |
| M2 | apres | Une action de moins grâce à la génération automatique ; mais la SPEC apparaît au-dessus de la conversation, hors de l'écran, et le message de l'assistant est contradictoire. |
| M3 | apres | Le bandeau de confirmation de relance apparaît aussi sur mobile ; petit défaut : le titre du projet passe maintenant sur deux lignes. |
| M4 | egal | Même chemin Menu → Réglages → fil d'Ariane, en 3 actions dans les deux versions. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-01-cadrage.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet + badge de statut, Réglages) et un fil d'Ariane ou un lien « Tableau de bord » ; l'onglet actif est souligné. |
| A2 | 1 | S1-01-dashboard.png, S1-03-apres-creation.png, S2-03-spec.png, S4-02-vue-projet.png, S5-04-deploiement.png | Une seule action violette par écran : Nouveau projet, Générer la spécification, Valider et lancer la construction, Relancer l'étape échouée, Voir le déploiement, Approuver le déploiement. Sur mobile, le journal M2 signale un doublon « Valider et lancer la construction » (bloc SPEC + barre du bas), que les captures ne montrent pas en même temps. |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-vue-projet.png, M4-03-retour.png | Statuts en clair : Cadrage, Spécification prête, Construction, Échec, Attente déploiement. Aucun code interne visible. |
| A4 | 1 | S1-01-dashboard.png, S3-02-construction.png, S6-01-reglages-haut.png | Les termes techniques sont expliqués sur place (jetons, fondations, taille du projet, chaque réglage). Restent des points mineurs : slug en police à chasse fixe sous chaque titre, compteur « 1 relance » avant toute relance de l'utilisateur (expliqué par une infobulle). |
| A5 | 0.5 | S1-01-dashboard.png, S4-02-vue-projet.png, M2-01-cadrage.png, M2-03-spec.png | Bons regroupements sur desktop. Sur mobile, l'en-tête du projet est tassé (boutons au-dessus du titre, titre coupé sur deux lignes à mi-largeur) et la SPEC apparaît au-dessus de la conversation, hors de l'écran après l'envoi. |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | Nouveau projet, titre, description, Créer et démarrer le cadrage : 4 actions jusqu'au cadrage. Le journal en compte 5 parce qu'il inclut le retour au tableau de bord pour vérifier. |
| B2 | 1 | S2-01-cadrage.png, S2-03-spec.png, S2-04-confirmation.png, S2-05-apres-validation.png | 5 actions (journal desktop), sous le plafond de 6. |
| B3 | 1 | S4-01-liste-echec.png, S4-03-cause.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord sur desktop. Sur mobile, l'ouverture de « Détails techniques » était facultative. |
| B4 | 1 | M3-01-echec.png, S4-05-final.png | Aucune impasse. Le seul « retour arrière » du journal (M3) est le passage d'un projet à l'autre entre deux scénarios, pas une correction d'erreur de parcours. |
| C1 | 0.5 | S2-02-reponse.png, S2-04-confirmation.png, S4-04-apres-relance.png, S6-03-apres-modif.png | Retour immédiat dans la plupart des cas : Chargement…, Relance prise en compte, Réglages enregistrés à 20:50. Exception : juste après le clic sur « Valider et lancer la construction », le premier instantané ne montrait pas encore la boîte de confirmation (journal S2). |
| C2 | 1 | S2-05-apres-validation.png, S3-02-construction.png, S3-04-final.png, M3-03-apres-relance.png | Étape X/13, pourcentage, liste des étapes terminées / en cours / à venir, tâche courante, « Étape en cours » dans l'en-tête, sans ouvrir les logs. |
| C3 | 1 | S4-02-vue-projet.png, S3-04-final.png, S1-01-dashboard.png | Échec : badge, barre et alerte rouges. Prêt à déployer : badge vert et bandeau vert « Construction terminée ». L'état « déployé » n'a pas été atteint (déploiement non approuvé). |
| C4 | 1 | S1-01-dashboard.png, M1-01-haut.png, M4-03-retour.png | Section « À traiter (n) » triée par urgence, avec l'action attendue sur chaque carte (À relancer, Déploiement à approuver, Ta réponse est attendue, Spécification à valider). |
| C5 | 1 | S3-02-construction.png, S3-04-final.png, M4-03-retour.png | La pipeline avance seule à l'écran et le tableau de bord mobile reflète les nouveaux statuts et le quota sans rechargement. |
| D1 | 1 | S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas » apparaît avant les détails techniques, qui sont repliés. |
| D2 | 1 | S4-03-cause.png, M3-01-echec.png | « Relancer l'étape échouée » est dans l'alerte elle-même, avec un conseil si l'erreur revient. |
| D3 | 1 | S2-04-confirmation.png | Le lancement de la construction (spécification figée) demande confirmation, avec le focus sur « Revenir ». Approbation du déploiement, Tout suspendre et suppression non testés. |
| D4 | 1 | S1-02-formulaire.png, S1-03-apres-creation.png, S6-02-reglages-bas.png | Bouton de création désactivé avec un message explicatif, Envoyer désactivé si le champ est vide, « Envoyer un test » et « Enregistrer la clé » désactivés avec leur raison. |
| E1 | 0.5 | S2-02-reponse.png, M2-02-saisie.png, M2-03-spec.png | La même action change de nom : « Générer la spécification », « Envoyer et générer la spécification » (mobile, une fois du texte saisi), « Régénérer ». L'assistant renvoie vers « Générer la spécification » alors que ce bouton a disparu. |
| E2 | 1 | S1-01-dashboard.png, S4-02-vue-projet.png, S5-02-livrables.png, M4-03-retour.png | Échec en rouge, Attente déploiement en vert, Cadrage et Spécification prête en bleu, Construction en violet, identiques entre liste et vue projet. |
| E3 | 1 | S5-02-livrables.png, S6-02-reglages-bas.png | Interface en français. Seuls « ok » dans le rapport, des noms de fichiers et des noms de services (Context7, Exa, Opus) restent en anglais, ce qui est acceptable. |
| E4 | 0.5 | S2-01-cadrage.png, M2-01-cadrage.png, M4-02-reglages.png, S6-01-reglages-haut.png | Boutons, cartes et onglets homogènes. Le retour au tableau de bord prend trois styles (lien simple sur desktop, bouton gris dans la page projet mobile, élément de fil d'Ariane surligné dans les réglages mobile), et les cases à cocher natives des réglages tranchent avec le reste. |
| F1 | 1 | M1-01-haut.png, M1-02-defile.png, M3-01-echec.png | Pas de débordement horizontal (scrollWidth 390, journal M1). Les onglets tiennent dans la largeur. |
| F2 | 0.5 | M2-01-cadrage.png, M3-01-echec.png, M4-01-menu.png | Boutons principaux et entrées du menu confortables (~44 px). Les onglets mobiles sont serrés en petit corps, et le lien souligné « Consommation » est une cible étroite. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour.png | Menu → Réglages → fil d'Ariane → Tableau de bord, sans le bouton précédent du navigateur. |
| F4 | 1 | S1-01-dashboard.png, S6-01-reglages-haut.png, M1-02-defile.png | Texte secondaire gris clair sur fond quasi noir, lisible. Seuls les éléments désactivés sont pâles, comme attendu. |
| F5 | 1 | M2-01-cadrage.png, M4-02-reglages.png | Aucun contrôle interactif sans nom. Les deux `status` vides relevés en mobile (e138, e435) sont des zones d'annonce, pas des contrôles. |
| G1 | 1 | S1-01-dashboard.png, S4-02-vue-projet.png, S3-04-final.png | Neutres sombres, un accent violet pour les actions, couleurs de statut avec un rôle stable (ambre = action attendue, rouge = échec, vert = terminé). Point le moins net : la carte en échec combine bordure ambre et textes rouges. |
| G2 | 0.5 | S2-05-apres-validation.png, M2-01-cadrage.png, M3-01-echec.png, S1-01-dashboard.png | Rythme régulier sur desktop (meilleure : S1-01). En-tête de projet mobile tassé, boutons collés au titre (pire : M2-01). Pastilles d'étapes en retour à la ligne irrégulier, grand vide sous le journal en S2-05. |
| G3 | 0.5 | S2-03-spec.png, S5-02-livrables.png, M2-01-cadrage.png | Hiérarchie lisible, mais presque tout est en graisse normale. Les titres de section (« Spécification générée ») et les sous-titres de contenu (« Objectif ») ont la même taille. Le slug en chasse fixe sur chaque carte ajoute un niveau inutile, et le titre de projet mobile est surdimensionné et coupé. |
| G4 | 1 | S2-03-spec.png, S4-02-vue-projet.png, S6-01-reglages-haut.png | Trois niveaux de surface nets (fond, carte, élément actif ou bloc imbriqué), bordures discrètes, alertes colorées bien détachées, sans morcellement. |
| G5 | 0.5 | S1-01-dashboard.png, S6-02-reglages-bas.png, M3-01-echec.png | Icônes au trait homogènes, états vides et chargement traités. Détails bruts : cases à cocher natives grises dans les réglages, en-tête de projet mobile peu fini, vide important sous le journal. |

## Problèmes (par impact)

1. **[majeur] L'assistant renvoie vers un bouton qui a disparu, et la génération de la SPEC part sans demande explicite** — critères E1, A4 ; preuves S2-02-reponse.png, M2-02-saisie.png, M2-03-spec.png
   - Constat : Après « Envoyer », la SPEC est générée automatiquement. Pourtant l'assistant écrit « clique sur Générer la spécification quand tu veux », alors que le bouton est devenu « Régénérer la spécification ». Sur mobile, le même bouton s'appelle « Envoyer et générer la spécification » dès qu'on tape du texte.
   - Suggestion : Aligner le message de l'assistant sur ce qui vient de se passer (« La spécification est prête ci-dessus : relis-la puis valide »). Garder un seul libellé stable pour l'action de génération, et annoncer avant l'envoi que la réponse déclenchera la génération.
2. **[majeur] Sur mobile, la SPEC générée apparaît hors de l'écran, au-dessus de la conversation** — critères A5, C1 ; preuves M2-03-spec.png, M2-02-saisie.png
   - Constat : Après l'envoi, l'utilisateur reste en bas de la conversation. La spécification est insérée tout en haut de l'onglet et il faut remonter pour la voir (journal M2).
   - Suggestion : Faire défiler automatiquement jusqu'à la SPEC une fois générée, ou afficher dans la conversation une carte « Spécification prête : voir » qui y mène.
3. **[majeur] Pas de retour visible immédiat au clic sur « Valider et lancer la construction »** — critères C1 ; preuves S2-04-confirmation.png, S2-03-spec.png
   - Constat : Juste après le clic, le premier instantané ne montrait aucune boîte de confirmation. Le testeur a dû la chercher dans l'arbre d'accessibilité.
   - Suggestion : Ouvrir la boîte de confirmation instantanément, avec son titre annoncé, ou marquer le bouton comme pressé ou en chargement dès le clic.
4. **[mineur] En-tête de projet tassé sur mobile** — critères A5, G2, G3 ; preuves M2-01-cadrage.png, M3-01-echec.png, M4-01-menu.png
   - Constat : « Tableau de bord » et « Autres actions » sont collés au-dessus du titre. Le titre passe sur deux lignes à mi-largeur (« Carnet de / recettes ») alors que la place existe.
   - Suggestion : Sur mobile, mettre le lien de retour seul sur une ligne, le titre en pleine largeur avec une taille réduite, et « Autres actions » en icône à droite du titre.
5. **[mineur] Bouton « Valider et lancer la construction » affiché deux fois sur mobile** — critères A2 ; preuves M2-03-spec.png, S2-03-spec.png
   - Constat : Sur mobile, le bloc SPEC et la barre du bas affichent tous deux l'action principale (journal M2). Sur desktop, seul le bas l'affiche.
   - Suggestion : Ne garder qu'une seule occurrence de l'action principale, avec le même placement sur desktop et sur mobile.
6. **[mineur] Compteur de relances déjà à 1 avant toute relance de l'utilisateur** — critères A4 ; preuves S4-02-vue-projet.png, M3-01-echec.png
   - Constat : Le journal de l'étape affiche « 1 relance » avant que l'utilisateur ait relancé. L'explication n'existe que dans une infobulle.
   - Suggestion : Distinguer « 1 relance automatique » des relances de l'utilisateur directement dans le libellé.
7. **[mineur] Cases à cocher natives dans les réglages** — critères G5, E4 ; preuves S6-01-reglages-haut.png, S6-02-reglages-bas.png
   - Constat : Les cases (Reprise automatique, Context7, Exa…) sont des carrés natifs gris ou violets, d'un style différent des autres contrôles soignés.
   - Suggestion : Utiliser des interrupteurs ou des cases stylés dans le système visuel (même rayon, même accent, même état désactivé).
8. **[mineur] Onglets du projet serrés sur mobile** — critères F2 ; preuves M2-01-cadrage.png, M3-01-echec.png
   - Constat : Les cinq onglets tiennent de justesse sur 390 px, en petit corps et très rapprochés. « Déploiement » touche le bord de l'écran.
   - Suggestion : Rendre la barre d'onglets défilable avec une marge de fin visible, ou réduire les onglets secondaires à un menu, avec des cibles de 44 px.
9. **[mineur] Trois styles différents pour le retour au tableau de bord** — critères E4 ; preuves S2-01-cadrage.png, M2-01-cadrage.png, M4-02-reglages.png
   - Constat : Lien texte « ‹ Tableau de bord » sur desktop, bouton gris dans la page projet mobile, élément de fil d'Ariane surligné dans les réglages mobile.
   - Suggestion : Unifier en un seul composant de fil d'Ariane ou de retour, identique sur toutes les pages et tous les formats.
