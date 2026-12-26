# Rapport du juge — 2026-12-26-iter16

**Score : 89.4 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 16.2 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 13.0 |
| Cohérence | 12 | 9.0 |
| Mobile et accessibilité | 13 | 11.7 |
| Qualité visuelle | 15 | 10.5 |

## Comparatif avec 2026-12-26-iter14 (hors score)

Aucune régression signalée.


| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | apres | Écrans identiques, mais la première réponse de l'assistant n'invite plus à cliquer sur « Générer la spécification » : elle dit simplement de répondre ci-dessous, ce qui correspond à ce qui se passe vraiment. |
| S2 | apres | Même parcours en 5 actions et SPEC identique, mais l'incohérence « clique sur Générer la spécification » alors que la SPEC est déjà générée a disparu (hésitation relevée avant, aucune après). |
| S3 | egal | Même suivi : étape n/13, pourcentage, liste des étapes, bandeau de fin avec « Voir le déploiement ». 0 action dans les deux cas. |
| S4 | egal | Écrans d'échec identiques (S4-02), même relance en 3 actions, même confirmation et même fin. |
| S5 | egal | Mêmes onglets Livrables et Déploiement, même rapport de fin et même SPEC ; le testeur d'après a en plus consulté les tâches, sans difficulté supplémentaire. |
| S6 | egal | Page de réglages identique au pixel près ; enregistrement confirmé et valeur conservée après rechargement dans les deux cas. |
| M1 | egal | Tableau de bord mobile identique, pas de débordement horizontal, le projet qui demande une action se repère tout de suite. |
| M2 | apres | La SPEC est visible sans défiler, avec « Valider et lancer la construction » juste à côté ; avant, il fallait remonter la page pour la voir, et le message de l'assistant était incohérent. |
| M3 | apres | Même nombre d'actions, mais le titre tient sur une ligne avec son statut à côté et l'en-tête est plus compact ; avant, le titre se coupait sur deux lignes. Le journal d'après ne relève aucune impasse. |
| M4 | egal | Même menu, mêmes réglages, même retour par le fil d'Ariane en 3 actions. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-05-apres-lancement.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet, Réglages) ; les pages projet et les réglages ont aussi un fil d'Ariane ou un lien « Tableau de bord » ; l'onglet actif est souligné. |
| A2 | 0.5 | S1-01-dashboard.png, S3-04-final.png, S5-02-decision-deploiement.png, M2-02-saisie.png, M2-03-spec.png, S2-03-spec.png | Un seul bouton violet dominant sur la plupart des écrans (Nouveau projet, Voir le déploiement, Approuver le déploiement, Relancer l'étape échouée). Exceptions : sur mobile, deux boutons d'envoi pendant la saisie (« Envoyer » et « Envoyer et générer la spécification ») puis « Valider et lancer la construction » présent deux fois ; sur desktop, ce bouton est en bas de la conversation, loin de la SPEC (journal S2). |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, M4-03-retour-tableau.png | Statuts en clair : Cadrage, Spécification prête, Construction, Échec, Attente déploiement ; aucun code interne visible. |
| A4 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S6-03-reglages-page-complete.png | Les termes techniques sont expliqués (« Jetons = unité de consommation de l'IA… », taille du projet, modèles Opus/Sonnet/Haiku, « fondations », ntfy avec un exemple). Petite exception : « Publier les projets en privé par défaut » n'a pas d'explication. |
| A5 | 1 | S1-01-dashboard.png, S4-02-projet-echec.png, S5-03-livrables.png | Regroupements clairs (À traiter / Constructions actives / Autres projets ; bandeau d'erreur, étapes, tâches, journal). Rien de tronqué qui empêche de comprendre. La barre « Enregistrer » fixe recouvre le dernier réglage visible (S6-01), sans gêne réelle. |
| B1 | 1 | S1-01-dashboard.png, S1-02-formulaire.png, S1-03-apres-creation.png | Création en 4 actions (Nouveau projet, titre, description, Créer et démarrer le cadrage). La 5e action du journal sert seulement à vérifier. |
| B2 | 1 | S2-01-cadrage-attente.png, S2-03-spec.png, S2-04b-confirmation.png, S2-05-apres-lancement.png | 5 actions selon le journal (≤ 6). |
| B3 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord. |
| B4 | 1 | S5-03-livrables.png, M4-03-retour-tableau.png | Les deux journaux notent 0 retour arrière et 0 impasse sur tous les scénarios. En S5, les références périmées venaient de l'outil de test, pas de l'interface. |
| C1 | 1 | S2-02-reponse-envoyee.png, S4-04-apres-relance.png, S6-02-reglages-bas-apres-modif.png, M3-03-apres-relance.png | Chaque action a un retour immédiat : « Chargement… », bandeau « Relance prise en compte » avec indicateur de chargement, « Réglages enregistrés à 21:16 », changement de statut. |
| C2 | 1 | S2-05-apres-lancement.png, S3-02-construction.png, M3-03-apres-relance.png | « Étape n/13 — nom », pourcentage, barre de progression, étape courante mise en évidence, tâches et journal lisible ; pas besoin d'ouvrir les logs. |
| C3 | 1 | S3-04-final.png, S4-02-projet-echec.png, S4-01-liste-echec.png | Échec : badge rouge, barre rouge, bandeau rouge. Fin : badge vert « Attente déploiement », barre verte à 100 %, bandeau vert « Construction terminée ». |
| C4 | 1 | S1-01-dashboard.png, S4-01-liste-echec.png, M1-01-haut.png | Section « À traiter (n) » triée par urgence, avec l'action attendue sur chaque carte (À relancer, Déploiement à approuver, Ta réponse est attendue). |
| C5 | 1 | S2-05-apres-lancement.png, S3-02-construction.png, S3-04-final.png, M3-04-progression.png | La progression avance de l'étape 3 à 6, 10 puis 13/13 sans recharger la page (journal S3 et M3). |
| D1 | 1 | S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas » apparaît avant les détails techniques, qui restent repliés. |
| D2 | 1 | S4-03-cause.png, M3-02-cause.png | « Relancer l'étape échouée » est dans le bandeau d'erreur, avec une phrase sur la suite à donner si l'erreur revient. |
| D3 | 1 | S2-04b-confirmation.png | Le lancement (qui fige la spécification) demande confirmation, et « Revenir » est sélectionné par défaut. La relance, réversible, n'en demande pas, ce qui est cohérent. L'approbation du déploiement n'a pas été testée. |
| D4 | 1 | S1-02-formulaire.png, S2-01-cadrage-attente.png, S6-03-reglages-page-complete.png | Boutons désactivés avec explication (« Indique un titre et décris ton projet… », Envoyer désactivé si le champ est vide, « Saisis une adresse de notification pour pouvoir envoyer un test »). |
| E1 | 0.5 | S2-01-cadrage-attente.png, M2-01-cadrage.png, M4-02-reglages.png, S6-01-reglages-haut.png, M2-02-saisie.png | Le retour « Tableau de bord » change de forme : lien texte avec chevron sur desktop, bouton plein avec chevron sur la page projet mobile, bouton sans chevron dans le fil d'Ariane des réglages mobiles. « Générer la spécification » devient « Envoyer et générer la spécification » sur mobile. |
| E2 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S5-02-decision-deploiement.png, M4-03-retour-tableau.png | Échec rouge, Attente déploiement vert, Cadrage et Spécification prête bleu, Construction violet : mêmes couleurs dans la liste et dans la vue projet. |
| E3 | 1 | S1-01-dashboard.png, S6-03-reglages-page-complete.png, S5-03-livrables.png | Interface en français. Seuls restent en anglais des noms propres (GitHub, Context7, Exa, ntfy), des noms de fichiers et le « ok » du rapport. |
| E4 | 0.5 | S1-01-dashboard.png, S4-02-projet-echec.png, M4-02-reglages.png, S6-03-reglages-page-complete.png | Cartes, badges, onglets et boutons homogènes dans l'ensemble. Exceptions : le fil d'Ariane des réglages mobiles mêle un bouton plein et du texte simple ; les cases à cocher des réglages semblent natives et tranchent avec le reste. |
| F1 | 1 | M1-01-haut.png, M1-02-defile.png, M3-01-echec.png | Page de 390 px de large, pas de défilement horizontal (journal). Les onglets tiennent de justesse. |
| F2 | 0.5 | M2-01-cadrage.png, M3-02-cause.png, M1-01-haut.png | Boutons principaux larges (≈ 44 px). La rangée d'onglets mobile (Cadrage … Déploiement) est serrée, avec peu d'espace entre cibles ; les métadonnées (Taille, Consommation) et les badges sont en petit texte. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | Le bouton « Menu » ouvre la navigation complète ; trois chemins mènent au tableau de bord. |
| F4 | 1 | S1-01-dashboard.png, S4-03-cause.png, S6-01-reglages-haut.png | Texte clair sur fond très sombre ; le texte secondaire gris reste lisible, y compris sur le bandeau d'erreur bordeaux. Les éléments estompés sont des contrôles désactivés. |
| F5 | 1 | S2-03-spec.png, S4-02-projet-echec.png, M4-02-reglages.png | Tous les contrôles ont un libellé (journaux). Restent deux petits écarts : le titre repliable de la SPEC prend son nom du bouton qu'il contient, et l'infobulle « En attente de » est incomplète sur les tâches. |
| G1 | 1 | S1-01-dashboard.png, S4-02-projet-echec.png, S3-04-final.png | Palette restreinte : neutres sombres, violet pour les actions principales, ambre pour « action attendue », couleurs de statut (rouge, vert, bleu). Chaque couleur garde le même rôle partout ; pas d'emoji. |
| G2 | 0.5 | S1-01-dashboard.png, M4-02-reglages.png, S3-04-final.png, S2-01-cadrage-attente.png | Rythme régulier sur le tableau de bord (meilleur écran). Zones tassées : sur mobile, le fil d'Ariane des réglages est collé au titre « Réglages ». Les pastilles d'étapes forment des lignes irrégulières, et la conversation laisse un grand vide à gauche. |
| G3 | 0.5 | S2-03-spec.png, S3-04-final.png, S1-03-apres-creation.png | Hiérarchie lisible et mono bien utilisée pour les dossiers et les numéros de tâches. Incohérences : « F1: », « critère: », « Périmètre simulé: » sans espace avant les deux-points, alors qu'ailleurs on lit « Taille : » ; un « » » se retrouve seul en début de ligne dans la description des tâches ; titres de section en graisse normale, peu distincts du texte. |
| G4 | 1 | S1-01-dashboard.png, S5-03-livrables.png, S4-02-projet-echec.png | Trois niveaux de surface nets (fond, carte, élément actif), bordures discrètes, bandeaux teintés pour les états ; contraste agréable. |
| G5 | 0.5 | S1-01-dashboard.png, S6-03-reglages-page-complete.png, S5-03-livrables.png | Icônes au trait homogènes et états vides traités (« Aucune construction en cours… »). Détails bruts : cases à cocher qui semblent natives dans les réglages, tableau du rapport avec un statut « ok » en texte simple et des « — » pour les captures. |

## Problèmes (par impact)

1. **[majeur] Action principale dédoublée ou éloignée de la SPEC** — critères A2, E1 ; preuves M2-02-saisie.png, M2-03-spec.png, S2-03-spec.png
   - Constat : Pendant la saisie mobile, deux boutons d'envoi coexistent (« Envoyer » et « Envoyer et générer la spécification »). Une fois la SPEC prête, « Valider et lancer la construction » apparaît deux fois sur mobile. Sur desktop, il n'apparaît que sous la conversation, loin de la SPEC affichée en haut.
   - Suggestion : Un seul bouton d'envoi pendant la saisie (le second en action secondaire ou dans un menu). Placer « Valider et lancer la construction » une seule fois, dans l'en-tête de la SPEC sur desktop comme sur mobile, et ne laisser que « Régénérer » sous la conversation.
2. **[mineur] Barre « Enregistrer » fixe qui masque le contenu des réglages** — critères A5 ; preuves S6-01-reglages-haut.png, S6-03-reglages-page-complete.png
   - Constat : La barre fixe du bas recouvre le réglage « Étude d'inspiration visuelle » (texte et case coupés) et, en pleine page, un réglage de « Construction ».
   - Suggestion : Ajouter en bas de page une marge égale à la hauteur de la barre ; rendre la barre semi-opaque avec une ombre pour signaler le contenu en dessous.
3. **[mineur] Réglage sans explication** — critères A4 ; preuves S6-03-reglages-page-complete.png
   - Constat : « Publier les projets en privé par défaut » est le seul réglage sans phrase d'explication.
   - Suggestion : Ajouter une ligne : « Les dépôts GitHub créés pour tes projets seront privés (visibles par toi seul). »
4. **[mineur] Espacements tassés ou irréguliers** — critères G2 ; preuves M4-02-reglages.png, S3-04-final.png, S2-01-cadrage-attente.png
   - Constat : Sur mobile, le fil d'Ariane des réglages touche le titre. Les pastilles d'étapes forment des lignes irrégulières sur desktop. Grand vide à gauche dans le fil de conversation.
   - Suggestion : Espacement constant entre fil d'Ariane et titre ; pastilles d'étapes sur une grille à colonnes fixes (ou une frise numérotée) ; limiter la largeur de la conversation.
5. **[mineur] Ponctuation et graisses typographiques incohérentes** — critères G3 ; preuves S2-03-spec.png, S1-03-apres-creation.png, S3-04-final.png
   - Constat : « F1: », « critère: », « Périmètre simulé: » sans espace avant les deux-points, alors qu'ailleurs on lit « Taille : ». Un « » » se retrouve seul en début de ligne dans la description des tâches. Titres de section en graisse normale.
   - Suggestion : Appliquer partout la typographie française (espace insécable avant « : » et à l'intérieur des guillemets) ; passer les titres de section en semi-gras.
6. **[mineur] Détails de finition bruts (cases à cocher, rapport)** — critères G5, E4 ; preuves S6-03-reglages-page-complete.png, S5-03-livrables.png
   - Constat : Les cases à cocher des réglages semblent natives ; le tableau du rapport affiche « ok » en texte simple et des tirets dans la colonne Captures.
   - Suggestion : Remplacer les cases par des interrupteurs dans le style de l'interface ; afficher le statut du rapport en badge (« Vérifiée » en vert) et masquer la colonne Captures quand elle est vide.
7. **[mineur] Onglets du projet serrés sur mobile** — critères F2 ; preuves M2-01-cadrage.png, M3-02-cause.png
   - Constat : Les cinq onglets remplissent toute la largeur avec très peu d'espace entre cibles ; « Déploiement » touche presque le bord.
   - Suggestion : Rangée d'onglets défilante horizontalement avec cibles d'au moins 44 px, ou menu déroulant de section sur petit écran.
8. **[mineur] Libellés accessibles incomplets** — critères F5 ; preuves S4-02-projet-echec.png, S2-03-spec.png
   - Constat : L'infobulle des tâches dit « En attente de » alors que le texte visible est « attend T01 » ; le titre repliable de la SPEC n'a pas de nom propre.
   - Suggestion : Infobulle complète (« En attente de T01 ») ; nom accessible explicite pour la région SPEC.
9. **[mineur] Bouton de retour au tableau de bord de style variable** — critères E1, E4 ; preuves S2-01-cadrage-attente.png, M2-01-cadrage.png, M4-02-reglages.png
   - Constat : Lien texte avec chevron sur desktop, bouton plein avec chevron sur la page projet mobile, bouton plein sans chevron dans le fil d'Ariane des réglages mobiles.
   - Suggestion : Un seul composant de retour (lien avec chevron ou fil d'Ariane), même style sur toutes les pages et tous les formats.
