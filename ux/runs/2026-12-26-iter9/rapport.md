# Rapport du juge — 2026-12-26-iter9

**Score : 77.2 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 14.4 |
| Nombre d'actions | 12 | 9.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 11.38 |
| Cohérence | 12 | 7.5 |
| Mobile et accessibilité | 13 | 10.4 |
| Qualité visuelle | 15 | 7.5 |

## Comparatif avec 2026-12-26-iter8 (hors score)

**6 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION majeur] M2 — En-tête de la spécification écrasé sur mobile, SPEC et bouton « Valider » hors de l'écran** ; avant M2-03-spec.png → après M2-04-spec.png
   - Constat : Le titre « Spécification générée » et le bouton « Ouvrir dans Artefacts » sont sur la même ligne en mobile. Le texte d'aide est donc compressé dans une colonne d'environ 130 px sur 6 lignes. Avant, la SPEC entière et « Valider et lancer la construction » tenaient dans le premier écran. Après, on ne voit que le début des fonctionnalités.
   - Suggestion : Sous environ 480 px, mettre le bouton « Ouvrir dans Artefacts » sous le titre, ou le réduire à une icône, et laisser le texte d'aide prendre toute la largeur.
2. **[RÉGRESSION mineur] M2 — Onglets du projet sur deux lignes en mobile** ; avant M2-03-spec.png, M3-01-echec.png → après M2-04-spec.png, M3-01-echec.png
   - Constat : Avant, les 5 onglets tenaient sur une ligne. Après, « Déploiement » se retrouve seul sur une seconde ligne, ce qui ajoute environ 50 px et isole visuellement cet onglet.
   - Suggestion : Réduire le padding des onglets en mobile ou rendre la barre défilable horizontalement sans retour à la ligne.
3. **[RÉGRESSION mineur] M1 — Troisième carte projet coupée au premier écran mobile** ; avant M1-01-tableau.png → après M1-01-haut.png
   - Constat : La ligne de résumé et le gros bouton « Nouveau projet » pleine largeur repoussent les cartes vers le bas. La carte « Carnet de recettes » est coupée et son libellé « Ta réponse est attendue » n'est plus visible sans défiler. Avant, les trois cartes étaient entières.
   - Suggestion : Rendre le bouton « Nouveau projet » plus compact (à côté du titre, comme avant) ou fusionner la ligne de résumé avec le titre.
4. **[RÉGRESSION mineur] S2 — Titres de la SPEC moins distincts** ; avant S2-03-spec.png → après S2-03-spec.png
   - Constat : Les titres « Objectif », « Fonctionnalités » et « Hors périmètre » étaient en gras et plus grands. Ils ont maintenant presque le même poids et la même taille que le texte courant, donc la SPEC est plus difficile à parcourir.
   - Suggestion : Remettre une graisse et une taille distinctes pour les titres de niveau 2 et 3 dans le rendu de la SPEC.
5. **[RÉGRESSION mineur] S2 — Fenêtre de confirmation hors de la zone principale pour l'accessibilité** ; avant S2-04-confirmation.png → après S2-05-confirmation.png
   - Constat : D'après le journal d'après, après le clic sur « Valider… », la zone principale (`main`) ne changeait pas. La fenêtre « Lancer la construction ? » se trouvait ailleurs et le testeur ne l'a repérée qu'en la cherchant explicitement. Avant, ce problème n'était pas signalé.
   - Suggestion : Rendre la fenêtre comme une vraie boîte de dialogue modale (role=dialog, aria-modal), déplacer le focus sur « Revenir » et rendre le reste de la page inerte.
