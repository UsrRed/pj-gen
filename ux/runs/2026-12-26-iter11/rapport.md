# Rapport du juge — 2026-12-26-iter11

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

## Comparatif avec 2026-12-26-iter10 (hors score)

**5 régression(s) — à traiter EN PRIORITÉ par le correcteur :**

1. **[RÉGRESSION mineur] S2 — Hiérarchie des titres de la SPEC aplatie** ; avant S2-03-spec.png, M2-04-spec.png → après S2-03-spec.png, S5-03-spec.png, M2-04-spec.png
   - Constat : Avant, « Objectif », « Fonctionnalités » et « Hors périmètre » étaient de vrais titres, plus gros que le texte, et le titre principal était bien plus grand. Après, ils ont à peu près la taille du texte courant. On distingue moins bien les sections de la SPEC, sur desktop comme dans Livrables et sur mobile.
   - Suggestion : Redonner aux titres markdown (h1/h2) de la SPEC une taille et une graisse nettement supérieures au corps du texte.
2. **[RÉGRESSION mineur] S2 — La consigne pour ajuster la SPEC a disparu de son bloc** ; avant S2-03-spec.png → après S2-03-spec.png
   - Constat : La phrase « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant » n'est plus sous « Spécification générée ». Le message de statut qui la remplace ne dit plus qu'on peut modifier la SPEC avant de la valider.
   - Suggestion : Ajouter au message de statut une courte mention du type « …ou ajuste-la via le chat puis régénère ».
3. **[RÉGRESSION mineur] M1 — « Constructions actives » relégué en bas du tableau de bord mobile** ; avant M1-01-haut.png → après M1-01-tableau.png, M1-02-defile.png
   - Constat : Sur mobile, la section « Constructions actives (0/2) » s'affiche maintenant sous « Autres projets » et le bloc quota, tout en bas d'une page de 1379 px. Une construction en cours ne se voit donc plus sans défiler. En plus, l'ordre de lecture pour l'accessibilité (avant « À traiter ») ne correspond plus à l'ordre affiché.
   - Suggestion : Afficher « Constructions actives » juste sous « À traiter » quand une construction tourne, et aligner l'ordre du DOM sur l'ordre visuel.
4. **[RÉGRESSION mineur] M2 — « Autres actions » réduit à une icône sans texte sur mobile** ; avant M2-01-cadrage.png, M3-01-echec.png → après M2-01-cadrage.png, M3-01-echec.png
   - Constat : Le bouton qui affichait « ⋯ Autres actions ⌄ » n'est plus qu'un « ⋯ » isolé en haut à droite, à côté du fil d'Ariane. Il gagne de la place mais se repère moins bien.
   - Suggestion : Garder le nom accessible « Autres actions » et envisager un court libellé visible, ou au moins une zone tactile plus marquée.
5. **[RÉGRESSION mineur] M1 — Bandeau démo raccourci sur mobile : l'avertissement sur le contenu a disparu** ; avant M1-01-haut.png → après M1-01-tableau.png
   - Constat : Le bandeau est passé de « …sont simulées — leur contenu ne reflète pas ta demande » à « aucune IA appelée, tout est simulé ». Sur mobile, l'utilisateur n'est plus prévenu que la SPEC et les réponses ne correspondent pas à sa demande.
   - Suggestion : Garder la mention « le contenu ne reflète pas ta demande », même en version courte.

