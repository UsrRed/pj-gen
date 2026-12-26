# Journal testeur — profil desktop

## S1 — Créer un projet
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Arrivée sur le tableau de bord. On y voit « À traiter (3) » avec Convertisseur echec, Suivi de plantes et Carnet de recettes, puis « Constructions actives (0/2) », puis « Autres projets » (S1-01-dashboard.png).
  2. Clic sur « Nouveau projet » → une boîte de dialogue « Nouveau projet » s'ouvre. Elle contient les champs Titre et Description, un bouton « Maquette (optionnel) » et deux listes : Taille du projet (« Auto — laisser le cadrage décider ») et Modèle (« selon les réglages »). Le bouton « Créer et démarrer le cadrage » est désactivé.
  3. Saisie du titre « Minuteur pomodoro ».
  4. Saisie de la description « Un minuteur pomodoro dans le navigateur avec statistiques hebdomadaires » → le bouton de création devient actif (S1-02-formulaire.png).
  5. Clic sur « Créer et démarrer le cadrage » → la page du projet s'ouvre sur l'onglet Cadrage, statut « Cadrage », « Taille : Produit minimal ». Mon message apparaît, suivi tout de suite d'une réponse de l'assistant (S1-03-apres-creation.png, S1-04-cadrage.png).
  6. Clic sur le lien « Tableau de bord » du fil d'Ariane → Minuteur pomodoro apparaît dans « À traiter (4) » avec « Ta réponse est attendue ».
- Textes exacts :
  - Formulaire : « Indique un titre et décris ton projet pour pouvoir le créer. »
  - Assistant : « Bien reçu ! (mode simulation) / Quelques questions pour cadrer le projet : Qui sont les utilisateurs cibles ? As-tu une préférence de technologies (langage, outils) ? / Quand tu es prêt, clique sur **Générer la spécification**. »
  - « Taille proposée : Produit minimal »
  - Boutons de suggestion : « Qui sont les utilisateurs cibles ? », « Préférence de technologies ? »
  - Bandeau global : « Mode démonstration : aucune IA n'est appelée. Les réponses du cadrage, la spécification et la construction sont simulées — leur contenu ne reflète pas ta demande. »
- Contrôles sans libellé : aucun
- Hésitations : aucune

## S2 — Répondre à un cadrage et lancer la construction
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur la carte « Carnet de recettes » dans « À traiter » → l'onglet Cadrage montre les questions de l'assistant et le statut « Cadrage » (S2-01-cadrage.png).
  2. Saisie de « Moi seul, stack libre » dans « Précisions, réponses aux questions… ».
  3. Clic sur « Envoyer » → mon message s'affiche, puis « Chargement… ». Environ 3 s plus tard, l'assistant répond et la spécification est générée **sans que j'aie cliqué sur « Générer la spécification »** (S2-02-reponse.png).
  4. La SPEC apparaît en haut de l'onglet Cadrage, dans une section « Spécification générée — Projet simulé » repliable avec les rubriques Objectif, Fonctionnalités et Hors périmètre. Le statut passe à « Spécification prête » (S2-03-spec.png).
  5. Clic sur « Valider et lancer la construction » → une boîte « Lancer la construction ? » s'ouvre (S2-04-confirmation.png). Le premier instantané pris après le clic n'en montrait aucune trace ; je l'ai trouvée en cherchant une boîte de dialogue dans l'arbre.
  6. Clic sur « Lancer » → le statut passe à « Construction », avec « Étape en cours : Architecture ». L'onglet Construction est sélectionné tout seul et affiche « Étape 3/13 — Architecture », 15 % (S2-05-apres-validation.png).
- Textes exacts :
  - « C'est noté (mode simulation) : « Moi seul, stack libre ». J'ai ce qu'il faut pour rédiger la spécification — clique sur Générer la spécification quand tu veux. »
  - « Spécification générée (« Projet simulé ») — elle s'affiche en haut de l'onglet Cadrage : relis-la, ajuste par le chat si besoin, puis clique « Valider et lancer la construction ». »
  - Statut : « La spécification est prête : relis-la, puis valide-la pour lancer la construction — ou ajuste-la en répondant dans le chat, puis régénère-la. »
  - Boîte de dialogue : « La spécification sera figée et la construction démarrera seule, étape par étape, sans autre intervention de ta part (taille du projet : Produit minimal). Tu pourras la suspendre à tout moment. » Boutons : « Revenir » (focus) / « Lancer »
  - Après le lancement, dans le journal : « L'étape « Architecture » démarre — le journal s'affichera ici dès les premières actions de l'IA. »
