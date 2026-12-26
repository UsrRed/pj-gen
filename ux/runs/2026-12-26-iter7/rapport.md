# Rapport du juge — 2026-12-26-iter7

**Score : 81.5 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 12.6 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 13.0 |
| Cohérence | 12 | 7.5 |
| Mobile et accessibilité | 13 | 10.4 |
| Qualité visuelle | 15 | 9.0 |

## Comparatif avec 2026-12-26-iter6 (hors score)

**2 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] M1 — Carte du projet à relancer coupée dans le premier écran mobile** ; avant M1-01-haut.png → après M1-01-haut.png, M1-02-defile.png
   - Constat : Le texte du quota passe sur deux lignes et les marges sont plus grandes : la page passe de 996 à 1114 px de haut. Dans le premier écran (664 px), la carte « Convertisseur echec » s'arrête à la barre de progression. La cause de l'échec et « → À relancer », visibles sans défiler dans avant, sont maintenant cachées, et aucun projet n'est visible en entier sans défiler.
   - Suggestion : Sur mobile, réduire le bloc quota (une ligne) et les emplacements libres (une ligne compacte « 0/2 actives », ou les masquer quand ils sont vides), ou mettre les projets qui demandent une action avant ces blocs.
2. **[RÉGRESSION mineur] M1 — Les lignes d'action « → … » perdent leur couleur d'alerte** ; avant S1-01-dashboard.png, M1-02-defile.png → après S1-01-dashboard.png, M1-02-defile.png
   - Constat : « → À relancer », « → Déploiement à approuver » et « → Ta réponse est attendue » étaient en ambre, ce qui les distinguait du reste de la carte comme une action à faire. Ils sont maintenant bleu-violet, comme un lien ordinaire, et ressortent moins quand on cherche le projet qui demande une action.
   - Suggestion : Garder une couleur d'accent ou d'alerte (ou une icône) pour la ligne « → action attendue », ou expliquer pourquoi le bleu est voulu, par exemple pour montrer qu'on peut cliquer.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même parcours sans impasse (formulaire, création, cadrage déjà affiché). Le testeur a compté 4 actions au lieu de 3 parce qu'il a séparé la saisie du titre et de la description, pas parce que l'interface en demande plus. |
