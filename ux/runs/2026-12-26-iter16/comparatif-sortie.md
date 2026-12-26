**Synthèse : aucune régression observée entre iter14 et iter16.** J'ai comparé les deux journaux et les captures clés de S1, S2, S4, S6, M1, M2 et M3. Les écrans desktop sont quasiment identiques au pixel près. Deux choses sont réellement meilleures :

- **Le message de l'assistant est corrigé (S1, S2, M2).** Avant, il disait « clique sur Générer la spécification » alors que la SPEC se générait seule et que ce bouton était devenu « Régénérer ». Après, il dit « Réponds ci-dessous : dès que j'aurai ta réponse, je rédigerai la spécification ». Les testeurs avant avaient hésité sur ce point en S2 et en M2 ; après, aucune hésitation.
- **Sur mobile, la SPEC et l'en-tête des projets passent mieux (M2, M3).** En M2, la SPEC est visible sans défiler, avec « Valider et lancer la construction » juste à côté. Avant, il fallait remonter la page pour la voir. En M3, le titre « Convertisseur echec » tient sur une seule ligne avec son statut à côté ; avant, il se coupait sur deux lignes.

Deux défauts restent sans être des régressions, car ils existaient déjà avant :
- Sur desktop, le bouton « Valider et lancer la construction » est toujours sous la conversation, loin de la SPEC.
- L'infobulle « En attente de » sur les tâches est incomplète (le texte affiché est « attend T01 »). Le libellé « attend T01 » se voit déjà dans S4-02 avant ; seule l'infobulle n'a été relevée que dans le journal d'après.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "apres", "pourquoi": "Écrans identiques, mais la première réponse de l'assistant n'invite plus à cliquer sur « Générer la spécification » : elle dit simplement de répondre ci-dessous, ce qui correspond à ce qui se passe vraiment."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "Même parcours en 5 actions et SPEC identique, mais l'incohérence « clique sur Générer la spécification » alors que la SPEC est déjà générée a disparu (hésitation relevée avant, aucune après)."},
    {"scenario": "S3", "meilleur": "egal", "pourquoi": "Même suivi : étape n/13, pourcentage, liste des étapes, bandeau de fin avec « Voir le déploiement ». 0 action dans les deux cas."},
    {"scenario": "S4", "meilleur": "egal", "pourquoi": "Écrans d'échec identiques (S4-02), même relance en 3 actions, même confirmation et même fin."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Mêmes onglets Livrables et Déploiement, même rapport de fin et même SPEC ; le testeur d'après a en plus consulté les tâches, sans difficulté supplémentaire."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Page de réglages identique au pixel près ; enregistrement confirmé et valeur conservée après rechargement dans les deux cas."},
    {"scenario": "M1", "meilleur": "egal", "pourquoi": "Tableau de bord mobile identique, pas de débordement horizontal, le projet qui demande une action se repère tout de suite."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "La SPEC est visible sans défiler, avec « Valider et lancer la construction » juste à côté ; avant, il fallait remonter la page pour la voir, et le message de l'assistant était incohérent."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "Même nombre d'actions, mais le titre tient sur une ligne avec son statut à côté et l'en-tête est plus compact ; avant, le titre se coupait sur deux lignes. Le journal d'après ne relève aucune impasse."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même menu, mêmes réglages, même retour par le fil d'Ariane en 3 actions."}
  ],
  "regressions": []
}
```
