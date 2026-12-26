# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 4 (clic « Nouveau projet », saisie du titre, saisie de la description, clic « Créer et démarrer le cadrage »)
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord. On y voit « À traiter (3) », « Constructions actives (0/2) », « Autres projets », le quota et un bandeau « Mode démonstration » (S1-01-dashboard.png).
  2. Clic « Nouveau projet » → une boîte de dialogue « Nouveau projet » s'ouvre. Champs : Titre, Description, un bouton « Maquette (optionnel) », une liste « Taille du projet » (Auto par défaut) et une liste « Modèle » (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé (aria-disabled), avec le texte d'aide « Indique un titre et décris ton projet pour pouvoir le créer. »
  3. Saisie de « Minuteur pomodoro » et de la description → formulaire rempli (S1-02-formulaire.png).
  4. Clic « Créer et démarrer le cadrage » → redirection vers `/projects/<id>`. Titre « Minuteur pomodoro », « Statut : Cadrage », onglet Cadrage sélectionné. Mon message apparaît sous « Toi : » (S1-03-apres-creation.png).
  5. La réponse de l'assistant est déjà là quand je fais la capture (S1-04-cadrage.png). On y voit aussi « Taille proposée : Produit minimal » et deux boutons de suggestion.
- Textes exacts :
  - « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? / As-tu une préférence de technologies (langage, outils) ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - Bandeau : « Mode démonstration : aucune IA n’est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé : aucun repéré. Une zone `status` vide se trouve sous l'en-tête du projet.
- Hésitations : aucune.

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 7 (ouverture du projet depuis le tableau de bord, clic sur la carte « Carnet de recettes », saisie de la réponse, clic « Envoyer », clic « Générer la spécification », clic « Valider et lancer la construction », clic « Lancer » dans la confirmation)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » (« Ta réponse est attendue ») → onglet Cadrage avec les deux questions de l'assistant (S2-01-cadrage.png).
  2. Saisie de « Moi seul, stack libre » et clic « Envoyer » → mon message s'affiche, puis le statut « Chargement… ». Environ 3 s plus tard l'assistant répond. Les anciens messages sont repliés sous un bouton « Afficher les 2 messages précédents » (S2-02-reponse.png).
  3. Clic « Générer la spécification » → le bouton devient « Génération en cours… » (désactivé) et la ligne « Génération de la spécification en cours… » apparaît. En moins de 3 s, le statut passe à « Spécification prête » et une région « Spécification générée » s'affiche en haut de l'onglet (Objectif, Fonctionnalités F1/F2, Hors périmètre) (S2-03-spec.png).
  4. Clic « Valider et lancer la construction » → une boîte de dialogue de confirmation « Lancer la construction ? » s'ouvre. Le focus est sur « Revenir » (S2-04-validation.png).
  5. Clic « Lancer » → le statut passe à « Construction » et l'onglet Construction est sélectionné tout seul. On y lit « Étape 3/13 — Architecture » (S2-05-apres-validation.png).
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur **Générer la spécification** quand tu veux. »
  - Statut : « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Dans le chat : « Spécification générée (« Projet simulé ») — elle s’affiche en haut de l’onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Dialogue : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons « Revenir » et « Lancer ».
  - Info-bulle de la taille après validation : « … Taille figée à la validation de la spécification ».