- Contrôles sans libellé : aucun
- Hésitations :
  - L'assistant écrit « clique sur Générer la spécification quand tu veux », mais la SPEC était déjà générée et ce bouton était devenu « Régénérer la spécification ».
  - Juste après le clic sur Valider, l'instantané de la page ne montrait pas la boîte de confirmation.

## S3 — Suivre la pipeline
- Résultat : réussi
- Actions : 0 (attentes seulement)
- Retours arrière / impasses : 0
- Étapes :
  1. Juste après le lancement : « Étape 3/13 — Architecture », 15 %. La liste des 13 étapes est marquée terminée / en cours / à venir, avec une durée pour chacune (S3-01-construction.png).
  2. Après environ 3 s : « Étape 6/13 — Implémentation (1/3 tâches) », 38 %, et dans l'en-tête « Étape en cours : Implémentation (tâche T02) » (S3-02-construction.png).
  3. Après environ 3 s de plus : « Étape 9/13 — Revue & corrections », 62 % (S3-03-construction.png).
  4. Après environ 5 s de plus : la construction est finie, « 13/13 étapes terminées », 100 %. Le statut passe à « Attente déploiement ». Un bandeau s'affiche avec le bouton « Voir le déploiement », et l'onglet devient « Déploiement (déploiement à approuver) ». Les tâches T01 à T03 sont terminées (S3-04-final.png). Durée totale : environ 25 s.
- Textes exacts :
  - « Construction terminée — prochaine étape : approuver le déploiement. »
  - Journal : « Documentation · réussie · 3 échanges avec l'IA · Consommation : 4,7k jetons », « Analyse de la consigne (simulation) », « Tous les tests passent (simulation) », « 2 lignes techniques masquées (commandes, identifiants de session) »
  - Les étapes « Contrôle de la demande » et « Vérification finale » sont marquées « automatique » à la place d'une durée
- Contrôles sans libellé : aucun
- Hésitations : aucune

## S4 — Débloquer un échec
- Résultat : réussi
- Actions : 3
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → la carte Convertisseur echec est en tête de « À traiter » : « Statut : Échec », « Étape 5/13 · Tâches 0/3 », 31 %, avec la cause et la mention « À relancer » (S4-01-liste-echec.png).
  2. Clic sur la carte → la page du projet affiche une alerte en haut et le statut « Échec », avec « Étape échouée : Mise en place du projet » (S4-02-vue-projet.png). L'étape est marquée « échec » dans la liste.
  3. Gros plan de l'alerte, qui contient la cause et le bouton « Relancer l'étape échouée » (S4-03-cause.png).
  4. Clic sur « Relancer l'étape échouée » → l'alerte est remplacée par un message de confirmation. Le statut repasse à « Construction » et l'étape 5 est « en cours ». Le compteur de relances passe de 1 à 2 (S4-04-apres-relance.png).
  5. Environ 14 s plus tard : « 13/13 étapes terminées », statut « Attente déploiement », avec le bandeau « Construction terminée — prochaine étape : approuver le déploiement. » (S4-05-final.png).
- Textes exacts :
  - Carte : « L'étape « Mise en place du projet » a échoué : 3 tests ne passent pas (échec simulé). » et « À relancer »
  - Alerte : « L'étape « Mise en place du projet » a échoué / 3 tests ne passent pas (échec simulé). / Tu peux relancer l'étape échouée ; si l'erreur revient, demande une amélioration en décrivant le problème. » Boutons : « Détails techniques », « Relancer l'étape échouée »
  - Progression : « Étape 5/13 — Mise en place du projet — échouée »
  - Confirmation : « Relance prise en compte : l'étape « Mise en place du projet » repart. »
  - Infobulle sur la relance : « Nombre de fois où cette étape a été relancée. Quand une étape échoue pour une raison passagère, pj-gen la relance tout seul avant de te la signaler ; tes propres relances comptent aussi. »