| Scénario | Meilleur | Pourquoi |
|---|---|---|
| S1 | apres | Même parcours de création. Le tableau de bord de départ a gagné la section « À traiter » et l'explication des jetons, et n'a plus de barre de progression sans nom. |
| S2 | egal | Même nombre d'actions et même hésitation sur la fenêtre de confirmation. Le message « spécification prête » est mieux placé, dans le bloc SPEC, et la zone de saisie reste en bas de l'écran. En contrepartie, les titres de la SPEC sont aplatis et la consigne pour l'ajuster a disparu. |
| S3 | apres | Trois instants intermédiaires capturés au lieu de deux. Le journal montre son contenu dès l'étape en cours, et « auto » devient « automatique », plus clair. |
| S4 | apres | Mêmes 3 actions. La carte en échec est en tête de « À traiter » et « Détails techniques » a un chevron qui montre qu'il se déplie. |
| S5 | egal | Mêmes écrans Livrables et Déploiement, même rapport de fin. Seul changement visible : la SPEC affichée dans Livrables a des titres moins hiérarchisés. |
| S6 | egal | Page de réglages pratiquement identique. L'enregistrement est confirmé de la même façon dans les deux tours. |
| M1 | apres | « À traiter (3) » et les cartes à liseré permettent de repérer tout de suite les projets à débloquer. En revanche, « Constructions actives » est relégué tout en bas. |
| M2 | apres | La SPEC est visible sans défiler après la génération, ce qui supprime l'incohérence « ci-dessous » d'avant. Le débordement des onglets est maintenant signalé par un chevron. |
| M3 | apres | L'en-tête est plus compact : l'alerte d'échec et « Relancer l'étape échouée » remontent d'environ 75 px. Le parcours est identique, en 4 actions. |
| M4 | egal | Même chemin en 3 actions. Le menu se referme seul et il y a trois façons de revenir au tableau de bord dans les deux tours. |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-dashboard.png, S4-02-vue-projet.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (Tableau de bord, nom du projet + badge de statut, Réglages), un fil d'Ariane et un onglet actif ; la fenêtre de création est titrée « Nouveau projet ». |
| A2 | 1 | S1-01-dashboard.png, S2-03-spec.png, S4-02-vue-projet.png, S5-04-decision-deploiement.png, M3-01-echec.png | Un seul bouton plein violet par écran (Nouveau projet, Valider et lancer la construction, Relancer l'étape échouée, Voir le déploiement, Approuver le déploiement, Enregistrer) ; les autres actions sont secondaires ou discrètes. |
| A3 | 1 | S1-01-dashboard.png, S2-03-spec.png, S3-04-final.png | Statuts en clair : Cadrage, Spécification prête, Construction, Attente déploiement, Échec ; étapes « terminée / en cours / à venir ». Aucun code interne visible. |
| A4 | 0.5 | S3-02-implementation.png, S4-02-vue-projet.png, S6-01-reglages-haut.png | Les jetons, le cadrage et les services externes sont expliqués. Restent non expliqués : l'étiquette « fondations », les codes T01 à T03, le nom technique en police à chasse fixe (convertisseur-echec), « gabarit du projet » dans Réglages, « arrêt anormal » dans le journal, et la ligne d'en-tête « Implémentation T03 » / « Mise en place du projet », affichée sans libellé. |
| A5 | 0.5 | S4-02-vue-projet.png, M1-02-defile.png, M2-03-reponse.png, S5-02-livrables-rapport.png | Groupes clairs en général. Exceptions : en haut de l'onglet Construction, la carte « Petite modification rapide » passe avant la progression, même en cas d'échec. Sur mobile, le quota et « Constructions actives » sont relégués en bas, et « Taille proposée » est à moitié cachée par la zone de saisie (M2-03). Les tâches n'apparaissent pas dans Livrables, à part le fichier tasks.json. |
| B1 | 1 | S1-02-formulaire.png, S1-04-premiere-reponse.png | 3 actions (journal desktop S1). |
| B2 | 1 | S2-01-cadrage.png, S2-03-spec.png, S2-05-construction-lancee.png | 6 actions depuis le tableau de bord : carte, saisie, Envoyer, Générer, Valider, Lancer. Le journal énumère 7 éléments si l'on inclut le retour par le fil d'Ariane ; décompté ici depuis le tableau de bord, comme pour B1 et B3. |
| B3 | 1 | S4-01-liste-echec.png, S4-04-apres-relance.png, M3-03-relance.png | Depuis le tableau de bord : 2 actions (carte, Relancer) ; 3 selon le journal. Mobile : 3 utiles, en plus de l'ouverture facultative des détails. |
| B4 | 1 | S2-05-construction-lancee.png, M4-02-reglages.png | 0 retour arrière et 0 impasse dans les deux journaux (une hésitation en S2, sans retour arrière). |
| C1 | 1 | S2-04-apres-validation.png, S4-04-apres-relance.png, S6-03-apres-modification.png, M3-03-relance.png | Chaque action a un retour visible : Chargement…, Génération en cours…, fenêtre de confirmation affichée sur un fond assombri, bannière « Relance prise en compte », « Réglages enregistrés à 15:00 ». |
| C2 | 1 | S2-05-construction-lancee.png, S3-02-implementation.png, S3-03-audit.png | « Étape n/13 — nom », pourcentage, barre de progression, puces d'étapes avec leur état et leur durée, liste des tâches : tout est visible sans ouvrir le journal. |
| C3 | 1 | S3-04-final.png, S4-02-vue-projet.png, S4-01-liste-echec.png | Échec : badge, barre et texte en rouge, plus une alerte. Prêt à déployer : badge vert, barre verte à 100 % et bannière verte. Les deux se distinguent d'un coup d'œil. |
| C4 | 1 | S1-01-dashboard.png, M1-01-tableau.png | Section « À traiter (n) » triée par urgence, chaque carte précisant l'action attendue (À relancer, Déploiement à approuver, Ta réponse est attendue). |
| C5 | 1 | S3-02-implementation.png, S3-04-final.png, M3-03-relance.png | La progression avance d'elle-même (S3 en observation seule, sans recharger). Le rechargement de S6 servait uniquement à vérifier la persistance. |
| D1 | 1 | S4-03-cause.png, S4-01-liste-echec.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué — 3 tests ne passent pas » apparaît avant le lien « Détails techniques », replié, sur la carte comme dans la vue projet. |
| D2 | 1 | S4-03-cause.png, M3-02-cause.png | « Relancer l'étape échouée » se trouve dans l'alerte elle-même, avec la consigne de repli (demander une amélioration). |
| D3 | 1 | S2-04-apres-validation.png | Le lancement, irréversible puisqu'il fige la spécification, demande confirmation (« Revenir » est sélectionné par défaut). La relance, non destructive, n'en demande pas, ce qui est cohérent. « Approuver le déploiement » et « Tout suspendre » n'ont pas été cliqués : aucun contre-exemple observé. |
| D4 | 1 | S1-02-formulaire.png, M2-01-cadrage.png, S6-02-reglages-bas.png | Le bouton de création reste désactivé tant que le formulaire est incomplet, avec un message explicatif. « Envoyer » est désactivé si le champ est vide. Les boutons « Envoyer un test » et « Enregistrer la clé » sont désactivés et expliquent pourquoi. |
| E1 | 1 | S3-04-final.png, S4-02-vue-projet.png, S5-02-livrables-rapport.png | Mêmes libellés et même style d'une vue à l'autre : Demander une amélioration, Autres actions, Suspendre, Voir le déploiement, lien Tableau de bord. |
| E2 | 1 | S4-01-liste-echec.png, S4-02-vue-projet.png, S5-02-livrables-rapport.png, M1-01-tableau.png | Même couleur par statut sur les cartes et dans les vues projet : Échec en rouge, Attente déploiement en vert, Cadrage en bleu. |
| E3 | 1 | S6-02-reglages-bas.png, S5-02-livrables-rapport.png | Interface en français. Seuls restent des noms propres (GitHub, Context7, Exa, ntfy, Opus) et des noms de fichiers. |
| E4 | 1 | S1-01-dashboard.png, S3-04-final.png, S6-01-reglages-haut.png | Cartes arrondies, onglets, boutons pleins ou fantômes et badges cohérents partout. Les contrôles natifs (listes, cases) sont relevés en G5. |
| F1 | 0.5 | M2-01-cadrage.png, M3-01-echec.png, M2-03-reponse.png | Pas de défilement horizontal de la page, mais la barre d'onglets déborde (401 px pour 358 px visibles) : « Déploiement » est coupé en « Dé… », avec sa pastille. Dans M2-03, « Taille proposée » est partiellement masquée par la zone de saisie. |
| F2 | 0.5 | M3-01-echec.png, M4-01-menu.png, M1-01-tableau.png | Les boutons principaux et les entrées du menu font environ 44 px ou plus. En revanche, le lien « Tableau de bord » du fil d'Ariane, le bouton « ⋯ » et le lien « Détails techniques » sont petits ; les métadonnées sont en petit corps (environ 12–13 px). |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png | M4 réussi en 3 actions via le Menu ; trois chemins de retour au tableau de bord. |
| F4 | 0.5 | S1-01-dashboard.png, S3-04-final.png, S1-04-premiere-reponse.png | Texte principal bien contrasté. Texte secondaire gris foncé sur fond presque noir, à la limite du lisible : « remise à zéro à 16:57 », heures des messages, nom technique en police à chasse fixe, mention « automatique », badge « Construction » violet sur violet sombre. |
| F5 | 0.5 | M2-01-cadrage.png, S5-02-livrables-rapport.png | Selon les journaux : le chevron cliquable des onglets mobiles est masqué à l'accessibilité (aria-hidden), les dossiers « docs » et « design » sont cliquables sans rôle bouton, et la pastille « connecté » n'a pas de rôle. Les autres contrôles ont un libellé. |
| G1 | 0.5 | S1-01-dashboard.png, S3-04-final.png, S4-02-vue-projet.png | Palette sombre maîtrisée, un accent violet. Mais certains rôles se chevauchent : le violet sert à la fois d'accent et de statut « Construction » ; le cyan sert pour l'info, le badge Cadrage et l'étiquette « fondations » ; la bordure ambre des cartes « À traiter » s'ajoute au rouge et au vert des statuts (carte Échec : ambre et rouge côte à côte). Écran le plus sobre : S5-04. |
| G2 | 0.5 | S1-01-dashboard.png, S6-01-reglages-haut.png, S3-03-audit.png, S5-04-decision-deploiement.png | Rythme régulier sur le tableau de bord (meilleur exemple). Mais Réglages utilise une colonne étroite et décalée par rapport aux autres pages ; les puces d'étapes passent à la ligne en rangées irrégulières ; S5-04 laisse un grand vide. |
| G3 | 0.5 | S1-01-dashboard.png, S4-02-vue-projet.png, S6-01-reglages-haut.png | Hiérarchie lisible, mais les titres sont en graisse légère, proches des intertitres (« Constructions actives » est à peine plus grand que le corps) ; certaines lignes de texte sont très longues sur desktop (explication des jetons, « Petite modification rapide », sur environ 1 100 px). Usage correct de la police à chasse fixe pour les noms techniques et les codes de tâche. |
| G4 | 1 | S2-03-spec.png, S4-02-vue-projet.png, S3-02-implementation.png | Niveaux de surface nets et discrets (fond, carte, bloc imbriqué, puce active surlignée), très peu de bordures ; alertes teintées (rouge, vert, violet) bien séparées. |
| G5 | 0.5 | S3-02-implementation.png, S3-03-audit.png, S6-01-reglages-haut.png, M1-02-defile.png | Pictogrammes homogènes et état vide du journal bien traité. Détails bruts : listes déroulantes et cases à cocher au style par défaut du navigateur, symboles texte « ● » et « ✓ » dans le journal, deux puces surlignées en même temps (S3-03), espace manquant « en cours.Une » (M1), chevron sur dégradé dans les onglets mobiles. |

## Problèmes (par impact)

1. **[majeur] Onglets du projet tronqués sur mobile : « Déploiement » est coupé** — critères F1, A5 ; preuves M2-01-cadrage.png, M3-01-echec.png, M4-01-menu.png
   - Constat : La barre d'onglets mesure 401 px pour 358 px visibles. Le 5e onglet s'affiche « Dé… » avec un chevron sur dégradé, si bien que la pastille « déploiement à approuver » n'est pas visible.
   - Suggestion : Sur mobile, raccourcir les libellés ou remplacer la barre par un sélecteur (liste « Section : Cadrage ▾ »). À défaut, faire défiler automatiquement jusqu'à l'onglet actif ou signalé, et réserver la pastille d'alerte à un emplacement toujours visible.
2. **[majeur] Contrôles cliquables sans rôle ni nom accessible** — critères F5 ; preuves M2-01-cadrage.png, S5-02-livrables-rapport.png
   - Constat : Le chevron des onglets mobiles est cliquable mais masqué à l'accessibilité (aria-hidden). Les dossiers « docs » et « design » de l'arborescence sont des éléments génériques cliquables, sans rôle bouton. La pastille « connecté » n'a qu'un titre.
   - Suggestion : Donner au chevron un libellé (« Onglets suivants ») ou le rendre purement décoratif et non cliquable. Présenter les dossiers comme des boutons repliables avec leur état (ouvert/fermé). Présenter « connecté » comme un statut lisible.
3. **[mineur] La carte « Petite modification rapide » passe avant la progression** — critères A5 ; preuves S4-02-vue-projet.png, S2-05-construction-lancee.png, M3-01-echec.png
   - Constat : En tête de l'onglet Construction, cette carte apparaît pendant la construction et même en cas d'échec, au-dessus de la barre d'étapes. Sur mobile, elle repousse la progression sous la ligne de flottaison.
   - Suggestion : Placer la progression en premier et déplacer « Petite modification rapide » sous les tâches, ou dans « Autres actions ». La masquer quand le projet est en échec ou en cours de construction.
4. **[mineur] Ordre du tableau de bord mobile incohérent et quota relégué en bas** — critères A5, G5 ; preuves M1-01-tableau.png, M1-02-defile.png
   - Constat : Sur mobile, « Constructions actives (0/2) » et le bloc quota s'affichent tout en bas, alors qu'ils viennent en premier dans l'arbre d'accessibilité. Le texte « Aucune construction en cours.Une spécification… » n'a pas d'espace entre les deux phrases.
   - Suggestion : Aligner l'ordre visuel sur l'ordre de lecture. Garder « Constructions actives » juste sous « À traiter » et réduire le quota à une ligne repliable. Ajouter l'espace manquant.
5. **[mineur] Termes et codes non expliqués** — critères A4 ; preuves S3-02-implementation.png, S4-02-vue-projet.png, S6-01-reglages-haut.png
   - Constat : Restent sans explication : l'étiquette « fondations », les codes T01 à T03, le nom technique du projet en police à chasse fixe, « gabarit du projet », « arrêt anormal », et la ligne d'en-tête « Implémentation T03 » / « Mise en place du projet », affichée sans libellé.
   - Suggestion : Préfixer la ligne d'en-tête (« Étape en cours : … »). Ajouter une bulle d'aide sur « fondations » (« à faire en premier, les autres tâches en dépendent ») et sur le nom technique (« nom du dossier »). Remplacer « gabarit » par « taille du projet ».
6. **[mineur] Tâches absentes des documents clés des Livrables** — critères A5 ; preuves S5-02-livrables-rapport.png
   - Constat : Dans Livrables, les tâches n'apparaissent que sous la forme du fichier tasks.json, absent des « Documents clés ».
   - Suggestion : Ajouter « Tâches réalisées » aux Documents clés, avec un rendu lisible (liste T01 à T03 avec leur statut) plutôt que le JSON.
7. **[mineur] Fenêtre de confirmation du lancement peu repérable** — critères C1, F5 ; preuves S2-04-apres-validation.png
   - Constat : La fenêtre est visible sur la capture, mais le testeur a dû la chercher dans l'arbre d'accessibilité : rien ne l'a signalée au moment du clic.
   - Suggestion : Annoncer la fenêtre comme un dialogue modal, placer le focus dessus à l'ouverture et décrire son titre (« Lancer la construction ? ») aux technologies d'assistance.
8. **[mineur] Couleurs d'accent à rôles multiples** — critères G1 ; preuves S1-01-dashboard.png, S4-01-liste-echec.png, S3-02-implementation.png
   - Constat : Le violet sert à la fois pour l'action principale et pour le statut « Construction ». Le cyan sert pour l'info, le badge Cadrage et l'étiquette « fondations ». La bordure ambre « À traiter » côtoie le rouge et le vert des statuts sur chaque carte.
   - Suggestion : Réserver le violet aux actions et donner au statut « Construction » une teinte propre. Passer l'étiquette « fondations » en neutre. Remplacer la bordure ambre par un repère neutre, ou la teinter selon le statut de la carte.
9. **[mineur] Hiérarchie typographique faible et lignes trop longues** — critères G3 ; preuves S1-01-dashboard.png, S4-02-vue-projet.png
   - Constat : Les titres de page et de section sont en graisse légère, proches du corps. Certains textes d'aide s'étendent sur toute la largeur, environ 1 100 px.
   - Suggestion : Passer les titres en semi-gras et creuser l'écart de taille entre titre de section et corps. Limiter les paragraphes d'aide à environ 70 caractères par ligne.
10. **[mineur] Espacements et largeurs inégaux entre pages** — critères G2 ; preuves S6-01-reglages-haut.png, S3-03-audit.png, S5-04-decision-deploiement.png
   - Constat : Réglages utilise une colonne étroite et décalée par rapport aux pages projet. Les puces d'étapes passent à la ligne en rangées irrégulières. S5-04 laisse un grand vide sous la carte.
   - Suggestion : Aligner le bord gauche de toutes les pages sur la même grille. Présenter les étapes en grille régulière ou en liste verticale compacte.
11. **[mineur] Finitions inégales** — critères G5 ; preuves S6-01-reglages-haut.png, S3-02-implementation.png, S3-03-audit.png
   - Constat : Listes déroulantes et cases à cocher au style par défaut du navigateur. Symboles texte « ● » et « ✓ » dans le journal. Deux puces d'étape surlignées en même temps (Revue & corrections et Documentation).
   - Suggestion : Harmoniser listes et cases avec le reste du système visuel. Remplacer les symboles du journal par les mêmes pictogrammes que la liste d'étapes. Ne surligner qu'une puce, ou distinguer clairement « sélectionnée » de « en cours ».
12. **[mineur] Petites cibles tactiles sur mobile** — critères F2 ; preuves M3-01-echec.png, M1-01-tableau.png
   - Constat : Le lien « Tableau de bord » du fil d'Ariane, le bouton « ⋯ » et « Détails techniques » ont une zone tactile visiblement inférieure à 44 px.
   - Suggestion : Agrandir la zone tactile de ces éléments à 44 × 44 px minimum, sans forcément agrandir le texte.
13. **[mineur] Texte secondaire peu contrasté** — critères F4 ; preuves S1-01-dashboard.png, S3-04-final.png, S1-04-premiere-reponse.png
   - Constat : Les heures des messages, « remise à zéro à … », le nom technique et la mention « automatique » sont en gris foncé sur fond presque noir. Le badge « Construction » est en violet sur violet sombre.
   - Suggestion : Éclaircir le gris secondaire pour atteindre un contraste d'au moins 4,5:1, et vérifier le contraste du texte de chaque badge.