| S2 | egal | 6 actions des deux côtés, même SPEC, même confirmation et passage automatique à l'onglet Construction. L'en-tête est un peu plus léger dans apres. |
| S3 | apres | Même progression lisible. L'en-tête est plus compact, la frise d'étapes est plus aérée et le compteur de tâches correspond aux tâches affichées (2/3, T03 en cours). |
| S4 | apres | 3 actions des deux côtés. « 2e essai » et son info-bulle expliquent le compteur, qui dans avant prêtait à confusion (« tentative 2 » au premier échec visible). |
| S5 | apres | Une action de moins (4 au lieu de 5), les heures du journal de progression concordent avec le reste de l'interface, « Abandonner le projet » est rangé dans « Autres actions ». |
| S6 | apres | Un statut « Aucune modification en attente / non enregistrées » s'affiche à côté d'Enregistrer, et les options sans libellé des Réglages avancés ne sont plus relevées. |
| M1 | avant | Dans avant, le premier écran montrait la carte en échec en entier, avec sa cause et « → À relancer ». Dans apres, la carte est coupée et il faut défiler de 450 px au lieu de 332 px. |
| M2 | apres | Même nombre d'actions. L'en-tête du projet est plus compact (sans le quota ni les listes déroulantes de taille et d'inspiration), et le premier message du cadrage est lisible dès l'arrivée. |
| M3 | apres | 4 actions des deux côtés. Le bouton de relance est plus haut, sans le quota au-dessus, et le libellé « 2e essai » est plus clair. |
| M4 | egal | 3 actions des deux côtés, même menu et même fil d'Ariane. Dans apres, le menu se referme seul après la navigation. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-05-apres-validation.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet + badge, Réglages avec fil d'Ariane) et l'onglet actif est souligné. |
| A2 | 0.5 | S1-01-dashboard.png, S2-03-spec.png, S4-02-projet-echec.png, M2-02-saisie.png | Une seule action dominante presque partout (Nouveau projet, Valider et lancer, Relancer l'étape échouée, Voir le déploiement). Exception : dans le cadrage, une fois la réponse saisie, c'est toujours « Générer la spécification » qui domine ; « Envoyer » reste secondaire. |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-05-final.png | Badges en clair : Cadrage, Spécification prête, Construction, Échec, Attente déploiement. Aucun code interne dans les statuts ; « scaffold: » n'apparaît que dans une infobulle et dans les détails techniques (voir A4). |
| A4 | 0.5 | S2-03-spec.png, S1-04-premiere-reponse.png, S6-02-reglages-bas.png, S5-03-artefacts.png, M3-02-cause.png | Jargon non expliqué sur des écrans clés : « SPEC », « stack », « jetons », « Mettre du quota de côté », « Squelette CLI », « fondations », fichiers ACCESS.md/CLAUDE.md/tasks.json, « scaffold: » dans l'infobulle de la carte en échec (journal) et dans Détails techniques. Les réglages, en revanche, sont bien décrits. |
| A5 | 0.5 | S3-04-final.png, M1-01-haut.png, M2-01-cadrage.png | Bonne lisibilité sur desktop. Sur mobile, le quota et les deux emplacements libres repoussent la liste des projets : la première carte commence à 506 px sur 664 px (journal M1), et la ligne d'onglets passe sur deux lignes avec « Déploiement » seul en dessous. |
| B1 | 1 | S1-02-formulaire.png, S1-03-apres-creation.png | 4 actions, 0 retour arrière (journal S1). |
| B2 | 1 | S2-03-spec.png, S2-04-confirmation.png, S2-05-apres-validation.png | 6 actions, dans la limite (journal S2). |
| B3 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord (journal S4). |
| B4 | 1 | S5-04-rapport.png, M4-03-retour-tableau.png | Aucune impasse ni retour arrière dans les 10 scénarios (journaux desktop et mobile). |
| C1 | 1 | S2-02-reponse.png, S6-03-apres-modif.png, S4-04-apres-relance.png | « Chargement… », « Génération en cours… », statut d'enregistrement, changement immédiat d'état après relance. Aucun message propre à la relance (simple changement d'état), ce qui reste acceptable. |
| C2 | 1 | S2-05-apres-validation.png, S3-02-pendant.png, S3-03-pendant.png, M3-03-apres-relance.png | « Étape n/13 — nom », pourcentage, barre, frise des étapes avec l'étape courante mise en évidence, tâches cochées. Tout est visible sans ouvrir les logs. |
| C3 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S3-04-final.png | Échec en rouge (badge, barre, alerte), Attente déploiement en vert avec bandeau « Construction terminée ». L'état « déployé » n'est pas observé, mais les deux états terminaux vus sont très distincts. |
| C4 | 1 | S1-01-dashboard.png, M1-02-defile.png, S4-01-liste-echec.png | Chaque carte indique l'action attendue : « → Ta réponse est attendue », « → À relancer », « → Déploiement à approuver ». |
| C5 | 1 | S3-02-pendant.png, S3-03-pendant.png, S3-04-final.png | Progression et badge mis à jour en direct, sans rechargement (journal S3/S4). |
| D1 | 1 | S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas », avant les détails techniques, qui sont repliés. |
| D2 | 1 | S4-02-projet-echec.png, M3-01-echec.png | « Relancer l'étape échouée » est le bouton principal, juste au-dessus de l'alerte, qui explique quoi faire si l'erreur revient. Lien « → À relancer » sur la carte. |
| D3 | 1 | S2-04-confirmation.png | Le lancement (qui fige la spécification) demande confirmation, avec une explication claire. Approuver le déploiement, Supprimer et Tout suspendre n'ont pas été testés : l'observation reste partielle, mais le seul cas vu est conforme. |
| D4 | 1 | S1-02-formulaire.png, S1-04-premiere-reponse.png, S6-02-reglages-bas.png | Boutons désactivés avec une phrase explicative (création de projet, Envoyer vide, Envoyer un test, Enregistrer la clé). |
| E1 | 0.5 | S2-05-apres-validation.png, S2-04-confirmation.png, S1-01-dashboard.png, S2-03-spec.png | Même action, noms différents : « Pause » sur le projet, « Tout suspendre » en global, « tu pourras la suspendre » dans le dialogue. « Spécification » et « SPEC » coexistent. Style des boutons homogène. |
| E2 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S5-01-projet.png, M1-02-defile.png | Échec rouge, Attente déploiement vert, Cadrage bleu, Construction violet : mêmes couleurs dans la liste et dans la vue projet. |
| E3 | 0.5 | S2-03-spec.png, S1-04-premiere-reponse.png, S6-01-reglages-haut.png, M3-02-cause.png | Interface en français, avec des anglicismes visibles : « SPEC », « stack » (puce « Préférence de stack ? »), « opus », « CLI », « scaffold: ». |
| E4 | 0.5 | S6-01-reglages-haut.png, S6-03-apres-modif.png, S1-01-dashboard.png | Boutons, cartes et onglets cohérents. Les réglages utilisent des cases à cocher natives bleu clair et des listes déroulantes natives hors du système ; « Mettre du quota de côté » est un lien souligné qui sert de bouton. |
| F1 | 1 | M1-01-haut.png, M3-01-echec.png, M4-02-reglages.png | scrollWidth = 390, aucun débordement horizontal ni contenu coupé (journal mobile). |
| F2 | 0.5 | M2-02-saisie.png, M1-01-haut.png, M4-02-reglages.png | Grands boutons et onglets en pleine largeur. En revanche : puces de suggestion et « Envoyer » vers 34–36 px, lien « Mettre du quota de côté » d'environ 20 px de haut, textes « Taille proposée / Périmètre simulé » et descriptions des réglages autour de 11–12 px. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | Menu ☰ → Réglages → fil d'Ariane vers le tableau de bord, sans bouton précédent. Trois chemins de retour. |
| F4 | 1 | S1-01-dashboard.png, S6-01-reglages-haut.png, M1-01-haut.png | Texte clair sur fond quasi noir. Le texte secondaire gris reste lisible ; seuls des éléments désactivés et le très petit badge « fondations » sont faibles. |
| F5 | 0.5 | M4-02-reglages.png, S6-02-reglages-bas.png | Contrôles libellés partout, sauf deux éléments vides dans les cases des intégrations (refs e524 et e534, journal M4). |
| G1 | 1 | S1-01-dashboard.png, S3-04-final.png, S6-01-reglages-haut.png | Palette restreinte : neutres quasi noirs, un accent indigo, couleurs de statut (rouge, vert, bleu), jaune réservé au bandeau démo et aux avertissements. Seul écart : les cases natives bleu clair de S6. |
| G2 | 0.5 | S1-04-premiere-reponse.png, S2-05-apres-validation.png, M2-01-cadrage.png, S1-01-dashboard.png | Rythme globalement régulier. Mais : grand vide dans le fil de cadrage, frise d'étapes en flux irrégulier (« Vérification finale » seule sur une ligne), onglet orphelin sur mobile, ligne « Consommation » alignée à droite et sans lien avec le reste de la carte. |
| G3 | 0.5 | S1-01-dashboard.png, S2-03-spec.png, S5-03-artefacts.png | Hiérarchie lisible et monospace bien employé (T01, chemin). Incohérences : intertitres en majuscules sur le tableau de bord, en casse normale ailleurs ; titre « SPEC — Projet simulé » presque aussi grand que le titre de page ; plusieurs tailles de petit texte (11, 12 et 13 px). |
| G4 | 0.5 | S2-03-spec.png, S3-04-final.png, S5-01-projet.png | Surfaces distinctes, mais beaucoup de cadres : carte dans la carte pour la SPEC, encadré « Petite modification rapide » répété sur chaque onglet, chat encadré, emplacements en pointillés. L'écran est morcelé. |
| G5 | 0.5 | S2-05-apres-validation.png, S4-02-projet-echec.png, S6-01-reglages-haut.png, S1-01-dashboard.png | Soigné dans l'ensemble (états vides du journal, bandeau de fin). Icônes hétérogènes, faites de caractères texte (✓ ✗ ○ ● ▸ ▾ ⤺ ↻ ☰) et de l'emoji ⏳ ; contrôles natifs dans les réglages ; l'écran Réglages paraît moins fini. |

## Problèmes (par impact)

1. **[majeur] Sur mobile, les projets sont sous le pli du tableau de bord** — critères A5, C4 ; preuves M1-01-haut.png, M1-02-defile.png
   - Constat : Au premier écran (664 px), le quota et deux « Emplacement de construction libre » occupent l'espace ; la première carte projet commence à 506 px et aucun projet ne se voit en entier sans défiler.
   - Suggestion : Sur mobile, placer « Tous les projets » en premier, triés pour mettre en tête ceux qui attendent une action. Réduire le quota à une ligne compacte et masquer les emplacements libres quand aucune construction ne tourne.
2. **[majeur] Le bouton dominant du cadrage n'est pas le bon une fois la réponse saisie** — critères A2 ; preuves M2-02-saisie.png, S2-02-reponse.png
   - Constat : Avec du texte dans la zone de saisie, « Générer la spécification » reste le bouton plein et « Envoyer » reste secondaire. Rien n'indique si générer enverra aussi le texte saisi.
   - Suggestion : Dès qu'il y a du texte, mettre « Envoyer » en bouton principal et passer « Générer la spécification » en secondaire. Si l'on génère avec du texte non envoyé, l'envoyer d'abord ou prévenir l'utilisateur.
3. **[majeur] Jargon et anglicismes sur les écrans clés** — critères A4, E3 ; preuves S2-03-spec.png, S1-04-premiere-reponse.png, S5-03-artefacts.png, M3-02-cause.png, S6-01-reglages-haut.png
   - Constat : « SPEC — … », « Préférence de stack ? », « jetons », « Mettre du quota de côté », « Squelette CLI », « fondations », « opus », fichiers ACCESS.md/CLAUDE.md/tasks.json, « scaffold: » dans l'infobulle de la carte en échec.
   - Suggestion : Écrire « Spécification » partout et remplacer « stack » par « technologies ». Ajouter une infobulle sur « jetons » et « quota ». Afficher les modèles sous des noms lisibles. Retirer l'identifiant interne « scaffold: » de l'infobulle de la carte. Grouper les fichiers techniques sous « Fichiers techniques ».
4. **[mineur] La relance ne donne qu'un changement d'état, sans message** — critères C1 ; preuves S4-04-apres-relance.png, M3-03-apres-relance.png
   - Constat : Après « Relancer l'étape échouée », l'alerte disparaît et la progression avance, sans message disant que la relance a été prise en compte.
   - Suggestion : Afficher un court toast « Relance de l'étape « Mise en place du projet »… » ou montrer brièvement l'étape relancée dans la frise.
5. **[mineur] Étapes terminées traitées différemment dans la frise** — critères C2, E1 ; preuves S3-04-final.png
   - Constat : À la fin, « Contrôle de la demande » et « Vérification finale » sont cochées mais désactivées et sans durée, alors que les autres étapes terminées sont cliquables et affichent « 1s » (journal S3).
   - Suggestion : Traiter toutes les étapes terminées pareil (durée et accès au détail), ou signaler explicitement les étapes sans journal.
6. **[mineur] Pas de « rapport de fin » identifiable ; le bandeau de fin manque sur l'onglet Déploiement** — critères A1 ; preuves S5-01-projet.png, S5-03-artefacts.png, S5-04-rapport.png
   - Constat : Aucun document ne s'appelle « rapport de fin » ; les équivalents sont l'audit et le journal de progression. Le bandeau « Construction terminée » apparaît sur Artefacts mais pas sur Déploiement.
   - Suggestion : Ajouter un document clé « Rapport de fin » (synthèse : fonctionnalités livrées, tests, prochaine action) et garder le même en-tête d'état sur tous les onglets.
7. **[mineur] Icônes hétérogènes, avec un emoji** — critères G5 ; preuves S2-05-apres-validation.png, S4-02-projet-echec.png, S2-03-spec.png
   - Constat : Les états et actions utilisent des caractères texte (✓ ✗ ○ ● ▸ ▾ ⤺ ↻ ☰) et l'emoji ⏳ pendant la génération.
   - Suggestion : Adopter un seul jeu de pictogrammes vectoriels (même trait, même taille) pour les états, les flèches, le menu et le chargement ; remplacer ⏳ par un indicateur de chargement maison.
8. **[mineur] Cadres imbriqués et répétés qui morcellent l'écran** — critères G4, G2 ; preuves S2-03-spec.png, S3-04-final.png, S1-04-premiere-reponse.png
   - Constat : SPEC dans une carte elle-même dans une carte, encadré « Petite modification rapide » en tête de chaque onglet, grand vide dans le fil de cadrage.
   - Suggestion : Un seul niveau de carte par bloc. Transformer « Petite modification rapide » en action discrète (bouton ou entrée de menu). Ajuster la hauteur du fil à son contenu.
9. **[mineur] Hiérarchie typographique irrégulière** — critères G3 ; preuves S1-01-dashboard.png, S5-03-artefacts.png, S2-03-spec.png
   - Constat : Intertitres en majuscules sur le tableau de bord (« TOUS LES PROJETS »), en casse normale ailleurs (« Tâches », « Journal », « Documents clés ») ; titre interne de la SPEC presque à la taille du titre de page.
   - Suggestion : Fixer 3 ou 4 niveaux (titre de page, titre de section, texte, légende) et les appliquer partout, avec le même style d'intertitre.
10. **[mineur] Cibles tactiles et textes trop petits sur mobile** — critères F2 ; preuves M2-02-saisie.png, M1-01-haut.png, M4-02-reglages.png
   - Constat : Puces de suggestion et « Envoyer » autour de 34–36 px, lien « Mettre du quota de côté » très bas, textes d'aide vers 11–12 px.
   - Suggestion : Viser 44 px minimum de hauteur pour toutes les cibles et 14 px minimum pour le texte d'aide sur mobile ; faire de « Mettre du quota de côté » un vrai bouton.
11. **[mineur] Éléments sans libellé dans les intégrations** — critères F5 ; preuves M4-02-reglages.png, S6-02-reglages-bas.png
   - Constat : L'arbre d'accessibilité contient deux éléments vides (e524, e534) dans les cases context7 et EXA.
   - Suggestion : Donner un nom accessible à ces éléments, ou les masquer aux technologies d'assistance s'ils sont décoratifs.
12. **[mineur] Onglets du projet sur deux lignes sur mobile** — critères G2 ; preuves M2-01-cadrage.png, M3-03-apres-relance.png
   - Constat : « Déploiement » passe seul sur une seconde ligne sous les quatre autres onglets.
   - Suggestion : Rendre la barre d'onglets défilable horizontalement sur une ligne, ou raccourcir les libellés.
13. **[mineur] Même action, noms différents (pause / suspendre, SPEC / Spécification)** — critères E1 ; preuves S2-05-apres-validation.png, S2-04-confirmation.png, S1-01-dashboard.png
   - Constat : « Pause » sur le projet, « Tout suspendre » en global, « tu pourras la suspendre » dans le dialogue ; « SPEC » et « Spécification » coexistent.
   - Suggestion : Choisir un verbe (« Suspendre » / « Tout suspendre ») et un nom (« Spécification ») et les appliquer partout.
14. **[mineur] Contrôles natifs hors du système visuel dans les réglages** — critères E4, G5 ; preuves S6-01-reglages-haut.png, S6-03-apres-modif.png
   - Constat : Cases à cocher bleu clair du navigateur et listes déroulantes natives, en décalage avec l'accent indigo et les boutons du reste de l'interface.
   - Suggestion : Remplacer les cases par des interrupteurs ou cases stylés avec l'accent, et harmoniser les listes déroulantes avec les champs de saisie.