- Contrôles sans libellé : aucun
- Hésitations : aucune

## S5 — Lire un rapport / les livrables
- Résultat : réussi
- Actions : 5
- Retours arrière / impasses : 0
- Étapes :
  1. Tableau de bord → clic sur la carte Suivi de plantes, qui indique « Déploiement à approuver ». Le projet s'ouvre directement sur l'onglet « Déploiement (déploiement à approuver) » (S5-01-vue-projet.png).
  2. Clic sur l'onglet « Livrables ». On y voit :
     - le dossier `/tmp/ux/ws/suivi-de-plantes`, avec les boutons « Copier » et « Ouvrir le dossier » ;
     - une section « Documents clés » : Rapport de fin, Spécification, Journal de progression ;
     - l'arborescence des fichiers (docs/ et CLAUDE.md) ;
     - le Rapport de fin ouvert par défaut : un tableau Fonctionnalité / Statut / Constat / Captures, avec F1 et F2 à « ok » (S5-02-livrables.png).
  3. Clic sur « Spécification » → la SPEC s'affiche à la place du rapport (S5-03-spec.png).
  4. Clic sur l'onglet « Déploiement » → l'écran de décision s'affiche. Je n'ai pas approuvé (S5-04-deploiement.png).
- Textes exacts :
  - « Prêt à déployer — approbation requise »
  - « La construction est terminée et vérifiée. Indique tes consignes de déploiement puis approuve : un assistant prendra le relais pour déployer. »
  - Champ « Consignes de déploiement (cible, accès, domaine…) » ; aide : « Ne colle pas de secrets ici : utilise plutôt « Accès & secrets » dans l'onglet Cadrage. Ces consignes sont transmises à l'assistant de déploiement. »
  - Bouton : « Approuver le déploiement »
  - Titre du rapport : « Rapport de fin — Audit de conformité — passe 1 »
- Contrôles sans libellé : aucun
- Hésitations : aucune. À l'ouverture du projet, l'onglet Déploiement était sélectionné, pas Livrables.

## S6 — Réglages
- Résultat : réussi
- Actions : 4
- Retours arrière / impasses : 0
- Étapes :
  1. Clic sur « Réglages » dans la navigation principale → la page s'ouvre avec un fil d'Ariane. Sections visibles : Construction, Notifications, GitHub, Mise à jour de pj-gen, Accès réseau local, Intégrations optionnelles, et « Réglages avancés » replié. Chaque réglage a un texte explicatif (S6-01-reglages-haut.png).
  2. Défilement jusqu'en bas → la barre « Aucune modification en attente » et le bouton « Enregistrer » (S6-02-reglages-bas.png).
  3. « Projets construits en même temps (max) » changé de 2 à 3 → la barre affiche « Modifications non enregistrées ».
  4. Clic sur « Enregistrer » → « Réglages enregistrés à 20:50 » (S6-03-apres-modif.png).
  5. Rechargement de /settings → la valeur affichée est bien 3, le réglage est conservé.
- Textes exacts :
  - « Aucune modification en attente » → « Modifications non enregistrées » → « Réglages enregistrés à 20:50 »
  - Notifications : « Saisis une adresse de notification pour pouvoir envoyer un test. » (bouton « Envoyer un test » désactivé)
  - Accès réseau local : « pj-gen est déjà accessible sur le réseau par sa configuration de démarrage — ce réglage est sans effet. » (case désactivée) ; « Aucune authentification : n'active ceci que sur un réseau de confiance — tout appareil du réseau pourra piloter pj-gen. »
  - Intégrations : « clé requise pour activer » (Context7, Exa)
  - Mise à jour : « Aucune mise à jour autorisée pour l'instant »
- Contrôles sans libellé : aucun
- Hésitations : aucune. La page fait 3157 px de haut ; je n'ai pas fait de capture pleine page.

J'ai laissé le réglage « Projets construits en même temps » à 3 (au lieu de 2) dans l'instance de test, et je n'ai pas approuvé le déploiement de Suivi de plantes.