- Contrôles sans libellé : aucun.
- Hésitations : après le clic « Valider et lancer la construction », l'instantané de la page principale ne montrait aucun changement. Il a fallu une recherche dans l'arbre pour trouver la boîte de dialogue de confirmation, rendue hors de `main`.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (j'ai seulement observé et attendu, environ 25 s au total)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement : « Étape 3/13 — Architecture », 15 %, barre de progression. La liste des 13 étapes affiche « terminée : … 1s », « en cours : Architecture 0s » et « à venir : … ». En-tête : « Étape en cours : Architecture ». Journal : « Architecture · en cours » (S3-01-construction.png).
  2. Environ 15 s plus tard : « Étape 6/13 — Implémentation (2/3 tâches) », 38 %. En-tête : « Étape en cours : Implémentation (tâche T03) ». Une région « Tâches » est apparue avec T01 « Commande de base » (fondations), T02 « Logique métier » et T03 « Sortie utilisateur » (S3-02-implementation.png).
  3. Environ 15 s plus tard : « Statut : Attente déploiement », « 13/13 étapes terminées », 100 %. Un bandeau propose « Voir le déploiement ». L'onglet s'appelle maintenant « Déploiement (déploiement à approuver) ». Le bouton « Suspendre » est remplacé par « Demander une amélioration ». Une région « Petite modification rapide » est apparue (S3-03-final.png).
- Textes exacts :
  - « L’étape « Architecture » démarre — le journal s’affichera ici dès les premières actions de l’IA. »
  - « Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal final : « Documentation · réussie · 3 échanges avec l’IA · Consommation : 4,7k jetons ». Lignes « ● Analyse de la consigne (simulation) » et « ✓ Tous les tests passent (simulation) ».
  - Case à cocher : « Afficher les détails techniques — 2 lignes techniques masquées (commandes, identifiants de session) ».
  - Deux étapes affichent « automatique » au lieu d'une durée : « Contrôle de la demande » et « Vérification finale ». Leur bouton est désactivé.
- Contrôles sans libellé : aucun.
- Hésitations : aucune. À chaque relevé, le journal ne montrait que le message de démarrage de l'étape en cours.

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3 (retour au tableau de bord, clic sur la carte « Convertisseur echec », clic « Relancer l’étape échouée »)
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord : la carte « Convertisseur echec » est en tête de « À traiter (4) ». Elle affiche « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, la cause et « À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte → la vue projet affiche un bandeau `alert` avec la cause, une consigne et le bouton « Relancer l’étape échouée ». Onglet Construction : « Étape 5/13 — Mise en place du projet — échouée ». Les tâches T02 et T03 indiquent « attend T01 » (S4-02-vue-projet.png, S4-03-cause.png pour le bandeau seul).
  3. Clic « Relancer l’étape échouée » → aucune confirmation. Le statut passe à « Construction », puis « Étape 6/13 — Implémentation (1/3 tâches) » (S4-04-apres-relance.png).
  4. Environ 10 s plus tard : « Étape 9/13 — Revue & corrections », 62 %. Puis « Statut : Attente déploiement », « 13/13 étapes terminées » et « Construction terminée — prochaine étape : approuver le déploiement. » (S4-05-final.png).
- Textes exacts :
  - Carte : « L’étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » et « À relancer ».
  - Bandeau : « L’étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l’étape échouée ; si l’erreur revient, demande une amélioration en décrivant le problème. » Boutons « Détails techniques » et « Relancer l’étape échouée ».
  - Journal : « Mise en place du projet · échouée · 1 relance · 1 échange avec l’IA · Consommation : 4,7k jetons · arrêt inattendu de l’IA ». Ligne « ✗ 3 tests ne passent pas (simulation) ».
  - Dans l'en-tête, en état d'échec : « Étape en cours : Mise en place du projet ».
- Contrôles sans libellé : aucun.
- Hésitations : aucune. Je n'ai pas ouvert « Détails techniques ».

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 6 (retour au tableau de bord, clic sur la carte « Suivi de plantes », onglet Livrables, clic « Spécification », onglet Construction, onglet Déploiement)
- Retours arrière / impasses : 0 (j'ai changé d'onglet volontairement pour la décision)
- Étapes :
  1. Clic sur la carte → le projet s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) ». On y voit la région « Prêt à déployer — approbation requise », un champ « Consignes de déploiement (cible, accès, domaine…) » et le bouton « Approuver le déploiement » (S5-01-vue-projet.png).
  2. Onglet Livrables → chemin du dossier `/tmp/ux/ws/suivi-de-plantes` avec les boutons « Copier » et « Ouvrir le dossier ». « Documents clés » contient Rapport de fin, Spécification et Journal de progression. L'arborescence des fichiers (docs/…, CLAUDE.md) est affichée. Le « Rapport de fin — Audit de conformité — passe 1 » est ouvert par défaut : un tableau où F1 et F2 sont « ok » (S5-02-livrables.png).
  3. Clic « Spécification » → la spécification s'affiche à la place du rapport (S5-03-spec.png).
  4. Onglet Construction → « 13/13 étapes terminées ». Les tâches T01 à T03 sont toutes « terminée » (S5-04-taches.png).
  5. Onglet Déploiement → formulaire de décision (S5-05-deploiement.png). Je n'ai pas approuvé.
- Textes exacts :
  - « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l’onglet Cadrage. Ces consignes sont transmises à l’assistant de déploiement. »
  - « Construction terminée — prochaine étape : approuver le déploiement. »
  - Rapport : « F1 — Fonctionnalité principale | ok | simulation — câblée de bout en bout | — » et « F2 — Sortie utilisateur | ok | simulation — rendu constaté | — ».
- Contrôles sans libellé : dans le formulaire de déploiement, un élément générique vide (`e1490`) précède le champ de consignes. Il n'a ni rôle ni texte.
- Hésitations : aucune.

## S6 — Réglages
- Résultat : réussi
- Actions : 4 (clic « Réglages », saisie de 2 dans « Tâches en parallèle par projet », clic « Enregistrer », rechargement pour vérifier)
- Retours arrière / impasses : 0
- Étapes :
  1. Clic « Réglages » dans la navigation → page « Réglages » avec un fil d'Ariane. Sections : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, puis « Réglages avancés » repliés. Chaque réglage a un texte d'explication (S6-01-reglages-haut.png, S6-02-reglages-bas.png après la touche Fin).
  2. Saisie de 2 dans « Tâches en parallèle par projet » (valeur précédente : 1) → le statut en bas passe de « Aucune modification en attente » à « Modifications non enregistrées ».
  3. Clic « Enregistrer » → « Réglages enregistrés à 15:17 » (S6-03-enregistre.png).
  4. Rechargement de `/settings` → le champ affiche toujours « 2 ». Je n'ai pas remis l'ancienne valeur : le réglage est resté à 2.
- Textes exacts :
  - « Aucune modification en attente » → « Modifications non enregistrées » → « Réglages enregistrés à 15:17 ».
  - « Saisis une adresse de notification pour pouvoir envoyer un test. » (le bouton « Envoyer un test » est désactivé)
  - « Aucune mise à jour autorisée pour l’instant »
  - « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (la case « Exposer pj-gen sur le réseau local » est désactivée)
  - « clé requise pour activer » (Context7 et Exa)
- Contrôles sans libellé : aucun.
- Hésitations : aucune. La console contient 2 messages, sans erreur ni avertissement.
