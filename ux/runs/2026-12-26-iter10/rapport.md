# Rapport du juge — 2026-12-26-iter10

**Score : 85.2 / 100** (grille v2, seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 18 | 14.4 |
| Nombre d'actions | 12 | 12.0 |
| Feedback d'état | 17 | 17.0 |
| Gestion d'erreurs | 13 | 13.0 |
| Cohérence | 12 | 12.0 |
| Mobile et accessibilité | 13 | 7.8 |
| Qualité visuelle | 15 | 9.0 |

## Comparatif avec 2026-12-26-iter9 (hors score)

**4 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] M2 — Onglet « Déploiement » coupé sur mobile** ; avant M2-04-spec.png, M3-01-echec.png → après M2-04-spec.png, M3-01-echec.png
   - Constat : Avant, les 5 onglets passaient sur deux lignes et restaient tous lisibles. Après, la barre défile à l'horizontale, l'onglet Déploiement apparaît tronqué en « Dép… » à 390 px, et rien n'indique qu'on peut faire défiler.
   - Suggestion : Ajouter un dégradé ou une flèche en bord de barre pour signaler le défilement, faire défiler automatiquement jusqu'à l'onglet actif ou signalé, ou raccourcir les libellés et réduire les marges sur mobile.
2. **[RÉGRESSION mineur] M1 — Libellés d'action moins visibles sur les cartes** ; avant S1-01-dashboard.png, M1-02-defile.png → après S1-01-dashboard.png, M1-02-defile.png
   - Constat : « À relancer », « Ta réponse est attendue » et « Déploiement à approuver » passent de l'ambre, qui attirait l'attention, au bleu-violet, la même famille de couleur que les identifiants et les liens. Le bandeau « Mode démonstration » passe aussi de l'ambre au gris. Repérer le projet à traiter demande donc un peu plus d'effort.
   - Suggestion : Garder une couleur d'accent qui signale l'action (ambre) pour les libellés d'action des cartes, distincte de la couleur des liens.
3. **[RÉGRESSION mineur] S1 — Barres de progression des cartes sans nom accessible** ; avant S1-01-dashboard.png → après S1-01-dashboard.png
   - Constat : Avant, le nom accessible était maladroit mais présent (« 31 % 31 »). Après, le testeur relève des progressbar sans nom sur le tableau de bord, en desktop comme en mobile. Dans la page projet, la barre a bien un nom (« Progression 31 % »).
   - Suggestion : Donner aux barres des cartes le même aria-label que dans la page projet, par exemple « Progression 31 % ».
4. **[RÉGRESSION mineur] M2 — SPEC poussée vers le bas par le nouveau bandeau d'état** ; avant M2-04-spec.png → après M2-04-spec.png, M2-05-spec-defile.png
   - Constat : Le bandeau « La spécification est prête : relis-la ci-dessous… », placé au-dessus des onglets, fait descendre le haut de la SPEC de y=442 à y=659 sur un écran de 844 px. On ne voit que son titre et le début de l'objectif, et le testeur a dû faire défiler la page pour la lire.
   - Suggestion : Sur mobile, faire défiler automatiquement jusqu'à « Spécification générée » une fois la génération terminée, ou intégrer le message d'état dans le bloc de la SPEC au lieu d'ajouter un bandeau au-dessus des onglets.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | egal | Même parcours et même première réponse de cadrage. L'action de plus vient d'une vérification facultative du testeur ; seule nouveauté négative, les barres de progression des cartes n'ont plus de nom accessible. |
