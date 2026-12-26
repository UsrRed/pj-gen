## Comparatif avant (iter9) / après (iter10)

**En bref :** iter10 est meilleur sur S4, S5, S6 et M1. Le mot « Étape » est maintenant aussi sur la carte « Suivi de plantes », « Rapport de fin » est un document nommé, « Artefacts » devient « Livrables », « 1 relance » avec une infobulle remplace le « 2e essai » qui prêtait à confusion, et le testeur a vérifié le réglage sur le tableau de bord.

S2 et M2 progressent aussi : la SPEC est plus lisible, avec de vrais titres. Sur mobile, l'en-tête « Spécification générée » n'est plus écrasé en colonne étroite. En revanche, le nouveau bandeau d'état affiché au-dessus des onglets pousse la SPEC vers le bas.

S1, S3 et M4 sont stables. S1 compte 1 action de plus, mais c'est une vérification facultative faite par le testeur, pas une perte.

**Aucune régression bloquante ni majeure.** Quatre régressions mineures :
1. **Onglet « Déploiement » coupé sur mobile.** La barre d'onglets défile maintenant à l'horizontale, et on ne lit plus que « Dép… ». Avant, les onglets passaient à la ligne et tout restait visible.
2. **Libellés d'action moins visibles.** « À relancer », « Ta réponse est attendue » et « Déploiement à approuver » passent de l'ambre au bleu-violet, la même famille de couleur que les identifiants des projets. Ils se distinguent donc moins, alors que M1 demande justement de repérer le projet à traiter. Le bandeau « Mode démonstration », passé de l'ambre au gris, attire aussi moins l'œil.
3. **Barres de progression des cartes sans nom accessible.** Avant, leur nom était maladroit (« 31 % 31 »), mais il existait. Maintenant il n'y en a plus du tout.
4. **SPEC plus basse sur mobile.** Avec le nouveau bandeau, le haut de la SPEC est à y=659 contre y=442 avant. Le bandeau dit « relis-la ci-dessous » alors qu'on ne voit que le haut de la SPEC, et le testeur a dû faire défiler la page.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même parcours et même première réponse de cadrage. L'action de plus vient d'une vérification facultative du testeur ; seule nouveauté négative, les barres de progression des cartes n'ont plus de nom accessible."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "6 actions au lieu de 7. La SPEC a une vraie hiérarchie de titres, et un bandeau vert « La spécification est prête » confirme l'état. La fenêtre de confirmation reste en dehors de main dans les deux versions."},
    {"scenario": "S3", "meilleur": "egal", "pourquoi": "Même liste de 13 étapes, même barre et même bandeau de fin. La barre de progression a maintenant un nom accessible, mais la construction est plus rapide et on voit moins d'étapes intermédiaires."},
    {"scenario": "S4", "meilleur": "apres", "pourquoi": "« 1 relance », avec une infobulle explicative, remplace le « 2e essai » qui faisait croire à une relance déjà faite. La relance est confirmée par un message ; même nombre d'actions."},
    {"scenario": "S5", "meilleur": "apres", "pourquoi": "Un document « Rapport de fin » existe et l'onglet s'appelle « Livrables » : le testeur n'a plus hésité à trouver le rapport, et il a trouvé les tâches dans Construction."},
    {"scenario": "S6", "meilleur": "apres", "pourquoi": "Même page et même confirmation d'enregistrement. Le fil d'Ariane est présent et l'effet du réglage se vérifie directement sur le tableau de bord (0/3)."},
    {"scenario": "M1", "meilleur": "egal", "pourquoi": "La carte « Suivi de plantes » porte maintenant le mot « Étape », mais les libellés d'action, passés de l'ambre au bleu, se repèrent moins bien et les barres de progression ont perdu leur nom accessible."},
    {"scenario": "M2", "meilleur": "egal", "pourquoi": "L'en-tête de la SPEC n'est plus écrasé en colonne étroite et la lisibilité s'améliore, mais le nouveau bandeau pousse la SPEC vers le bas (y=659 contre 442) et l'onglet Déploiement est coupé."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "Même parcours en 4 actions. « 1 relance » avec son explication remplace « 2e essai », plus clair ; seul défaut nouveau, l'onglet « Dép… » tronqué."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même parcours en 3 actions : menu, puis Réglages, puis retour par le fil d'Ariane."}
  ],
  "regressions": [
    {"scenario": "M2", "titre": "Onglet « Déploiement » coupé sur mobile", "gravite": "mineur",
     "preuves_avant": ["M2-04-spec.png", "M3-01-echec.png"], "preuves_apres": ["M2-04-spec.png", "M3-01-echec.png"],
     "constat": "Avant, les 5 onglets passaient sur deux lignes et restaient tous lisibles. Après, la barre défile à l'horizontale, l'onglet Déploiement apparaît tronqué en « Dép… » à 390 px, et rien n'indique qu'on peut faire défiler.",
     "suggestion": "Ajouter un dégradé ou une flèche en bord de barre pour signaler le défilement, faire défiler automatiquement jusqu'à l'onglet actif ou signalé, ou raccourcir les libellés et réduire les marges sur mobile."},
    {"scenario": "M1", "titre": "Libellés d'action moins visibles sur les cartes", "gravite": "mineur",
     "preuves_avant": ["S1-01-dashboard.png", "M1-02-defile.png"], "preuves_apres": ["S1-01-dashboard.png", "M1-02-defile.png"],
     "constat": "« À relancer », « Ta réponse est attendue » et « Déploiement à approuver » passent de l'ambre, qui attirait l'attention, au bleu-violet, la même famille de couleur que les identifiants et les liens. Le bandeau « Mode démonstration » passe aussi de l'ambre au gris. Repérer le projet à traiter demande donc un peu plus d'effort.",
     "suggestion": "Garder une couleur d'accent qui signale l'action (ambre) pour les libellés d'action des cartes, distincte de la couleur des liens."},
    {"scenario": "S1", "titre": "Barres de progression des cartes sans nom accessible", "gravite": "mineur",
     "preuves_avant": ["S1-01-dashboard.png"], "preuves_apres": ["S1-01-dashboard.png"],
     "constat": "Avant, le nom accessible était maladroit mais présent (« 31 % 31 »). Après, le testeur relève des progressbar sans nom sur le tableau de bord, en desktop comme en mobile. Dans la page projet, la barre a bien un nom (« Progression 31 % »).",
     "suggestion": "Donner aux barres des cartes le même aria-label que dans la page projet, par exemple « Progression 31 % »."},
    {"scenario": "M2", "titre": "SPEC poussée vers le bas par le nouveau bandeau d'état", "gravite": "mineur",
     "preuves_avant": ["M2-04-spec.png"], "preuves_apres": ["M2-04-spec.png", "M2-05-spec-defile.png"],
     "constat": "Le bandeau « La spécification est prête : relis-la ci-dessous… », placé au-dessus des onglets, fait descendre le haut de la SPEC de y=442 à y=659 sur un écran de 844 px. On ne voit que son titre et le début de l'objectif, et le testeur a dû faire défiler la page pour la lire.",
     "suggestion": "Sur mobile, faire défiler automatiquement jusqu'à « Spécification générée » une fois la génération terminée, ou intégrer le message d'état dans le bloc de la SPEC au lieu d'ajouter un bandeau au-dessus des onglets."}
  ]
}
```
