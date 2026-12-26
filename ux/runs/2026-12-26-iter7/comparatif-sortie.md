**Synthèse**

L'itération 7 améliore le parcours ou le laisse au même niveau dans la plupart des scénarios. Aucun scénario n'échoue, aucune fonction n'a disparu et je ne trouve aucune régression grave.

Ce qui s'améliore :
- **En-tête de projet plus léger** : la barre de quota n'apparaît plus sur les pages projet, et le badge d'état est à côté du titre. « Abandonner le projet » est rangé dans le nouveau menu « Autres actions ».
- **Réglages** : un statut « Aucune modification en attente » / « ● Modifications non enregistrées » s'affiche à côté d'« Enregistrer ». Les ~19 groupes d'options sans libellé des « Réglages avancés » (signalés dans `avant`) ne sont plus relevés.
- **Libellé « 2e essai »** : il remplace « tentative 2 » et une info-bulle l'explique, ce qui lève l'incohérence notée en S4 dans `avant`.
- **Heures du journal de progression** : elles correspondent maintenant au reste de l'interface (10:19), alors qu'elles avaient une heure d'écart dans `avant`.
- **S5** demande une action de moins (4 au lieu de 5).

Je relève deux petites régressions, toutes deux mineures :
1. **Mobile, premier écran du tableau de bord (M1)** : le texte et les marges sont plus grands. La carte « Convertisseur echec » est donc coupée sous sa barre de progression, et sa cause et l'action « → À relancer » ne se voient plus sans défiler. Dans `avant`, la carte était entière.
2. **Couleur des lignes d'action « → … »** sur les cartes du tableau de bord (desktop et mobile) : elles passent de l'ambre, couleur d'alerte, au bleu-violet, couleur des liens. Elles ressortent moins comme une action à faire.

Deux points ne sont pas des régressions :
- La zone de texte du cadrage mobile était déjà sous la ligne de flottaison dans `avant`.
- Dans M4, « Constructions actives (0/2) » au retour s'explique par la fin de la construction : en simulation, elle dure moins de 15 s.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même parcours sans impasse (formulaire, création, cadrage déjà affiché). Le testeur a compté 4 actions au lieu de 3 parce qu'il a séparé la saisie du titre et de la description, pas parce que l'interface en demande plus."},
    {"scenario": "S2", "meilleur": "egal", "pourquoi": "6 actions des deux côtés, même SPEC, même confirmation et passage automatique à l'onglet Construction. L'en-tête est un peu plus léger dans apres."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "Même progression lisible. L'en-tête est plus compact, la frise d'étapes est plus aérée et le compteur de tâches correspond aux tâches affichées (2/3, T03 en cours)."},
    {"scenario": "S4", "meilleur": "apres", "pourquoi": "3 actions des deux côtés. « 2e essai » et son info-bulle expliquent le compteur, qui dans avant prêtait à confusion (« tentative 2 » au premier échec visible)."},
    {"scenario": "S5", "meilleur": "apres", "pourquoi": "Une action de moins (4 au lieu de 5), les heures du journal de progression concordent avec le reste de l'interface, « Abandonner le projet » est rangé dans « Autres actions »."},
    {"scenario": "S6", "meilleur": "apres", "pourquoi": "Un statut « Aucune modification en attente / non enregistrées » s'affiche à côté d'Enregistrer, et les options sans libellé des Réglages avancés ne sont plus relevées."},
    {"scenario": "M1", "meilleur": "avant", "pourquoi": "Dans avant, le premier écran montrait la carte en échec en entier, avec sa cause et « → À relancer ». Dans apres, la carte est coupée et il faut défiler de 450 px au lieu de 332 px."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "Même nombre d'actions. L'en-tête du projet est plus compact (sans le quota ni les listes déroulantes de taille et d'inspiration), et le premier message du cadrage est lisible dès l'arrivée."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "4 actions des deux côtés. Le bouton de relance est plus haut, sans le quota au-dessus, et le libellé « 2e essai » est plus clair."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "3 actions des deux côtés, même menu et même fil d'Ariane. Dans apres, le menu se referme seul après la navigation."}
  ],
  "regressions": [
    {
      "scenario": "M1",
      "titre": "Carte du projet à relancer coupée dans le premier écran mobile",
      "gravite": "mineur",
      "preuves_avant": ["M1-01-haut.png"],
      "preuves_apres": ["M1-01-haut.png", "M1-02-defile.png"],
      "constat": "Le texte du quota passe sur deux lignes et les marges sont plus grandes : la page passe de 996 à 1114 px de haut. Dans le premier écran (664 px), la carte « Convertisseur echec » s'arrête à la barre de progression. La cause de l'échec et « → À relancer », visibles sans défiler dans avant, sont maintenant cachées, et aucun projet n'est visible en entier sans défiler.",
      "suggestion": "Sur mobile, réduire le bloc quota (une ligne) et les emplacements libres (une ligne compacte « 0/2 actives », ou les masquer quand ils sont vides), ou mettre les projets qui demandent une action avant ces blocs."
    },
    {
      "scenario": "M1",
      "titre": "Les lignes d'action « → … » perdent leur couleur d'alerte",
      "gravite": "mineur",
      "preuves_avant": ["S1-01-dashboard.png", "M1-02-defile.png"],
      "preuves_apres": ["S1-01-dashboard.png", "M1-02-defile.png"],
      "constat": "« → À relancer », « → Déploiement à approuver » et « → Ta réponse est attendue » étaient en ambre, ce qui les distinguait du reste de la carte comme une action à faire. Ils sont maintenant bleu-violet, comme un lien ordinaire, et ressortent moins quand on cherche le projet qui demande une action.",
      "suggestion": "Garder une couleur d'accent ou d'alerte (ou une icône) pour la ligne « → action attendue », ou expliquer pourquoi le bleu est voulu, par exemple pour montrer qu'on peut cliquer."
    }
  ]
}
```