| S2 | apres | 6 actions au lieu de 7. La SPEC a une vraie hiérarchie de titres, et un bandeau vert « La spécification est prête » confirme l'état. La fenêtre de confirmation reste en dehors de main dans les deux versions. |
| S3 | egal | Même liste de 13 étapes, même barre et même bandeau de fin. La barre de progression a maintenant un nom accessible, mais la construction est plus rapide et on voit moins d'étapes intermédiaires. |
| S4 | apres | « 1 relance », avec une infobulle explicative, remplace le « 2e essai » qui faisait croire à une relance déjà faite. La relance est confirmée par un message ; même nombre d'actions. |
| S5 | apres | Un document « Rapport de fin » existe et l'onglet s'appelle « Livrables » : le testeur n'a plus hésité à trouver le rapport, et il a trouvé les tâches dans Construction. |
| S6 | apres | Même page et même confirmation d'enregistrement. Le fil d'Ariane est présent et l'effet du réglage se vérifie directement sur le tableau de bord (0/3). |
| M1 | egal | La carte « Suivi de plantes » porte maintenant le mot « Étape », mais les libellés d'action, passés de l'ambre au bleu, se repèrent moins bien et les barres de progression ont perdu leur nom accessible. |
| M2 | egal | L'en-tête de la SPEC n'est plus écrasé en colonne étroite et la lisibilité s'améliore, mais le nouveau bandeau pousse la SPEC vers le bas (y=659 contre 442) et l'onglet Déploiement est coupé. |
| M3 | apres | Même parcours en 4 actions. « 1 relance » avec son explication remplace « 2e essai », plus clair ; seul défaut nouveau, l'onglet « Dép… » tronqué. |
| M4 | egal | Même parcours en 3 actions : menu, puis Réglages, puis retour par le fil d'Ariane. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S2-03-spec.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet + pastille de statut, Réglages) et un fil d'Ariane ou un lien « ‹ Tableau de bord » ; l'onglet actif est souligné. |
| A2 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-projet-echec.png, S3-03-final.png, S5-04-decision-deploiement.png, M2-05-spec-defile.png | Une seule action en violet par écran : Nouveau projet, Générer la spécification, Valider et lancer la construction, Relancer l'étape échouée, Voir le déploiement, Approuver le déploiement, Enregistrer. Les autres actions sont en gris ou sans fond. |
| A3 | 1 | S4-01-liste-echec.png, S2-03-spec.png, M4-03-retour-tableau.png | Statuts en clair : Cadrage, Spécification prête, Construction, Attente déploiement, Échec. Seule exception, cantonnée aux détails techniques : « scaffold: » (M3-02-cause.png). |
| A4 | 0.5 | S1-01-dashboard.png, S2-05-apres-validation.png, S3-03-final.png, S5-02-livrables.png | Les textes d'aide sont bons (réglages, formulaire, confirmations). Restent sans explication : « jetons » et « Quota des 5 dernières heures », les identifiants en police à chasse fixe (convertisseur-echec), le badge « fondations », la durée « auto », « Audit de conformité — passe 1 », le chemin /tmp/ux/ws/…, et la différence entre « Petite modification rapide » et « Demander une amélioration ». |
| A5 | 0.5 | S1-01-dashboard.png, M2-01-cadrage.png, M2-03-reponse.png, M3-01-echec.png | Bonne hiérarchie sur ordinateur. Sur mobile, la zone de saisie recouvre le fil de discussion (les questions de l'assistant sont coupées), les onglets sont tronqués (« Dép… »), et l'en-tête du projet repousse le contenu sous 400 à 680 px. |
| B1 | 1 | S1-02-formulaire.png, S1-03-apres-creation.png | Le projet est créé et le cadrage démarre en 4 actions (ouvrir, titre, description, créer). Le journal en compte 5, mais la 5e est un retour au tableau de bord pour vérifier. |
| B2 | 1 | S2-03-spec.png, S2-04-apres-validation.png, S2-05-apres-validation.png | 6 actions selon le journal, ce qui respecte la limite de 6. |
| B3 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S4-04-apres-relance.png | 3 actions depuis le tableau de bord (carte, onglet ouvert directement, Relancer). |
| B4 | 1 | S5-01-projet.png, M4-03-retour-tableau.png | 0 retour arrière et 0 impasse dans les 10 scénarios. Une hésitation en S2 : la fenêtre de confirmation se trouve hors de la zone principale (main). |
| C1 | 1 | S2-04-apres-validation.png, S4-04-apres-relance.png, S6-03-apres-modif.png, M2-04-spec.png | Retours immédiats : « Chargement… », « Génération en cours… », bandeau « Relance prise en compte » avec indicateur de chargement, « Réglages enregistrés à 14:43 ». |
| C2 | 1 | S2-05-apres-validation.png, S3-02-construction.png, M3-04-progression.png | « Étape 6/13 — Implémentation (0/3 tâches) », pourcentage, barre, liste des étapes avec leur état et tâche en cours dans l'en-tête. Pareil sur mobile. |
| C3 | 1 | S3-03-final.png, S4-02-projet-echec.png, S4-01-liste-echec.png | Échec : pastille, barre et encadré en rouge. Fin : pastille verte « Attente déploiement », barre verte 100 % et bandeau de fin. Chaque état combine une couleur et un libellé. |
| C4 | 1 | S1-01-dashboard.png, M1-01-haut.png, M4-03-retour-tableau.png | Chaque carte affiche l'action attendue : « À relancer », « Déploiement à approuver », « Ta réponse est attendue », « Spécification à valider ». Elles ne sont toutefois ni regroupées ni triées par priorité. |
| C5 | 1 | S3-02-construction.png, S3-03-final.png, S4-05-final.png | La progression, les statuts et le bandeau de fin se mettent à jour sans recharger la page (journal S3 et S4). |
| D1 | 1 | S4-03-cause.png, M3-01-echec.png, S4-01-liste-echec.png | « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas » plus une piste. Les logs sont repliés sous « Détails techniques ». |
| D2 | 1 | S4-03-cause.png, M3-02-cause.png | « Relancer l'étape échouée » est dans l'encadré d'erreur ; « Demander une amélioration » est proposé en second recours. |
| D3 | 1 | S2-04-apres-validation.png | Le lancement de la construction, qui fige la spécification, demande une confirmation claire (Revenir / Lancer). Non testés : suppression, approbation du déploiement, Tout suspendre. |
| D4 | 1 | S1-02-formulaire.png, S1-03-apres-creation.png, S6-02-reglages-bas.png | Création impossible tant que le formulaire est incomplet, avec un message explicatif. « Envoyer » est désactivé quand le champ est vide. Enregistrement de clé et « Envoyer un test » sont désactivés avec une raison affichée (« clé requise pour activer »). |
| E1 | 1 | S2-01-cadrage-attente.png, M2-01-cadrage.png, S4-02-projet-echec.png, M3-02-cause.png | Libellés et styles identiques sur ordinateur et mobile (Générer la spécification, Relancer l'étape échouée, Suspendre, Autres actions). Seul bouton propre au mobile observé : « Envoyer et générer la spécification » (M2-02-saisie.png). |
| E2 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S5-01-projet.png, M4-03-retour-tableau.png, M2-04-spec.png | Mêmes couleurs de pastille dans la liste et dans la vue projet : rouge Échec, vert Attente déploiement, bleu Cadrage et Spécification prête, violet Construction. |
| E3 | 1 | S6-01-reglages-haut.png, S5-02-livrables.png, M3-02-cause.png | Interface en français. Restent quelques termes anglais : « scaffold: » dans les détails techniques, « ok » dans le rapport, et des noms de fichiers ou de services (inévitables). |
| E4 | 1 | S1-01-dashboard.png, S3-03-final.png, S6-01-reglages-haut.png, M3-01-echec.png | Même système partout : bouton principal violet, boutons secondaires gris, cartes arrondies, pastilles, onglets soulignés en violet, icônes au trait. |
| F1 | 0.5 | M2-01-cadrage.png, M3-01-echec.png, M3-04-progression.png, M2-03-reponse.png | Aucun défilement horizontal (390 px, d'après le journal). Mais l'onglet « Déploiement » est coupé (« Dép… ») sur toutes les pages projet, et la zone de saisie masque une partie des messages. |
| F2 | 0.5 | M1-01-haut.png, M3-01-echec.png, M4-01-menu.png | Les boutons principaux, le menu et les champs mesurent environ 44 px ou plus, et le texte est lisible. Le lien « ‹ Tableau de bord », « Autres actions » et « Détails techniques » sont de petites cibles en texte seul. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png, M4-03-retour-tableau.png | M4 réussi : le bouton Menu ouvre la navigation complète, puis le fil d'Ariane ramène au tableau de bord. |
| F4 | 0.5 | S1-01-dashboard.png, S3-03-final.png, S2-01-cadrage-attente.png | Le texte principal est bien contrasté. Le texte de troisième niveau (durées « 1s » et « auto », « remise à zéro à 16:40 », horodatages, « attend T01 », textes indicatifs des champs) est gris foncé sur fond presque noir, ce qui est limite. |
| F5 | 0.5 | S1-01-dashboard.png, M1-01-haut.png, S6-02-reglages-bas.png | Sans nom accessible : les barres de progression des cartes du tableau de bord, et deux éléments cliquables des « Intégrations optionnelles » (repérés par le testeur sous e900 et e916). « Autres actions », « Détails techniques », docs et design sont cliquables sans rôle de bouton. |
| G1 | 1 | S1-01-dashboard.png, S4-02-projet-echec.png, M4-03-retour-tableau.png | Palette restreinte : neutres sombres, un accent violet (action et élément actif) et des couleurs de statut (rouge, vert, bleu). Aucun emoji coloré. Seul chevauchement : le violet sert aussi au statut Construction. L'écran le moins harmonieux est l'encadré d'échec, rouge-brun et massif. |
| G2 | 0.5 | S1-01-dashboard.png, S6-01-reglages-haut.png, M2-01-cadrage.png, M3-01-echec.png | Rythme régulier sur ordinateur (meilleur exemple : S1-01). En revanche, la colonne des réglages est plus étroite et décalée par rapport au reste ; sur mobile, l'en-tête du projet est tassé, « Autres actions » est mal aligné et la zone de saisie chevauche les messages (pire exemple : M2-01). |
| G3 | 0.5 | S1-01-dashboard.png, S2-03-spec.png, S5-02-livrables.png | Hiérarchie lisible, mais presque tout est en graisse normale : les titres de section (« Tous les projets », « Tâches ») se distinguent peu. Le titre de la spécification est plus grand que celui de la page. Les identifiants et les numéros de tâche (T01) en chasse fixe sont bien traités. |
| G4 | 0.5 | S1-01-dashboard.png, S6-02-reglages-bas.png, M2-03-reponse.png | Surfaces fond / carte / élément actif discrètes et lisibles (S1-01). Mais des cartes sont imbriquées dans des cartes (réglages, spécification), et sur mobile la zone de saisie se confond avec le fil de discussion, sans séparation. |
| G5 | 0.5 | S3-03-final.png, S1-02-formulaire.png, S6-01-reglages-haut.png, M2-01-cadrage.png | Aspect soigné : icônes au trait homogènes, état vide soigné (« Aucune construction en cours »). Détails bruts : listes déroulantes et cases à cocher natives sur fond sombre, durées « auto », mise en page mobile du chat non finie. |

## Problèmes (par impact)

1. **[majeur] Onglets du projet tronqués sur mobile : « Déploiement » invisible** — critères A5, F1 ; preuves M2-01-cadrage.png, M3-01-echec.png, M3-04-progression.png
   - Constat : Sur 390 px, la rangée d'onglets s'arrête sur « Dép… », sans indication qu'elle défile. L'onglet de la prochaine action (approuver le déploiement) n'est jamais visible en entier.
   - Suggestion : Raccourcir les libellés ou passer à des icônes avec libellé, ajouter un dégradé et une flèche pour montrer qu'on peut faire défiler, ou remplacer les onglets par un sélecteur. Faire défiler automatiquement jusqu'à l'onglet actif ou à celui qui attend une action.
2. **[majeur] Sur mobile, la zone de saisie du chat recouvre la conversation** — critères A5, F1, G4 ; preuves M2-01-cadrage.png, M2-03-reponse.png, M2-05-spec-defile.png
   - Constat : Le bloc fixe (champ de saisie, Envoyer, Générer) cache la fin du dernier message de l'assistant : questions et consigne « Quand tu es prêt… » sont coupées, sans séparation visuelle.
   - Suggestion : Réserver sous la conversation un espace égal à la hauteur du bloc de saisie, faire défiler jusqu'au dernier message, et séparer visuellement le bloc (bordure ou ombre en haut). Sur mobile, regrouper éventuellement les deux boutons secondaires.
3. **[majeur] Vocabulaire technique non expliqué** — critères A4 ; preuves S1-01-dashboard.png, S2-05-apres-validation.png, S3-03-final.png, S5-02-livrables.png
   - Constat : « jetons », « Quota des 5 dernières heures », « Réserver du quota », identifiants en police à chasse fixe, badge « fondations », durée « auto », « passe 1 », chemin /tmp/…, sans explication. « Petite modification rapide » et « Demander une amélioration » coexistent sans que la différence soit dite.
   - Suggestion : Ajouter une info-bulle ou une ligne d'aide pour le quota et les jetons (« unité de consommation de l'IA »). Masquer l'identifiant ou l'étiqueter « nom du dossier ». Remplacer « auto » par « vérification automatique ». Ajouter un sous-titre d'une ligne sous chacune des deux actions de modification.
4. **[mineur] En-tête du projet trop haut sur mobile, « Autres actions » mal aligné** — critères A5, G2 ; preuves M3-01-echec.png, M2-01-cadrage.png
   - Constat : Bandeau démo, retour, titre, informations, bouton d'action puis « Autres actions » sur sa propre ligne : le contenu de l'onglet commence vers 680 px de haut. « Autres actions » est décalé par rapport à la marge.
   - Suggestion : Sur mobile, mettre « Autres actions » sous forme d'icône « ⋯ » à côté du titre, rendre le bandeau démo repliable une fois lu, et aligner tous les éléments sur la même marge.
5. **[mineur] Code interne « scaffold: » visible dans la cause d'échec** — critères A3, E3 ; preuves M3-02-cause.png
   - Constat : Les détails techniques affichent « scaffold: 3 tests ne passent pas », mélange d'un nom d'étape interne en anglais et de français.
   - Suggestion : Afficher le nom d'étape traduit (« Mise en place du projet ») et réserver les identifiants internes au journal brut.
6. **[mineur] Après génération sur mobile, la spécification n'est pas amenée à l'écran** — critères A5, C1 ; preuves M2-04-spec.png, M2-05-spec-defile.png
   - Constat : La page reste en haut alors que le message dit « relis-la ci-dessous ». Le contenu de la spécification commence en bas de l'écran et le bouton « Valider » se trouve sous la conversation (journal M2).
   - Suggestion : Faire défiler automatiquement jusqu'au bloc « Spécification générée » à la fin de la génération, ou placer un bouton « Lire la spécification » dans le message de confirmation.
7. **[mineur] Les projets qui attendent une action ne sont pas mis en avant** — critères C4 ; preuves M1-01-haut.png, M4-03-retour-tableau.png
   - Constat : Les actions attendues (« À relancer », « Déploiement à approuver », « Ta réponse est attendue ») ont toutes le même style de lien, et les cartes ne sont ni groupées ni triées par urgence. Sur mobile, il faut défiler pour toutes les voir.
   - Suggestion : Ajouter en tête une section ou un filtre « À traiter (n) », ou trier les cartes en mettant d'abord celles qui attendent l'utilisateur, avec un indicateur visuel sur la carte.
8. **[mineur] Hiérarchie typographique peu marquée** — critères G3 ; preuves S1-01-dashboard.png, S2-03-spec.png
   - Constat : Titres de page et de section en graisse normale, à peine plus grands que le texte. Le titre de la spécification (« Spécification — Projet simulé ») est plus grand que le titre de la page.
   - Suggestion : Définir 3 ou 4 niveaux fixes (titre de page en semi-gras, titres de section en semi-gras plus petits, texte, légende) et ramener les titres affichés dans la spécification sous le titre de page.
9. **[mineur] Contrôles natifs et détails non finis** — critères G5 ; preuves S1-02-formulaire.png, S6-01-reglages-haut.png, S3-03-final.png
   - Constat : Listes déroulantes et cases à cocher natives (flèches et cases système) au milieu de composants personnalisés. Durées « auto » en gris à côté des durées « 1s ».
   - Suggestion : Harmoniser listes et cases avec le reste du système visuel (flèche au trait, case violette arrondie) et traiter les étapes automatiques avec une icône ou un libellé explicite.
10. **[mineur] Texte de troisième niveau peu contrasté** — critères F4 ; preuves S1-01-dashboard.png, S3-03-final.png, S4-04-apres-relance.png
   - Constat : Durées, horodatages, « remise à zéro à … », « attend T01 » et textes indicatifs des champs sont en gris foncé sur fond presque noir.
   - Suggestion : Éclaircir d'un cran le gris le plus faible pour viser un contraste d'au moins 4,5:1, et le réserver aux informations vraiment accessoires.
11. **[mineur] Petites cibles tactiles sur mobile** — critères F2 ; preuves M3-01-echec.png, M2-01-cadrage.png
   - Constat : « ‹ Tableau de bord », « Autres actions » et « Détails techniques » sont des liens texte d'environ 20 à 30 px de haut.
   - Suggestion : Donner à ces éléments une zone cliquable d'au moins 44 px de haut (marge interne) sans changer leur apparence.
12. **[mineur] Contrôles sans nom ou sans rôle accessible** — critères F5 ; preuves S1-01-dashboard.png, M1-01-haut.png, S6-02-reglages-bas.png
   - Constat : Les barres de progression des cartes du tableau de bord n'ont pas de nom (dans la page projet, elles en ont un). Deux éléments cliquables des Intégrations n'ont aucun nom. « Autres actions », « Détails techniques », docs et design sont cliquables sans rôle de bouton. La fenêtre de confirmation se trouve hors de la zone principale et n'a pas été repérée par le testeur.
   - Suggestion : Nommer les barres « Progression NN % » comme dans la page projet, exposer ces éléments comme de vrais boutons avec un libellé, et annoncer la fenêtre de confirmation en y plaçant le focus.
