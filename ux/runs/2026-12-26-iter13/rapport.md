# Rapport du juge — 2026-12-26-iter13

**Score : 85.3 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 18.0 |
| Nombre d'actions | 12 | 9.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 11.38 |
| Cohérence | 12 | 10.5 |
| Mobile et accessibilité | 13 | 10.4 |
| Qualité visuelle | 15 | 9.0 |

## Comparatif avec 2026-12-26-iter12 (hors score)

**6 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] M1 — Les cartes « À traiter » ont perdu leur mise en valeur** ; avant S1-01-dashboard.png, M1-01-haut.png → après S1-01-dashboard.png, M1-01-tableau.png
   - Constat : Avant, les cartes avaient un liseré orange à gauche et les appels à l'action (« À relancer », « Déploiement à approuver », « Ta réponse est attendue ») étaient en jaune. Après, les cartes sont neutres, les actions en blanc et les titres plus petits : les projets qui attendent l'utilisateur ressortent moins, surtout sur mobile.
   - Suggestion : Rétablir le liseré d'accent et la couleur des liens d'action sur les cartes de la section « À traiter ».
2. **[RÉGRESSION mineur] S2 — Case « Afficher les détails techniques » détachée de son libellé** ; avant S2-05-apres-validation.png → après S2-05-lance.png
   - Constat : Avant, la case était à gauche du libellé, sur une ligne. Après, le libellé et sa description sont sur deux lignes et la case flotte à droite (x≈597), éloignée du texte, une disposition inhabituelle pour une case à cocher.
   - Suggestion : Remettre la case à gauche du libellé, ou l'aligner comme les cases à cocher des Réglages.
3. **[RÉGRESSION mineur] S4 — Bandeau de confirmation de relance absent** ; avant S4-04-apres-relance.png, M3-03-apres-relance.png → après S4-04-relance.png, M3-03-relance.png
   - Constat : Avant, juste après la relance, un bandeau « Relance prise en compte : l'étape « Mise en place du projet » repart. » s'affichait (le journal mobile le cite aussi). Après, ni la capture desktop ni le journal mobile ne le montrent. Cela peut venir du moment de la capture.
   - Suggestion : Vérifier que la confirmation est toujours affichée et qu'elle reste visible quelques secondes après la relance.
4. **[RÉGRESSION mineur] S2 — Titre de la spécification retiré** ; avant S2-03-spec.png, M2-03-spec.png → après S2-03-spec.png, M2-04-spec.png
   - Constat : Le titre « Spécification — Projet simulé » placé au-dessus d'Objectif a disparu. Le nom de la spécification n'apparaît plus que dans le message du chat.
   - Suggestion : Garder le nom de la spécification dans l'en-tête du bloc, par exemple « Spécification générée — Projet simulé ».
5. **[RÉGRESSION mineur] M4 — Le bouton « Autres actions » n'a plus d'indice de menu sur mobile** ; avant M4-01-menu.png, M2-03-spec.png → après M4-01-menu.png, M2-04-spec.png
   - Constat : Avant, le bouton « Actions » avait une flèche ▾. Après, « Autres actions » n'en a plus sur mobile, alors qu'elle est toujours là sur desktop, ce qui crée une incohérence.
   - Suggestion : Remettre la flèche ▾ sur mobile.
6. **[RÉGRESSION mineur] M3 — « Étape en cours » passe sur deux lignes sur mobile** ; avant M3-03-apres-relance.png → après M3-03-relance.png
   - Constat : Le bouton « Autres actions », plus large, réduit la colonne de gauche : « Étape en cours : Renforcement des tests » passe sur deux lignes et pousse les onglets vers le bas.
   - Suggestion : Laisser cette ligne de métadonnées occuper toute la largeur sous le bouton, ou raccourcir le libellé du bouton sur mobile.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même parcours en 4 actions et écrans identiques ; seule différence : les cartes du tableau de bord sont moins colorées (voir régressions). |