6. **[RÉGRESSION mineur] S6 — « Tout suspendre » ressemble à un simple lien du menu** ; avant S6-01-reglages-haut.png → après S6-01-reglages-haut.png
   - Constat : Cette action globale à fort impact était un bouton encadré, bien séparé des liens. Elle a maintenant le même style que les liens de navigation, donc elle est plus facile à confondre avec eux ou à cliquer par erreur.
   - Suggestion : Lui redonner l'aspect d'un bouton (bordure ou couleur d'avertissement) et la séparer visuellement des liens.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même parcours en 4 actions sans impasse, et la première réponse du cadrage est déjà affichée dans les deux versions. |
| S2 | apres | « Valider et lancer la construction » et « Régénérer la spécification » restent visibles en bas d'écran, et un message dit clairement que la spécification est prête. La 7e action vient seulement d'un clic sur « Envoyer » au lieu de la touche Entrée. Petit bémol : les titres de la SPEC sont moins marqués. |
| S3 | apres | Deux vraies captures pendant la construction (3/13 puis 7/13) au lieu d'une seule. Les états des étapes ont un libellé lisible par l'accessibilité, alors qu'avant ils passaient par des icônes masquées. |
| S4 | egal | Même cause compréhensible, même relance en 3 actions, même état final. |
| S5 | egal | Mêmes livrables et même décision de déploiement en 5 actions. L'onglet affiche maintenant « Déploiement (déploiement à approuver) », ce qui aide un peu. Il n'existe toujours pas de « rapport de fin » explicite. |
| S6 | egal | Explications et enregistrement confirmés de la même façon. La section « Construction » a maintenant un titre et le texte de mise à jour est plus clair. En contrepartie, la barre fixe d'enregistrement se détache moins bien du contenu qui défile dessous. |
| M1 | avant | Avant, les trois cartes et leur libellé d'action tenaient dans le premier écran. Après, la carte « Carnet de recettes » est coupée et « Ta réponse est attendue » n'est visible qu'après défilement. |
| M2 | avant | Avant, la SPEC complète et le bouton « Valider » étaient visibles sans défiler. Après, l'en-tête de la spécification est écrasé en colonne étroite, les onglets passent sur deux lignes et la SPEC est repoussée sous l'écran. |
| M3 | apres | Le bouton de relance est placé juste sous la cause, dans l'alerte, ce qui fait une action de moins. En contrepartie, les onglets passent sur deux lignes et la progression de l'étape échouée sort du premier écran. |
| M4 | egal | Même chemin en 3 actions (Menu, Réglages, fil d'Ariane) dans les deux versions. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-01-cadrage-attente.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet avec son statut, Réglages) et un fil d'Ariane ou un lien « ‹ Tableau de bord ». Seul défaut : sur les pages projet, l'onglet « Tableau de bord » de la barre de navigation reste en surbrillance (S2-01, S4-02), alors qu'on n'est plus sur le tableau de bord. |
| A2 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-03-cause.png, S5-04-decision-deploiement.png, M2-02-saisie.png | Un seul bouton plein indigo par écran : Nouveau projet, Générer, Valider et lancer, Relancer l'étape échouée, Approuver, Enregistrer. Sur mobile, le bouton principal passe à « Envoyer » dès qu'on a saisi du texte (M2-02). |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-vue-projet.png, M4-03-retour.png | Les statuts sont en clair (Échec, Cadrage, Spécification prête, Construction, Attente déploiement) et aucun code interne n'apparaît. Le seul « ok » en minuscules est dans le tableau d'audit (S5-02). |
| A4 | 0.5 | S1-01-dashboard.png, S5-02-artefacts.png, M3-02-cause.png, S3-02-construction.png | Du jargon n'est expliqué nulle part : « jetons » et « quota des 5 dernières heures » (S1-01), l'onglet « Artefacts », l'étiquette « fondations », « 2e essai » sans relance de l'utilisateur (journal M3), « scaffold: » (M3-02). Aucun document n'est identifiable comme le « rapport de fin » (journal S5). |
| A5 | 0.5 | M2-04-spec.png, M2-01-cadrage.png, S2-03-spec.png, S1-01-dashboard.png | Hiérarchie claire et bien regroupée sur desktop. Exceptions : sur mobile, le titre « Spécification générée » et son texte d'aide sont écrasés dans une colonne d'environ 130 px (M2-04), et l'onglet « Déploiement » se retrouve seul sur une 2e ligne (M2-01). Sur desktop, après la génération, la conversation est coupée par la zone de saisie qui reste collée en bas (S2-03). |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | 4 actions d'après le journal. |
| B2 | 0 | S2-01-cadrage-attente.png, S2-03-spec.png, S2-05-confirmation.png, S2-06-apres-lancement.png | 7 actions d'après le journal, pour un maximum de 6. Il faut envoyer, puis générer, puis valider, puis confirmer dans la fenêtre. S2 est un scénario critique. |
| B3 | 1 | S4-01-liste-echec.png, S4-03-cause.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord. |
| B4 | 1 | S5-04-decision-deploiement.png, M4-03-retour.png | Aucune impasse ni aucun retour arrière dans les 10 scénarios (journaux). |
| C1 | 1 | S2-02-reponse-envoyee.png, S4-04-apres-relance.png, S6-03-apres-modif.png, M3-03-relance.png | Retour immédiat à chaque action : « Chargement… », « Génération en cours… », bandeau « Relance prise en compte », « Réglages enregistrés à 14:25 ». Seule réserve : la fenêtre de confirmation est en dehors de la zone principale (journal S2). |
| C2 | 1 | S2-06-apres-lancement.png, S3-02-construction.png, M3-04-progression.png | « Étape n/13 — nom de l'étape », pourcentage, barre de progression et liste des étapes (terminée, en cours, à venir), sans ouvrir les logs. |
| C3 | 1 | S3-03-construction.png, S4-02-vue-projet.png, S4-01-liste-echec.png | Échec en rouge avec son libellé, Attente déploiement en vert avec le bandeau « Construction terminée ». Les deux sont distincts d'un coup d'œil. |
| C4 | 1 | S1-01-dashboard.png, M1-01-haut.png, M4-03-retour.png | Chaque carte porte un libellé d'action : « À relancer », « Déploiement à approuver », « Ta réponse est attendue », « Spécification à valider ». |
| C5 | 1 | S3-02-construction.png, S3-03-construction.png, M3-04-progression.png, S4-05-final.png | Progression et changements de statut arrivent sans recharger la page. |
| D1 | 1 | S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas », affiché avant les détails techniques, qui restent repliés. |
| D2 | 1 | S4-03-cause.png, M3-01-echec.png | Le bouton « Relancer l'étape échouée » est dans l'alerte elle-même, avec le conseil de demander une amélioration si l'erreur revient. |
| D3 | 0.5 | S2-05-confirmation.png | non_observe en partie. Lancer la construction est bien confirmé, avec « Revenir » sélectionné par défaut. Les autres actions irréversibles (Approuver le déploiement, Tout suspendre, suppression dans « Autres actions ») n'ont pas été déclenchées. |
| D4 | 1 | S1-02-formulaire.png, S2-01-cadrage-attente.png, M2-02-saisie.png | Bouton Créer désactivé avec l'explication « Indique un titre… », Envoyer désactivé tant que le champ est vide, avertissement « Ta réponse n'est pas encore envoyée », envoi de test désactivé avec sa raison (journal S6). |
| E1 | 0.5 | S4-02-vue-projet.png, S5-01-vue-projet.png, S1-01-dashboard.png | « Demander une amélioration » est un bouton fantôme sans fond sur S4-02 mais un bouton plein sur S5-01 et S3-03. Le fil d'Ariane change de forme (« ‹ Tableau de bord » contre « Tableau de bord › Réglages »). Sur les cartes, « 13/13 · Tâches » n'a pas le mot « Étape » que portent les autres (S1-01). |
| E2 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, M4-03-retour.png, M2-04-spec.png | Échec rouge, Attente déploiement vert, Cadrage et Spécification prête bleus : identiques dans la liste et dans la vue projet. |
| E3 | 0.5 | M3-02-cause.png, S5-02-artefacts.png | L'interface est en français. Exceptions visibles : « scaffold: … » dans les détails techniques (M3-02), « ok » et l'arborescence de fichiers en anglais (docs, design, FEATURE_AUDIT.md) dans Artefacts. |
| E4 | 0.5 | S6-01-reglages-haut.png, S1-02-formulaire.png, S4-02-vue-projet.png | Cartes, onglets et boutons suivent un même système. Les listes de choix et les cases à cocher gardent leur style navigateur (S1-02, S6-01), et les boutons secondaires changent de style d'un écran à l'autre. |
| F1 | 1 | M1-01-haut.png, M2-04-spec.png, M4-02-reglages.png | Largeur de défilement de 390 px (journal) et aucun contenu coupé. Le texte de M2-04 est tassé mais reste entier. |
| F2 | 0.5 | M3-01-echec.png, M2-01-cadrage.png, M4-01-menu.png | Boutons et éléments du menu font environ 44 px. Le lien « ‹ Tableau de bord », le lien souligné « Consommation : … » et « Détails techniques » sont de petits liens texte, nettement sous 44 px de haut. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour.png | Menu, puis Réglages, puis retour par le fil d'Ariane : M4 réussi. |
| F4 | 0.5 | S3-03-construction.png, S1-01-dashboard.png, S4-04-apres-relance.png | Texte principal bien contrasté. Estimation visuelle, sans mesure : des textes secondaires gris foncé sur fond sombre (durées « 1s » et « auto », identifiants T01, « remise à zéro à 16:22 », « attend T01 ») semblent sous 4,5:1. |
| F5 | 1 | M4-02-reglages.png, S6-02-reglages-bas.png | Les journaux ne relèvent aucun contrôle sans libellé. À noter : nom accessible des cartes en double (« 31 % 31 »), « Autres actions » et « Détails techniques » codés comme éléments génériques (des summary), éléments vides à côté des cases Context7 et Exa. |
| G1 | 0.5 | S1-01-dashboard.png, S3-03-construction.png, S6-03-apres-modif.png | Palette maîtrisée : neutres sombres, un accent indigo et des couleurs de statut. Mais le jaune sert à la fois au bandeau d'avertissement permanent et aux liens d'action des cartes, et l'indigo à la fois aux boutons principaux, au statut Construction et aux bulles de l'utilisateur. Meilleure capture : S6-03. Pire : S1-01. |
| G2 | 0.5 | S5-04-decision-deploiement.png, M2-04-spec.png, M3-01-echec.png | Rythme régulier sur desktop (meilleure capture : S5-04). Sur mobile : en-tête de spécification tassé (M2-04), « Autres actions » et « Demander une amélioration » décalés d'environ 16 px par rapport au titre (M3-01), onglet « Déploiement » isolé sur sa ligne. Grand vide sous les cartes sur S1-01. |
| G3 | 0.5 | S5-02-artefacts.png, S1-01-dashboard.png, S3-02-construction.png | Hiérarchie lisible, mais titres de page en graisse normale, peu distincts des titres de section (« Tableau de bord » contre « Tous les projets »). Titre en double « Audit de conformité » puis « Audit de conformité — passe 1 » (S5-02). Police à chasse fixe pour les identifiants et identifiants T01 très atténués. |
| G4 | 0.5 | S2-03-spec.png, S6-02-reglages-bas.png, S1-01-dashboard.png | On distingue fond, carte et élément actif. Mais tout est encadré : la barre d'onglets est une carte, « Petite modification rapide » aussi, et il y a des cartes dans les cartes (spécification dans le Cadrage, champs de clé dans les Intégrations). Meilleure capture : S1-01. Pire : S6-02. |
| G5 | 0.5 | S1-01-dashboard.png, S6-01-reglages-haut.png, S3-02-construction.png | Icônes au trait homogènes, sans emoji, et états vides soignés (S1-01, S2-06). Détails bruts : listes de choix et cases à cocher au style navigateur (S6-01), puces « ● » et « ✗ » en caractères dans le journal (S3-02), titre en double dans Artefacts. |

## Problèmes (par impact)

1. **[majeur] Spécification mal mise en page sur mobile** — critères A5, G2 ; preuves M2-04-spec.png
   - Constat : Sur 390 px, le titre « Spécification générée » et son texte d'aide sont écrasés dans une colonne étroite, à côté de « Ouvrir dans Artefacts ». L'aide s'étale sur 6 lignes de 2 ou 3 mots, juste au moment où l'utilisateur doit relire la spécification.
   - Suggestion : Sur mobile, empiler les éléments : titre sur toute la largeur, puis l'aide, puis « Ouvrir dans Artefacts » comme lien discret sous le texte ou dans un menu.
2. **[majeur] Répondre au cadrage puis lancer la construction demande 7 actions** — critères B2 ; preuves S2-02-reponse-envoyee.png, S2-03-spec.png, S2-05-confirmation.png
   - Constat : Il faut enchaîner Envoyer, puis Générer la spécification, puis Valider et lancer, puis Lancer dans une fenêtre de confirmation. Cela fait 7 actions pour un maximum de 6.
   - Suggestion : Quand l'assistant indique qu'il a ce qu'il faut, proposer « Envoyer et générer la spécification » directement depuis la zone de saisie. Autre piste : remplacer la fenêtre de confirmation par une confirmation sur place, dans le bouton lui-même (« Confirmer le lancement »).
3. **[mineur] La navigation indique « Tableau de bord » sur les pages projet** — critères A1 ; preuves S2-01-cadrage-attente.png, S4-02-vue-projet.png
   - Constat : L'onglet « Tableau de bord » de la barre du haut reste en surbrillance alors qu'on est sur la page d'un projet.
   - Suggestion : Sur les pages projet, ne mettre aucun onglet en surbrillance, ou une version atténuée qui indique la section parente.
4. **[mineur] Jargon non expliqué** — critères A4, E3 ; preuves S1-01-dashboard.png, S5-02-artefacts.png, M3-02-cause.png, M3-01-echec.png
   - Constat : Plusieurs termes ne sont expliqués nulle part : « jetons », « quota des 5 dernières heures », l'onglet « Artefacts », l'étiquette « fondations », « 2e essai » (alors que l'utilisateur n'a rien relancé), « scaffold: ». Aucun document n'est identifiable comme rapport de fin.
   - Suggestion : Ajouter une infobulle « ? » sur jetons et quota. Renommer « Artefacts » en « Livrables » et mettre en tête un « Rapport de fin » qui résume ce qui a été construit. Écrire « 1 relance automatique » plutôt que « 2e essai », et traduire « scaffold » par « mise en place ».
5. **[mineur] Onglets du projet sur deux lignes sur mobile** — critères A5, G2 ; preuves M2-01-cadrage.png, M3-03-relance.png
   - Constat : « Déploiement » se retrouve seul, centré sur une 2e ligne.
   - Suggestion : Faire défiler les onglets horizontalement avec un dégradé sur le bord, ou passer à un menu déroulant « Section : Cadrage ▾ » sur petit écran.
6. **[mineur] Le jaune a deux rôles** — critères G1 ; preuves S1-01-dashboard.png, M1-01-haut.png
   - Constat : Le même jaune saturé sert au bandeau permanent « Mode démonstration » (un avertissement) et aux liens « À relancer » et « Ta réponse est attendue » (des appels à agir).
   - Suggestion : Atténuer le bandeau de démonstration (neutre avec une icône), ou faire porter les appels à agir par la couleur d'accent.
7. **[mineur] Trop de cadres imbriqués** — critères G4 ; preuves S2-03-spec.png, S6-02-reglages-bas.png, S3-02-construction.png
   - Constat : La barre d'onglets, « Petite modification rapide », chaque section et les sous-blocs sont tous des cartes, souvent placées dans d'autres cartes.
   - Suggestion : Afficher les onglets à plat avec un soulignement, et ne garder qu'un niveau de carte par zone. Les sous-blocs se séparent par l'espacement plutôt que par un fond.
8. **[mineur] Titres peu distincts et titre en double** — critères G3 ; preuves S5-02-artefacts.png, S1-01-dashboard.png
   - Constat : Les titres de page sont en graisse normale et proches des titres de section. « Audit de conformité » et « Audit de conformité — passe 1 » s'affichent l'un sous l'autre.
   - Suggestion : Passer les titres de page en semi-gras et un cran plus grands, et fusionner les deux titres de l'audit.
9. **[mineur] Éléments mal alignés dans l'en-tête projet sur mobile** — critères G2 ; preuves M3-01-echec.png, M2-01-cadrage.png
   - Constat : « Demander une amélioration » et « Autres actions » sont décalés vers la droite par rapport au titre, chacun sur sa propre ligne.
   - Suggestion : Les aligner sur la marge du titre et les regrouper sur une seule ligne : bouton plus menu « ⋯ ».
10. **[mineur] Petites cibles tactiles sur mobile** — critères F2 ; preuves M2-01-cadrage.png, M3-01-echec.png
   - Constat : « ‹ Tableau de bord », « Consommation : … » et « Détails techniques » sont des liens texte d'environ 20 px de haut.
   - Suggestion : Agrandir la zone cliquable à 44 px de haut (marges internes) sans changer l'aspect visuel.
11. **[mineur] Textes secondaires peu contrastés** — critères F4 ; preuves S3-03-construction.png, S4-04-apres-relance.png
   - Constat : Les durées (« 1s », « auto »), les identifiants T01, « attend T01 » et « remise à zéro » sont en gris foncé sur fond sombre. Estimation visuelle, sans mesure.
   - Suggestion : Éclaircir d'un cran le gris secondaire pour viser au moins 4,5:1.
12. **[mineur] Fenêtre de confirmation hors de la zone principale** — critères F5, C1 ; preuves S2-05-confirmation.png
   - Constat : Après « Valider et lancer la construction », l'arbre d'accessibilité de la zone principale ne change pas. La fenêtre n'a été trouvée qu'en la cherchant (journal S2).
   - Suggestion : Faire de la fenêtre une vraie boîte de dialogue modale qui reçoit le focus et l'annonce aux lecteurs d'écran.
13. **[mineur] Style des boutons secondaires variable** — critères E1 ; preuves S4-02-vue-projet.png, S5-01-vue-projet.png
   - Constat : « Demander une amélioration » est un bouton fantôme sans fond sur la page en échec, mais un bouton plein sur les pages terminées.
   - Suggestion : Donner un seul style aux boutons secondaires de l'en-tête projet, quel que soit le statut.
14. **[mineur] Contrôles de formulaire au style navigateur** — critères E4, G5 ; preuves S6-01-reglages-haut.png, S1-02-formulaire.png
   - Constat : Les listes de choix gardent la flèche du navigateur et les cases à cocher le style du système, ce qui jure avec les autres composants.
   - Suggestion : Styliser listes et cases (ou utiliser des interrupteurs) dans le système visuel de l'application.
15. **[mineur] Libellés de carte incohérents** — critères E1, F5 ; preuves S1-01-dashboard.png
   - Constat : « 13/13 · Tâches 3/3 » n'a pas le mot « Étape » que portent les autres cartes, et le nom accessible répète le pourcentage (« 31 % 31 »).
   - Suggestion : Toujours écrire « Étape n/13 », et ne lire qu'une seule fois le pourcentage aux lecteurs d'écran.
