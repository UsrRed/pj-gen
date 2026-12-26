## Synthèse

Les captures et journaux de iter12 (`apres/`) sont très proches de ceux de iter11 (`avant/`). Les 10 scénarios réussissent dans les deux tours, sans retour arrière. Les écarts de nombre d'actions (S1 : 4 contre 3, S2 : 7 contre 6, S6 : 4 contre 5) viennent de la façon dont le testeur compte, pas d'un chemin plus long.

**Ce qui est mieux dans `apres/` :**
- **Tableau de bord desktop :** « À traiter » passe en premier. Le bloc quota est réduit à une ligne de résumé et le bloc complet descend en bas, sans perte d'information.
- **SPEC :** les titres Objectif, Fonctionnalités et Hors périmètre sont mieux hiérarchisés.
- **En-tête projet :** « Étape en cours : … » remplace l'ancien libellé brut. La section Tâches explique désormais ce que veut dire « fondations ».
- **Mobile :** les 5 onglets tiennent maintenant dans la largeur. Il n'y a plus de débordement ni de chevron masqué (`aria-hidden`) mais cliquable. Le « … » seul devient un bouton « Actions » avec un libellé.

**Aucune régression bloquante ou majeure.** Trois points mineurs sont à surveiller :
- **Incohérence de libellé :** sur un projet en échec, l'en-tête dit « Étape en cours : Mise en place du projet » alors que l'étape a échoué.
- **« Petite modification rapide » moins visible :** dans `avant/`, cette carte était en haut de l'onglet Construction pendant la construction et en échec. Dans `apres/`, je ne la vois plus à cet endroit sur les captures. Le journal desktop dit qu'elle réapparaît à la fin, mais elle n'est pas visible en haut sur S3-03-final. C'est peut-être voulu, mais c'est une perte de visibilité réelle.
- **Journal de construction moins informatif :** pendant la construction, le panneau Journal est vide ou ne montre que le message de démarrage. L'étiquette indique aussi « Audit de conformité audit · en cours », avec le mot en double. Dans `avant/`, on voyait au moins une ligne d'activité.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "apres", "pourquoi": "Même parcours ; le tableau de bord montre « À traiter » en premier (quota réduit à une ligne de résumé) et l'en-tête projet ajoute le libellé « Dossier : »."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "Même parcours et même confirmation ; la SPEC a des intertitres plus lisibles et le message d'état précise qu'on peut l'ajuster par le chat puis la régénérer."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "L'en-tête indique « Étape en cours : … » et les tâches sont expliquées ; petit bémol : le panneau Journal reste presque vide pendant la construction."},
    {"scenario": "S4", "meilleur": "egal", "pourquoi": "Même alerte claire, même bouton de relance, même fin ; l'en-tête « Étape en cours » sur une étape échouée introduit une légère incohérence."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Écrans Livrables et Déploiement pratiquement identiques ; l'action supplémentaire (onglet Construction pour les tâches) est un choix du testeur."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Page identique ; seule l'aide de « Tâches en parallèle » est reformulée (« taille du projet » au lieu de « gabarit »), un peu plus claire."},
    {"scenario": "M1", "meilleur": "egal", "pourquoi": "Même ordre et mêmes cartes ; le bandeau de démo est plus long sur 2 lignes, ce qui décale le contenu d'environ 18 px sans perte."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "Les 5 onglets tiennent sans débordement ni chevron masqué, et le menu d'actions a un libellé ; la SPEC commence un peu plus bas mais reste visible sans défiler."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "Même alerte et même bouton de relance, avec des onglets entièrement visibles et un écran d'échec moins chargé."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même menu, même fil d'Ariane, 3 actions dans les deux cas."}
  ],
  "regressions": [
    {
      "scenario": "S4",
      "titre": "« Étape en cours » affiché pour une étape échouée",
      "gravite": "mineur",
      "preuves_avant": ["S4-02-vue-projet.png", "M3-01-echec.png"],
      "preuves_apres": ["S4-02-vue-projet.png", "M3-01-echec.png"],
      "constat": "Avant, l'en-tête affichait seulement « Mise en place du projet ». Après, il affiche « Étape en cours : Mise en place du projet » alors que le badge dit « Échec » et que la progression indique « — échouée ».",
      "suggestion": "En état d'échec, afficher « Étape échouée : … » ou masquer le préfixe « en cours »."
    },
    {
      "scenario": "S3",
      "titre": "« Petite modification rapide » n'apparaît plus en haut de l'onglet Construction",
      "gravite": "mineur",
      "preuves_avant": ["S3-02-implementation.png", "S3-04-final.png", "S4-02-vue-projet.png", "M3-01-echec.png"],
      "preuves_apres": ["S3-02-implementation.png", "S3-03-final.png", "S4-02-vue-projet.png", "M3-01-echec.png"],
      "constat": "Avant, la carte était visible en haut de l'onglet Construction, pendant la construction, en échec et à la fin. Après, elle ne figure sur aucune de ces captures. Le journal dit qu'elle réapparaît à la fin, mais hors du premier écran.",
      "suggestion": "Si c'est volontaire pendant la construction ou en échec, la garder bien visible à l'état final, par exemple près de « Demander une amélioration »."
    },
    {
      "scenario": "S3",
      "titre": "Le journal de construction montre moins d'activité, avec un libellé en double",
      "gravite": "mineur",
      "preuves_avant": ["S3-02-implementation.png"],
      "preuves_apres": ["S3-02-implementation.png"],
      "constat": "Avant, pendant la construction, le Journal montrait au moins une ligne (« Analyse de la consigne »). Après, le panneau est vide pendant l'audit et l'étiquette indique « Audit de conformité audit · en cours », avec le mot répété. Le testeur note qu'à chaque relevé, seul le message de démarrage apparaissait.",
      "suggestion": "Supprimer le suffixe technique répété dans l'étiquette et afficher au moins le message de démarrage dans le panneau plutôt qu'un cadre vide."
    }
  ]
}
```