| S2 | egal | 7 actions dans les deux cas, même boîte de confirmation ; apres affiche les dernières étapes dans le journal au lancement, mais perd le titre de la spécification et la case « détails techniques » est mal placée. |
| S3 | apres | Le journal n'est plus vide au démarrage d'une étape : il liste les dernières étapes terminées et les lignes d'activité, ce qui aide à comprendre ce qui a été fait. |
| S4 | apres | L'en-tête indique « Étape échouée » en rouge au lieu de « Étape en cours », ce qui supprime une incohérence ; une info-bulle explique « 1 relance ». Il reste à vérifier la disparition du bandeau de confirmation après la relance. |
| S5 | egal | Livrables, rapport, spécification et décision de déploiement identiques en 6 actions. |
| S6 | apres | Listes déroulantes au style cohérent, jargon « MVP » remplacé par « produit minimal » ; la vérification se fait aussi par l'effet visible au tableau de bord (0/3). |
| M1 | avant | Même contenu, mais le liseré orange et les liens d'action jaunes d'avant faisaient mieux ressortir les projets qui demandent une action. |
| M2 | apres | Le bouton « Valider et lancer la construction » apparaît en haut du bloc de spécification, visible sans défiler, et le parcours compte 4 actions au lieu de 5. |
| M3 | egal | Même parcours, cause et relance trouvables ; apres corrige « Étape échouée » mais la confirmation de relance n'est plus mentionnée dans le journal du testeur. |
| M4 | egal | Même navigation en 3 actions (Menu, Réglages, fil d'Ariane) ; le bouton « Autres actions » a perdu sa flèche ▾. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-03-spec.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet, Réglages), un fil d'Ariane et un onglet actif bien visible, sur desktop comme sur mobile. |
| A2 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-projet.png, S5-01-projet.png, M3-01-echec.png | Un seul bouton plein en violet par écran : Nouveau projet, Valider et lancer la construction, Relancer l'étape échouée, Approuver le déploiement, Voir le déploiement. Petit écart : « Enregistrer » reste en bouton principal même quand rien n'est modifié (S6-01). |
| A3 | 1 | S4-01-liste.png, S2-03-spec.png, S2-05-lance.png, M4-03-retour.png | Statuts en clair : Cadrage, Spécification prête, Construction, Attente déploiement, Échec, avec des indications d'action (« Ta réponse est attendue », « À relancer », « Déploiement à approuver »). Aucun code interne visible. |
| A4 | 1 | S1-01-dashboard.png, S6-01-reglages-haut.png, S3-02-construction.png | Les termes techniques sont expliqués : jetons (pied du tableau de bord), fondations (section Tâches), modèles Opus/Sonnet/Haiku et tous les réglages de Construction. Restent quelques petits manques : les cases de Notifications sans explication (journal S6) et l'arborescence de fichiers techniques dans Livrables (S5-02). |
| A5 | 1 | S1-01-dashboard.png, S4-02-projet.png, S5-02-livrables.png, M1-01-tableau.png | Regroupements clairs (À traiter / Constructions actives / Autres projets ; alerte puis onglets puis étapes puis tâches) et densité raisonnable. Rien de tronqué qui gêne la compréhension. |
| B1 | 1 | S1-02-formulaire.png, S1-03-apres-creation.png | Journal : 4 actions, création réussie. |
| B2 | 0 | S2-01-cadrage.png, S2-04-apres-validation.png, S2-05-lance.png | Journal : 7 actions, au-delà de la limite de 6. Les étapes séparées « Envoyer » puis « Générer la spécification » et la fenêtre de confirmation font dépasser. |
| B3 | 1 | S4-01-liste.png, S4-02-projet.png, S4-04-relance.png | Journal : 3 actions depuis le tableau de bord (Tableau de bord, carte, Relancer). |
| B4 | 1 | S2-05-lance.png, S4-05-final.png, M4-03-retour.png | Aucune impasse ni retour arrière, ni sur desktop ni sur mobile. La seule hésitation (fenêtre de confirmation hors de la zone principale) n'a pas provoqué de retour. |
| C1 | 1 | S2-02-reponse.png, S2-03-spec.png, S6-03-enregistre.png, S4-04-relance.png | Retour visible tout de suite : « Chargement… » après Envoyer, « Génération en cours… », « Modifications non enregistrées » puis « Réglages enregistrés à 15:33 », statut qui passe à Construction après la relance. |
| C2 | 1 | S3-01-construction.png, S3-02-construction.png, M3-03-relance.png | « Étape n/13 — nom », pourcentage, barre de progression, liste des étapes (terminée / en cours / à venir) et étape en cours dans l'en-tête, sans ouvrir les logs. |
| C3 | 1 | S3-04-final.png, S4-02-projet.png, S4-01-liste.png | Échec : rouge (badge, barre, alerte). Prêt à déployer : vert (badge, barre à 100 %, bandeau « Construction terminée »). Couleur et libellé à chaque fois. L'état « déployé / terminé » n'est pas capturé. |
| C4 | 1 | S1-01-dashboard.png, S4-01-liste.png, M1-01-tableau.png | Section « À traiter (n) » triée par urgence, chaque carte indique l'action attendue. |
| C5 | 1 | S3-01-construction.png, S3-02-construction.png, S3-03-construction.png, M3-04-apres.png | Étapes, tâches, journal et statut avancent seuls jusqu'à l'état final, sans recharger la page. |
| D1 | 1 | S4-03-cause.png, S4-01-liste.png, M3-01-echec.png | Phrase claire en tête : « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas », avec la conduite à tenir. Les détails techniques sont repliés. |
| D2 | 1 | S4-03-cause.png, M3-01-echec.png | « Relancer l'étape échouée » en bouton principal dans l'encadré d'erreur, et « Demander une amélioration » juste à côté. |
| D3 | 0.5 | S2-04-apres-validation.png, S5-05-deploiement.png | non_observe : aucune action destructrice (suppression, Tout suspendre, approbation du déploiement) n'a été déclenchée. Seule confirmation vue : celle du lancement de la construction (figer la spécification), bien rédigée, avec le focus sur « Revenir ». |
| D4 | 1 | S1-02-formulaire.png, S1-04-cadrage.png, M2-01-cadrage.png | « Créer et démarrer le cadrage » reste désactivé avec un message tant que titre et description manquent, « Envoyer » aussi tant que le champ est vide, « Envoyer un test » aussi sans adresse. Aucun échec silencieux observé. La saisie d'une valeur numérique invalide n'a pas été testée. |
| E1 | 1 | S3-04-final.png, S5-02-livrables.png, M2-04-spec.png, S2-03-spec.png | Mêmes libellés partout : Voir le déploiement, Demander une amélioration, Autres actions, Valider et lancer la construction. Seul l'emplacement de « Valider » change : en-tête de la spécification sur mobile, barre du chat sur desktop. |
| E2 | 1 | S4-01-liste.png, S4-02-projet.png, S5-01-projet.png, M4-03-retour.png, M2-04-spec.png | Échec rouge, Attente déploiement vert, Cadrage et Spécification prête bleu-cyan : identiques dans la liste et dans la vue projet. |
| E3 | 1 | S1-01-dashboard.png, S6-02-reglages-bas.png, S5-02-livrables.png | Interface entièrement en français. Les mots anglais restants sont des noms propres (GitHub, Context7, Exa, Opus) ou des noms de fichiers générés. |
| E4 | 0.5 | S2-05-lance.png, S4-03-cause.png, S2-02-reponse.png | Boutons, cartes, badges et onglets sont cohérents. Mais trois façons différentes d'afficher ou masquer : case à cocher détachée (« Afficher les détails techniques »), lien souligné avec chevron (« Détails techniques »), bouton chevron non souligné (« Afficher les 2 messages précédents »). |
| F1 | 1 | M1-01-tableau.png, M3-01-echec.png, M4-02-reglages.png | Page de 390 px, pas de défilement horizontal (journal). Cartes, alerte et réglages passent bien en une colonne. Les 5 onglets tiennent dans la largeur. |
| F2 | 0.5 | M2-01-cadrage.png, M3-01-echec.png, M4-02-reglages.png | Boutons à environ 44 px (Menu, Autres actions, Relancer, Enregistrer). En revanche, le fil d'Ariane « Tableau de bord » (seul retour visible), les onglets texte serrés et les liens « Détails techniques » ou « Ouvrir dans Livrables » semblent nettement sous 44 px de haut. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour.png | M4 réussi en 3 actions : Menu, Réglages, fil d'Ariane. |
| F4 | 0.5 | S3-04-final.png, S5-02-livrables.png, S1-04-cadrage.png | Texte principal et descriptions bien lisibles. Le texte tertiaire est très pâle sur fond quasi noir : durées « 1s », « automatique », horodatages, tailles « 0,1 Ko », numéros T01, « remise à zéro à 17:30 ». Estimé visuellement sous 4,5:1. |
| F5 | 1 | S6-02-reglages-bas.png, M4-01-menu.png | Journaux : aucun contrôle sans libellé (seuls un nœud `status` vide et un `generic` vide, qui ne sont pas des contrôles). Le sous-arbre Intégrations n'a été inspecté qu'en partie sur mobile, mais entièrement sur desktop. |
| G1 | 1 | S1-01-dashboard.png, S3-04-final.png, S4-02-projet.png | Palette restreinte : neutres sombres, un accent indigo pour les actions et l'état « en cours », et rouge, vert, cyan pour les statuts. Pas d'emoji. Seul point faible : le bouton indigo posé sur le bandeau vert (S3-04), un peu en tension. |
| G2 | 0.5 | S1-01-dashboard.png, S2-05-lance.png, M3-01-echec.png, S3-02-construction.png | Rythme régulier dans l'ensemble (cartes, réglages, meilleur exemple S1-01). Zones moins nettes : case « Afficher les détails techniques » à environ 30 px de son libellé (S2-05), puces d'étapes qui retombent en lignes irrégulières, et sur mobile les métadonnées du projet coincées dans une colonne étroite à gauche de « Autres actions », avec du vide à droite (M3-01, le pire cas). |
| G3 | 0.5 | S2-03-spec.png, S3-02-construction.png, S1-01-dashboard.png | Hiérarchie lisible avec 4 niveaux et une police à chasse fixe bien réservée aux identifiants. Incohérences : espaces avant les deux-points tantôt présentes tantôt absentes (« F1: », « critère: », « Périmètre simulé: »), guillemet « » » seul en début de ligne (texte de la section Tâches), titres de carte de même graisse que le corps de texte. |
| G4 | 0.5 | S5-02-livrables.png, M4-01-menu.png, S6-01-reglages-haut.png | Niveaux de surface discrets et lisibles : fond, carte, bloc imbriqué (meilleur exemple S5-02). Mais le menu mobile s'ouvre dans le flux de la page, sans surface ni ombre, et se confond avec la page (M4-01, le pire cas). La barre d'enregistrement des réglages recouvre le contenu sans séparation nette (S6-01). |
| G5 | 0.5 | S1-01-dashboard.png, S3-01-construction.png, S5-02-livrables.png, S2-05-lance.png | Icônes au trait homogènes, états vides rédigés (« Aucune construction en cours… », journal « s'affichera ici »). Détails encore bruts : case à cocher détachée, tableau du rapport avec des « ok » et « — » sans badge, état de chargement réduit à un texte « Chargement… ». |

## Problèmes (par impact)

1. **[majeur] Cibles tactiles trop petites pour les liens de navigation mobile** — critères F2 ; preuves M2-01-cadrage.png, M3-01-echec.png, M4-02-reglages.png
   - Constat : Sur mobile, le retour au tableau de bord passe par un lien texte « ‹ Tableau de bord » d'environ 20 px de haut. Les onglets Cadrage…Déploiement sont des libellés serrés, et « Détails techniques » ou « Ouvrir dans Livrables » sont de simples liens texte.
   - Suggestion : Donner une zone tactile d'au moins 44 px de haut au fil d'Ariane et aux onglets (marge intérieure verticale, onglets défilants si besoin), et présenter les liens d'action comme des boutons secondaires pleine hauteur.
2. **[majeur] Répondre au cadrage et lancer la construction demande 7 actions** — critères B2 ; preuves S2-02-reponse.png, S2-03-spec.png, S2-04-apres-validation.png
   - Constat : Sur desktop, il faut envoyer la réponse, attendre, cliquer « Générer la spécification », puis « Valider et lancer la construction », puis confirmer dans une fenêtre. Sur mobile, un bouton combiné « Envoyer et générer la spécification » apparaît quand le champ est rempli (M2-02), mais le journal desktop ne le mentionne pas.
   - Suggestion : Afficher aussi sur desktop le bouton combiné « Envoyer et générer la spécification » dès que la zone de réponse est remplie. Envisager de mettre le résumé de confirmation (taille, spécification figée) directement dans le bloc de la spécification, à côté du bouton Valider, plutôt que dans une fenêtre séparée.
3. **[mineur] « Enregistrer » en bouton principal même sans modification** — critères A2 ; preuves S6-01-reglages-haut.png, M4-02-reglages.png
   - Constat : Le bouton violet plein « Enregistrer » reste le plus visible de la page alors que le statut indique « Aucune modification en attente ».
   - Suggestion : Afficher « Enregistrer » en style secondaire ou désactivé tant qu'il n'y a pas de modification, puis en bouton principal dès qu'il y en a une.
4. **[mineur] Explications manquantes et vocabulaire technique dans Notifications et Livrables** — critères A4 ; preuves S5-02-livrables.png, S6-02-reglages-bas.png
   - Constat : Les trois cases de Notifications n'ont pas de phrase d'explication, contrairement aux réglages de la section Construction (journal S6). Livrables montre un chemin /tmp/… et des fichiers ACCESS.md, FEATURE_AUDIT.md, tasks.json sans description.
   - Suggestion : Ajouter une phrase d'aide sous chaque notification. Dans Livrables, garder « Documents clés » en avant et replier l'arborescence brute sous un intitulé du type « Tous les fichiers (avancé) », avec une description courte des fichiers principaux.
5. **[mineur] Espacements irréguliers : case à cocher détachée, métadonnées comprimées sur mobile** — critères G2 ; preuves S2-05-lance.png, M3-01-echec.png, S3-02-construction.png
   - Constat : La case « Afficher les détails techniques » flotte à environ 30 px à droite de son libellé, sur deux lignes. Sur mobile, les métadonnées du projet passent à la ligne dans une colonne d'environ 210 px pendant que l'espace à droite reste vide. Les puces d'étapes forment des lignes de longueur irrégulière.
   - Suggestion : Remplacer la case par un interrupteur aligné à droite de la ligne, ou un lien « Afficher / Masquer ». Sur mobile, placer « Autres actions » au-dessus ou en icône pour libérer toute la largeur des métadonnées. Disposer les étapes en grille régulière ou en liste verticale compacte.
6. **[mineur] Typographie française irrégulière** — critères G3 ; preuves S2-03-spec.png, S3-02-construction.png, S1-04-cadrage.png
   - Constat : « F1: », « critère: », « Périmètre simulé: » n'ont pas d'espace avant les deux-points, alors que le reste de l'interface en met. Un guillemet fermant « » » se retrouve seul en début de ligne dans le texte de la section Tâches.
   - Suggestion : Uniformiser les espaces insécables avant « : » et à l'intérieur des guillemets, y compris dans les textes générés affichés (spécification, aide).
7. **[mineur] Menu mobile sans surface distincte, barre d'enregistrement qui recouvre le contenu** — critères G4 ; preuves M4-01-menu.png, S6-01-reglages-haut.png
   - Constat : Le menu mobile s'ouvre dans le flux, sur le même fond que la page, et pousse le contenu vers le bas. La barre fixe « Enregistrer » chevauche la dernière ligne visible des réglages sans séparation.
   - Suggestion : Ouvrir le menu dans un panneau superposé (fond de carte, ombre, voile sur la page). Ajouter une bordure supérieure ou un fond opaque à la barre d'enregistrement.
8. **[mineur] Détails visuels bruts : rapport en texte simple, chargement réduit à un texte** — critères G5 ; preuves S5-02-livrables.png, S2-02-reponse.png
   - Constat : Le tableau « Rapport de fin » affiche « ok » et « — » en texte simple. Le chargement du cadrage n'est signalé que par le mot « Chargement… » (journal).
   - Suggestion : Afficher les statuts du rapport en badges verts ou rouges, cohérents avec ceux des statuts, et utiliser un indicateur de saisie ou un squelette de message dans le chat pendant que l'assistant répond.
9. **[mineur] Texte tertiaire peu contrasté** — critères F4 ; preuves S3-04-final.png, S5-02-livrables.png, S1-01-dashboard.png
   - Constat : Durées « 1s », mentions « automatique », horodatages, tailles de fichiers, numéros T01 et « remise à zéro à 17:30 » sont en gris très pâle sur fond quasi noir.
   - Suggestion : Remonter le gris du texte tertiaire au niveau du texte secondaire (ratio ≥ 4,5:1) et distinguer la hiérarchie par la taille ou la graisse plutôt que par la pâleur.
10. **[mineur] Trois façons différentes d'afficher ou masquer un contenu** — critères E4 ; preuves S2-05-lance.png, S4-03-cause.png, S2-02-reponse.png
   - Constat : Pour afficher ou masquer, l'interface utilise selon l'endroit une case à cocher, un lien souligné avec chevron, ou un bouton chevron non souligné.
   - Suggestion : Adopter un seul composant (chevron et libellé « Afficher… / Masquer… », même style) pour les détails techniques, les messages précédents et les journaux.
