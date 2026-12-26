# Rapport du juge — 2026-12-26-iter2

**Score : 71.2 / 100** (seuil 90)

| Axe | Poids | Score |
|---|---|---|
| Clarté | 20 | 12.0 |
| Nombre d'actions | 15 | 15.0 |
| Feedback d'état | 20 | 18.0 |
| Gestion d'erreurs | 15 | 11.25 |
| Cohérence | 15 | 7.5 |
| Mobile et accessibilité | 15 | 7.5 |

## Critères

| Critère | Note | Preuves | Commentaire |
|---|---|---|---|
| A1 | 1 | S1-01-tableau.png, S2-01-cadrage.png, S6-01-reglages-haut.png, M4-02-reglages.png | Chaque écran a un titre (« Tableau de bord », nom du projet, « Réglages ») ; l'entrée de navigation active est soulignée et l'onglet actif est mis en relief. |
| A2 | 0.5 | S3-04-final.png, S5-02-artefacts.png, S2-03-spec.png, S6-01-reglages-haut.png | Souvent clair (« + Nouveau projet », « Relancer l'étape échouée »). Mais l'état « terminé » montre deux appels concurrents pour la même action (bouton « ▶ Préparer le déploiement » et lien « Préparer le déploiement → » dans le bandeau). Sur la page Réglages, l'action principale « Enregistrer » est invisible en haut de page. |
| A3 | 1 | S1-01-tableau.png, S2-04-confirmation.png, S4-02-projet-echec.png | Statuts en clair : « Échec », « Cadrage », « Construction », « Spécification prête », « Attente déploiement ». Aucun code interne visible dans les badges. |
| A4 | 0 | S2-05-apres-validation.png, S3-02-pipeline.png, S6-01-reglages-haut.png, M4-02-reglages.png | Jargon non expliqué un peu partout : « SPEC », « jetons », « tours », « session 2df8f567-… — modèle opus », « Bash npm test », « Sessions Claude simultanées », « arbre de travail git », « Durcissement tests », « gabarit », « fondations », PJGEN_HOST. Plusieurs réglages n'ont aucune explication. |
| A5 | 0.5 | S1-01-tableau.png, S5-04-audit.png, M2-01-cadrage.png, S6-02-reglages-bas.png | Tableau de bord bien aéré. En revanche, le tableau d'audit s'affiche comme un paragraphe brut avec des « / », « Périmètre simulé: produit minim… » est tronqué sur mobile, la page Réglages est très longue (19 + 38 champs) et l'en-tête de la vue projet est dense. |
| B1 | 1 | S1-01-tableau.png, S1-02-formulaire.png, S1-04-cadrage.png | 4 actions selon le journal desktop. |
| B2 | 1 | S2-01-cadrage.png, S2-03-spec.png, S2-04-confirmation.png, S2-05-apres-validation.png | 6 actions, y compris le retour au tableau de bord : la limite est atteinte tout juste. |
| B3 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S4-04-apres-relance.png, M3-01-echec.png | Depuis le tableau de bord : carte, « Détails techniques » (facultatif), « Relancer », soit 3 actions au plus (2 au minimum). |
| B4 | 1 | S2-02-reponse.png, M4-01-menu.png | Les journaux desktop et mobile ne signalent aucun retour arrière ni aucune impasse. |
| C1 | 1 | S2-02-reponse.png, S2-03-spec.png, S4-04-apres-relance.png, S6-03-enregistre.png | Retour immédiat : « Chargement… », « Génération en cours… » (bouton désactivé), changement de badge dès la relance, « Enregistré ✓ » selon le journal. Ce dernier n'est pas visible sur S6-03, il est donc probablement discret ou éphémère. |
| C2 | 1 | S2-05-apres-validation.png, S3-02-pipeline.png, M3-03-apres-relance.png | « Étape n/13 — nom (x/3 tâches) », pourcentage, barre et puces ✓/●/○ visibles sans ouvrir le journal, aussi sur mobile. |
| C3 | 0.5 | S3-04-final.png, S4-02-projet-echec.png, S1-01-tableau.png | « Échec » (rouge) et « Attente déploiement » (vert) se distinguent bien. Mais dans la vue projet, le badge de gabarit « Produit minimal » a exactement le même style vert juste à côté du statut, et la barre de progression d'un projet en échec reste violette comme en cas de succès. L'état « déployé / terminé » n'a pas été observé. |
| C4 | 1 | S1-01-tableau.png, S4-01-liste-echec.png, M1-02-defile.png | Chaque carte affiche une ligne d'action en jaune (« → Votre réponse est attendue », « → À relancer », « → Déploiement à approuver »). Sur mobile, la ligne de Carnet de recettes n'apparaît qu'après défilement (M1-01). |
| C5 | 1 | S3-02-pipeline.png, S3-04-final.png, S4-05-final.png | La progression et le passage à « Attente déploiement » arrivent seuls, sans action. Le journal technique garde un moment les anciennes lignes d'échec après la relance. |
| D1 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, M3-01-echec.png | « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas » apparaît avant tout log ; le détail brut est replié sous « Détails techniques ». |
| D2 | 1 | S4-02-projet-echec.png, M3-01-echec.png | « ↻ Relancer l'étape échouée » est juste au-dessus de l'alerte, qui explique aussi quoi faire si l'erreur revient. |
| D3 | 0.5 | S2-04-confirmation.png, S4-02-projet-echec.png | non_observe pour les actions destructrices : « Abandonner le projet », « Tout suspendre » et « Approuver le déploiement » n'ont pas été cliqués. Seul le lancement de la construction demande confirmation (S2-04). |
| D4 | 0.5 | S1-04-cadrage.png, S6-01-reglages-haut.png, S1-02-formulaire.png | Pas d'envoi vide possible : « Créer… », « Envoyer » et « Envoyer un test » sont désactivés. Mais aucun message ne dit pourquoi, et la validation des champs numériques des réglages n'a pas été observée. |
| E1 | 0.5 | S1-04-cadrage.png, S3-04-final.png, S5-01-projet.png, S5-02-artefacts.png | Le message dit « Générer le SPEC » mais le bouton s'appelle « Générer la spécification ». On trouve « ▶ Préparer le déploiement », « Préparer le déploiement → » et « Approuver le déploiement ». Le bouton d'en-tête disparaît sur l'onglet Déploiement. |
| E2 | 1 | S4-01-liste-echec.png, S4-02-projet-echec.png, S5-01-projet.png, S1-01-tableau.png, S2-01-cadrage.png | Échec en rouge, Attente déploiement en vert et Cadrage en bleu, dans la liste comme dans la vue projet. |
| E3 | 0 | S3-02-pipeline.png, S6-01-reglages-haut.png, M4-02-reglages.png, S2-03-spec.png | Mélange de langues : « SPEC », « Bash npm test », « session … modèle sonnet », « Sessions Claude », « Finition UX », « Génération CI », « workspace », « reset du quota », « Build en cours », « tokens » dans une infobulle. |
| E4 | 0.5 | S1-01-tableau.png, S2-03-spec.png, S4-02-projet-echec.png, S3-04-final.png | Les cartes et les onglets sont cohérents. Mais les boutons principaux sont tantôt violets (« Nouveau projet », « Relancer », « Enregistrer », « Créer ») tantôt verts (« Générer », « Valider », « Lancer », « Préparer », « Approuver »). Les badges de gabarit et de statut ont le même style. |
| F1 | 0.5 | M2-01-cadrage.png, M3-01-echec.png, M2-04-spec.png, M1-02-defile.png | Pas de défilement horizontal de la page (largeur 390). Mais le dernier onglet est coupé (« D… ») et « Périmètre simulé: produit minim… » est tronqué. |
| F2 | 0.5 | M4-02-reglages.png, M3-01-echec.png, M1-01-haut.png | Les boutons principaux et le menu sont corrects. Les cases à cocher des réglages font environ 16 px, les puces d'étape et « Abandonner le projet » environ 28 à 30 px, et les textes secondaires (« Tâches: 0/3 », métadonnées) environ 11 à 12 px. |
| F3 | 1 | M4-01-menu.png, M4-02-reglages.png | M4 réussi en 3 actions grâce à « ☰ Menu » puis au logo. La page Réglages n'a pas de lien nommé de retour et la pastille « connecté » y disparaît. |
| F4 | 0.5 | S6-02-reglages-bas.png, S1-01-tableau.png, S2-01-cadrage.png | Le texte principal est bien contrasté. Les suffixes « tours » / « min », les aides des réglages, les identifiants de projet, les horodatages des bulles et « Tâches: 0/3 » sont gris très pâle sur fond quasi noir. |
| F5 | 0 | S1-02-formulaire.png, S6-02-reglages-bas.png, M4-02-reglages.png | Le journal signale de nombreux contrôles sans nom accessible : listes « Taille du projet » et « Modèle » du formulaire, 19 listes « Modèle par étape », 38 champs nommés seulement « tours max » / « minutes max », 2 champs de clé avec un simple placeholder. |

## Problèmes (par impact)

1. **[majeur] Jargon technique et anglais dans l'interface** — critères A4, E3 ; preuves S2-05-apres-validation.png, S3-02-pipeline.png, S6-01-reglages-haut.png, M4-02-reglages.png
   - Constat : Le journal de pipeline affiche « session 2df8f567-… — modèle opus (simulation) » et « Bash npm test ». On lit « SPEC », « jetons », « tours », « Sessions Claude simultanées max », « arbre de travail git », « Durcissement tests », « Build en cours », « reset du quota », PJGEN_HOST, sans explication.
   - Suggestion : Écrire « spécification » partout, remplacer « jetons » par « consommation » avec une infobulle, cacher les identifiants de session et les commandes derrière « Détails techniques », traduire « Build », « reset », « workspace » et « CI », et ajouter une phrase d'aide à chaque réglage.
2. **[majeur] Page Réglages : un seul « Enregistrer » tout en bas d'une très longue page, réglages non expliqués** — critères A2, A4, A5, C1 ; preuves S6-01-reglages-haut.png, S6-02-reglages-bas.png, S6-03-enregistre.png
   - Constat : Le haut de la page ne montre aucune action d'enregistrement. Il faut descendre au-delà de 19 listes et 38 champs pour trouver « Enregistrer ». La confirmation « Enregistré ✓ » n'apparaît pas sur la capture S6-03. Plusieurs réglages n'ont aucune explication (« Reprise automatique », « Sauter l'étape de durcissement », « Budget max »).
   - Suggestion : Prévoir une barre d'enregistrement fixe en bas, visible dès qu'un réglage change. Afficher un toast de confirmation durable. Replier « Modèle par étape » et « Limites par étape » dans une section « Avancé ». Ajouter une ligne d'aide sous chaque réglage.
