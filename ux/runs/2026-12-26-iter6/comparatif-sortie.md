## Synthèse

L'itération 6 (`apres/`) est meilleure ou égale à l'itération 5 (`avant/`) sur la plupart des scénarios :
- **S2 :** la SPEC s'affiche avec l'en-tête du projet visible, alors qu'avant elle était collée sous les onglets, à moitié coupés.
- **M2 :** la SPEC apparaît en haut sans devoir remonter.
- **Mobile :** les onglets passent à la ligne au lieu de dépasser à droite.
- **Fin de construction :** le bouton du bandeau s'appelle « Voir le déploiement », ce qui est plus juste puisqu'il ouvre l'onglet sans approuver.
- **Journal de progression :** les dates sont lisibles au lieu d'être au format ISO.

Les nombres d'actions sont égaux ou plus faibles, et il n'y a d'impasse dans aucun des deux tours.

Il y a cependant une **régression majeure** : le bouton « Abandonner le projet » n'apparaît plus dans aucune capture de l'itération 6. Il était visible dans l'en-tête en échec (S4, M3), en attente de déploiement (S3, S5) et en cadrage sur mobile (M2). Le testeur ne liste plus que « Relancer » et « Demander une amélioration ». Il y a aussi quelques régressions mineures :
- les heures du journal de progression sont décalées d'une heure par rapport au reste de l'interface ;
- le quota a perdu son unité (« 303,6k de consommation »), alors que les cartes disent « jetons » ;
- l'arborescence des Artefacts affiche deux flèches à la suite (« ▼ ▸ docs/ »).

Je n'ai pas pu lister les dossiers (je n'ai qu'un outil de lecture). J'ai lu les 4 journaux et 12 captures dont les noms viennent des journaux, mais pas l'ensemble des captures. En S6, l'écart « (0/3) » pour seulement 2 emplacements, vu avant, n'a pas été revérifié en iter6 : le testeur a modifié un autre réglage.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même parcours en 5 étapes sans hésitation ; seules différences : « Ta réponse » au lieu de « Votre réponse » (tutoiement cohérent) et les emojis retirés."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "Le même nombre d'actions, mais la SPEC s'affiche avec l'en-tête du projet et les onglets visibles ; avant, les onglets étaient coupés en haut de l'écran."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "Le suivi est identique, mais le bouton du bandeau de fin s'appelle « Voir le déploiement » et ne promet plus une approbation qu'il ne fait pas ; en revanche, « Abandonner le projet » a disparu de l'en-tête."},
    {"scenario": "S4", "meilleur": "egal", "pourquoi": "Cause et relance aussi claires (3 actions), avec un lien « Détails techniques » plus visible ; mais l'action « Abandonner le projet » n'est plus proposée à côté de la relance."},
    {"scenario": "S5", "meilleur": "apres", "pourquoi": "Dates lisibles et descriptions des documents clés plus parlantes (« Ce qui a été fait, étape par étape ») ; mais les heures sont décalées d'1 h et l'arborescence a une double flèche."},
    {"scenario": "S6", "meilleur": "apres", "pourquoi": "Le testeur a vérifié l'enregistrement par un rechargement (valeur conservée) ; avant, il avait trouvé un écart entre « (0/3) » et les 2 emplacements affichés, qui n'a pas été revérifié ici."},
    {"scenario": "M1", "meilleur": "egal", "pourquoi": "Même mise en page, une capture haute et une défilée ; libellés harmonisés (« Ta réponse est attendue »)."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "Une action de moins, et la SPEC apparaît en haut de l'onglet au lieu d'être hors écran au-dessus ; les onglets passent à la ligne au lieu de dépasser à droite."},
    {"scenario": "M3", "meilleur": "egal", "pourquoi": "Même parcours en 4 actions avec la cause lisible, mais « Abandonner le projet » n'est plus disponible."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même navigation en 3 actions (menu, Réglages, fil d'Ariane) ; mêmes défauts d'accessibilité dans les Réglages avancés."}
  ],
  "regressions": [
    {"scenario": "S4", "titre": "Le bouton « Abandonner le projet » a disparu", "gravite": "majeur",
     "preuves_avant": ["S4-02-vue-projet.png", "S3-04-final.png", "S5-03-progression.png", "M2-01-cadrage.png"],
     "preuves_apres": ["S4-02-projet-echec.png", "S3-04-final.png", "S5-03-rapport.png", "M2-01-cadrage.png"],
     "constat": "Avant, « Abandonner le projet » était dans l'en-tête du projet dans tous les états (échec, attente de déploiement, cadrage, sur desktop comme sur mobile). Après, il n'apparaît plus dans aucune capture, et les journaux S4 et M3 ne citent que « Relancer l'étape échouée » et « Demander une amélioration ».",
     "suggestion": "Remettre l'action dans l'en-tête, ou l'accès vers elle (menu « ⋯ », zone de danger), en particulier quand le projet est en échec."},
    {"scenario": "S5", "titre": "Heures du journal de progression décalées d'une heure", "gravite": "mineur",
     "preuves_avant": ["S5-03-progression.png"], "preuves_apres": ["S5-03-rapport.png"],
     "constat": "Avant, l'heure ISO (09:48Z) concordait avec celle du chat (09:48). Après, le journal affiche 11:03–11:04 alors que le chat indique 10:03–10:04 et « Réglages enregistrés à 10:06 ». C'est une incohérence nouvelle.",
     "suggestion": "Convertir les horodatages du journal dans le même fuseau que le reste de l'interface (heure locale)."},
    {"scenario": "S1", "titre": "L'unité a disparu de la ligne de quota", "gravite": "mineur",
     "preuves_avant": ["S1-01-dashboard.png"], "preuves_apres": ["S1-01-dashboard.png"],
     "constat": "« 303,6k jetons consommés » est devenu « 303,6k de consommation » : on ne sait plus de quelle unité il s'agit, alors que les cartes et l'en-tête du projet disent toujours « jetons ».",
     "suggestion": "Garder « jetons » dans la ligne de quota (par ex. « 303,6k jetons consommés »)."},
    {"scenario": "S5", "titre": "Deux flèches à la suite dans l'arborescence des Artefacts", "gravite": "mineur",
     "preuves_avant": ["S5-03-progression.png"], "preuves_apres": ["S5-03-rapport.png"],
     "constat": "L'icône de dossier a été remplacée par un « ▸ », ce qui donne « ▼ ▸ docs/ » et « ▶ ▸ design/ ». Les deux flèches se contredisent (ouvert ou fermé ?), alors qu'avant on avait « ▼ 📁 docs ».",
     "suggestion": "Supprimer la seconde flèche ou la remplacer par une icône de dossier neutre."}
  ]
}
```
