# Scénarios UX fixes — pj-gen

Ces scénarios sont **figés** : on ne les modifie pas d'une itération à l'autre,
sinon les scores ne sont plus comparables (toute modification = nouvelle
version de la grille, notée dans `ux/runs/HISTORIQUE.md`).

Ils décrivent un **objectif d'utilisateur**, pas un chemin de clics : le
testeur doit trouver le chemin lui-même, comme un utilisateur qui découvre
l'écran. Chaque scénario liste les captures obligatoires (nommées
`<id>-<nn>-<mot>.png`, ex. `S2-03-spec.png`).

Données de départ (semées par `ux/app.sh up`, mode simulation) :

| Projet | État de départ |
|---|---|
| Carnet de recettes | cadrage en attente de réponse de l'utilisateur |
| Suivi de plantes | pipeline terminée, en attente d'approbation du déploiement |
| Convertisseur echec | en échec (la 1re étape outillée échoue ; une relance réussit) |

Le mode simulation répond en ~1 s par étape : une pipeline complète dure
moins d'une minute.

## Profil desktop (1440×900)

### S1 — Créer un projet
Objectif : créer un nouveau projet « Minuteur pomodoro » (« Un minuteur
pomodoro dans le navigateur avec statistiques hebdomadaires »).
Succès : le projet apparaît, l'utilisateur comprend qu'un cadrage a démarré et
ce qu'on attend de lui.
Captures : tableau de bord avant, formulaire rempli, écran juste après la
création, première réponse du cadrage.

### S2 — Répondre à un cadrage et lancer la construction
Objectif : sur « Carnet de recettes », répondre aux questions du cadrage
(« Moi seul, stack libre »), obtenir la spécification, la valider pour lancer
la construction.
Succès : SPEC générée, lisible, validée ; le projet passe en file / en
construction.
Captures : cadrage en attente, réponse envoyée, SPEC affichée, après
validation.

### S3 — Suivre la pipeline
Objectif : pendant que « Carnet de recettes » se construit, comprendre où en
est la construction (étape courante, progression, ce qui a été fait) jusqu'à
la fin.
Succès : l'utilisateur peut dire à tout moment quelle étape tourne, combien
restent, et voit clairement la fin.
Captures : au moins 2 instants pendant la construction, l'état final.

### S4 — Débloquer un échec
Objectif : comprendre pourquoi « Convertisseur echec » a échoué et le
relancer.
Succès : la cause est compréhensible sans lire de logs bruts, l'action de
relance est trouvable, la relance aboutit (visible à l'écran).
Captures : projet en échec (vue liste et vue projet), cause affichée, après
relance, état final.

### S5 — Lire un rapport / les livrables
Objectif : sur « Suivi de plantes », retrouver ce qui a été produit (SPEC,
tâches, livrables, rapport de fin) et ce qu'il reste à faire pour livrer
(approbation du déploiement).
Succès : l'utilisateur sait ce qui a été construit et quelle est la prochaine
action.
Captures : vue projet, rapport/livrables, la décision de déploiement.

### S6 — Réglages
Objectif : ouvrir les réglages, comprendre les options principales, en
modifier une sans conséquence (ex. une préférence d'affichage ou de
concurrence) et vérifier qu'elle est enregistrée.
Succès : on sait ce que fait chaque réglage visible ; l'enregistrement est
confirmé.
Captures : page de réglages (haut et bas), après modification.

## Profil mobile (émulation téléphone)

Mêmes données de départ (instance relancée à neuf).

### M1 — Tableau de bord sur mobile
Objectif : depuis un téléphone, voir l'état de tous les projets et repérer
celui qui demande une action.
Captures : tableau de bord (haut, défilé).

### M2 — Répondre à un cadrage sur mobile
Objectif : S2 sur mobile, jusqu'à la SPEC affichée.
Captures : cadrage, saisie (clavier/zone de texte), SPEC.

### M3 — Relancer un échec sur mobile
Objectif : S4 sur mobile.
Captures : échec, cause, après relance.

### M4 — Navigation mobile
Objectif : atteindre les réglages puis revenir au tableau de bord sans le
bouton « précédent » du navigateur.
Captures : menu/navigation, réglages.