3. **[majeur] Le rapport d'audit s'affiche en texte brut** — critères A5 ; preuves S5-04-audit.png
   - Constat : Le tableau de FEATURE_AUDIT.md s'affiche comme un seul paragraphe avec les « | » et « |---| ». Aucun fichier ne s'appelle clairement « rapport » : le testeur a dû deviner entre PROGRESS.md et FEATURE_AUDIT.md.
   - Suggestion : Afficher les tableaux comme de vrais tableaux. Ajouter dans l'onglet Artefacts une entrée « Rapport de fin » en tête, qui résume ce qui a été construit et ce qu'il reste à faire.
4. **[majeur] Cadrage : la réponse de l'utilisateur n'est pas prise en compte** — critères C1 ; preuves S2-02-reponse.png, S2-03-spec.png, M2-04-spec.png
   - Constat : Après « Moi seul, stack libre », l'assistant renvoie mot pour mot les mêmes questions. La spécification obtenue s'intitule « Projet simulé » et ne parle pas de recettes. Le bandeau jaune compense en partie (« L'assistant a reposé les mêmes questions… »). Cela vient peut-être du mode simulation, mais c'est ce que l'utilisateur voit.
   - Suggestion : Accuser réception de la réponse (reformuler ce qui a été compris), griser les questions déjà traitées et montrer dans la spécification le titre du projet et les réponses données. Si c'est un effet de la simulation, le dire clairement dans un bandeau « Mode démonstration ».
5. **[majeur] Contrôles sans nom accessible** — critères F5 ; preuves S1-02-formulaire.png, S6-02-reglages-bas.png, M4-02-reglages.png
   - Constat : Les listes « Taille du projet » et « Modèle » du formulaire ont un texte voisin qui ne leur est pas associé. Les 19 listes « Modèle par étape » n'ont aucun nom. Les 38 champs s'appellent seulement « tours max » / « minutes max », sans le nom de l'étape. Les 2 champs de clé n'ont qu'un placeholder.
   - Suggestion : Associer chaque libellé visible à son contrôle et nommer les champs par étape (« Architecture — tours max »). Donner un libellé visible aux champs de clé (« Clé API <service> »).
6. **[majeur] Mobile : onglets et textes coupés, petites cibles tactiles** — critères F1, F2 ; preuves M2-01-cadrage.png, M3-01-echec.png, M4-02-reglages.png
   - Constat : L'onglet « Déploiement » est coupé (« D… ») sans indication qu'on peut faire défiler la barre. « Périmètre simulé: produit minim… » est tronqué. Les cases à cocher font environ 16 px, les puces d'étape et « Abandonner le projet » environ 28 à 30 px.
   - Suggestion : Sur mobile, mettre les onglets sur plusieurs lignes ou ajouter un dégradé et une flèche de défilement. Laisser le texte du périmètre passer à la ligne. Agrandir les zones cliquables à environ 44 px, avec toute la ligne cliquable pour les cases à cocher.
7. **[mineur] Noms d'action incohérents et appels en double** — critères A2, E1 ; preuves S1-04-cadrage.png, S3-04-final.png, S5-01-projet.png, S5-02-artefacts.png
   - Constat : Le message dit « Générer le SPEC » et le bouton « Générer la spécification ». À la fin, on voit « ▶ Préparer le déploiement » et « Préparer le déploiement → » au même endroit, puis « Approuver le déploiement » dans l'onglet. Le bouton d'en-tête et le bandeau disparaissent sur l'onglet Déploiement.
   - Suggestion : Garder un seul nom par action dans les messages et les boutons. Ne montrer qu'un seul appel principal par état. Garder l'en-tête identique d'un onglet à l'autre.
8. **[mineur] Réglages : pas de repère de retour ni d'indicateur de connexion** — critères A1, F3 ; preuves M4-02-reglages.png, S6-01-reglages-haut.png
   - Constat : La pastille « connecté » disparaît sur /settings, et aucun lien nommé ne ramène au tableau de bord : le testeur a utilisé le logo.
   - Suggestion : Garder le même en-tête sur toutes les pages et ajouter un fil d'Ariane « Tableau de bord › Réglages ».
9. **[mineur] Badge de gabarit confondu avec le statut, barre d'échec non distinguée** — critères C3, E4 ; preuves S3-04-final.png, S4-02-projet-echec.png
   - Constat : « Produit minimal » a le même style de pastille verte que « Attente déploiement », juste à côté. En échec, la barre à 31 % reste violette comme en cas de succès.
   - Suggestion : Afficher le gabarit en texte neutre ou en étiquette grise, et colorer la barre et le titre de l'étape en rouge quand le projet est en échec.
10. **[mineur] Progression contradictoire et journal périmé après une relance** — critères C2 ; preuves S4-01-liste-echec.png, S4-02-projet-echec.png, S4-04-apres-relance.png
   - Constat : La carte affiche « 0% » (tâches 0/3) alors que la vue projet affiche « 31 % » (étape 5/13). Juste après la relance, le journal montre encore « ✗ 3 tests en échec ». Il indiquait « tentative 2 » avant la relance et « tentative 1 » après.
   - Suggestion : Utiliser la même mesure de progression dans la liste et dans la vue projet. Insérer un séparateur « Relance à HH:MM » dans le journal et numéroter les tentatives de façon continue.
11. **[mineur] Mobile : l'action attendue sur le 3e projet est sous la ligne de flottaison** — critères C4 ; preuves M1-01-haut.png, M1-02-defile.png
   - Constat : Le quota et les deux emplacements vides occupent le haut de l'écran ; « → Votre réponse est attendue » (Carnet de recettes) n'apparaît qu'après défilement.
   - Suggestion : Sur mobile, réduire ou replier le quota et les emplacements vides, ou ajouter en tête un résumé « 3 projets attendent ton action ».
12. **[mineur] Boutons désactivés sans explication** — critères D4 ; preuves S1-04-cadrage.png, S6-01-reglages-haut.png
   - Constat : « Envoyer », « Créer et démarrer le cadrage » et « Envoyer un test » sont désactivés sans qu'aucun texte n'explique ce qui manque.
   - Suggestion : Ajouter une aide sous le bouton ou une infobulle (« Saisis une adresse pour tester »).
13. **[mineur] Deux couleurs pour les boutons principaux** — critères E4 ; preuves S1-01-tableau.png, S2-03-spec.png, S4-02-projet-echec.png
   - Constat : Les actions principales sont tantôt violettes (« Nouveau projet », « Relancer », « Enregistrer ») tantôt vertes (« Générer », « Valider », « Préparer », « Approuver »), sans règle apparente.
   - Suggestion : Choisir une seule couleur pour l'action principale et réserver le vert aux confirmations de succès.
14. **[mineur] Contraste insuffisant du texte secondaire** — critères F4 ; preuves S6-02-reglages-bas.png, S1-01-tableau.png, S2-01-cadrage.png
   - Constat : « tours » / « min », les aides des réglages, les identifiants de projet, les horodatages et « Tâches: 0/3 » sont en gris très pâle sur fond quasi noir.
   - Suggestion : Éclaircir le gris secondaire pour atteindre un contraste d'au moins 4,5:1.
