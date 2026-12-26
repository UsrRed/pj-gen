## Synthèse

Les deux tours sont très proches, et iter5 apporte surtout des retouches. Sur desktop, `apres/` est un peu meilleur ou équivalent partout :
- le compteur de tentatives est désormais cohérent (tentative 2 → 3, au lieu de 2 → 1) ;
- les libellés sont plus clairs : « jetons », « 3 échanges avec l'IA », « Taille » au lieu de « Gabarit », onglet « Construction » ;
- le document « Rapport de fin », qui promettait « ce qu'il reste à faire » sans le contenir, s'appelle maintenant honnêtement « Audit de conformité » ;
- le titre et le chemin de la visionneuse ne sont plus collés ;
- le message de fin n'est plus affiché deux fois dans la pipeline ;
- l'annonce trompeuse « (30 à 90 s) » a disparu.

Sur mobile, les boutons d'action du projet en échec (M3) sont désormais en pleine largeur et bien hiérarchisés.

Il y a en revanche **une régression nette sur mobile (M2)** : après « Générer la spécification », la page ne défile plus jusqu'à la spécification. Dans `avant/`, le défilement était automatique (titre à 138 px du haut). Dans `apres/`, la spécification est insérée hors écran au-dessus de la position courante, et le testeur a dû remonter pour la voir. Il y a aussi deux régressions mineures sur mobile :
- la barre d'onglets ne passe plus à la ligne, et « Déploiement » est coupé au bord droit ;
- en cadrage, « Abandonner le projet » est devenu un gros bouton rouge pleine largeur, la première action visible.

Enfin, les icônes des liens du menu ont disparu. C'est un choix de goût sans perte observable, donc je ne le compte pas comme régression.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même parcours et mêmes écrans ; seuls des libellés changent (« Taille proposée » au lieu de « Gabarit proposé »), avec une aide plus explicite sous la taille."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "Même nombre d'actions ; l'annonce trompeuse « 30 à 90 s » a disparu et le bouton « Valider et lancer » apparaît aussi sous la SPEC, là où l'œil se trouve."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "L'écran final ne répète plus deux fois le message de fin (« 13/13 étapes terminées » dans la pipeline), et le journal a des libellés explicites (« jetons », « échanges avec l'IA », message d'attente au démarrage d'une étape)."},
    {"scenario": "S4", "meilleur": "apres", "pourquoi": "Même chemin en 3 actions, et l'incohérence du compteur est corrigée : la relance devient « tentative 3 » au lieu de repasser à « tentative 1 »."},
    {"scenario": "S5", "meilleur": "apres", "pourquoi": "Le document par défaut porte un nom fidèle (« Audit de conformité ») au lieu d'un « Rapport de fin » qui promettait un contenu absent, et le titre n'est plus collé au chemin ; le testeur cherche un « rapport » sans en trouver, mais c'était déjà un manque dans avant."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Page identique, enregistrement confirmé de la même façon ; l'écart « 0/3 » contre 2 emplacements affichés persiste dans les deux tours."},
    {"scenario": "M1", "meilleur": "egal", "pourquoi": "Captures quasi identiques ; dans les deux cas, la première carte projet n'apparaît qu'en bas du premier écran."},
    {"scenario": "M2", "meilleur": "avant", "pourquoi": "Dans avant, la page défilait d'elle-même jusqu'à la SPEC générée ; dans apres, elle reste hors écran au-dessus et il faut remonter. En plus, la barre d'onglets est coupée."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "Boutons « Relancer », « Demander une amélioration » et « Abandonner » empilés en pleine largeur avec une hiérarchie claire, compteur de tentatives cohérent, une action de moins."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même chemin en 3 actions (menu → Réglages → fil d'Ariane) ; seules les icônes du menu ont disparu, sans perte fonctionnelle."}
  ],
  "regressions": [
    {"scenario": "M2", "titre": "La SPEC générée n'est plus amenée à l'écran sur mobile", "gravite": "majeur",
     "preuves_avant": ["M2-03-spec.png"], "preuves_apres": ["M2-03-apres-generation.png", "M2-04-spec.png"],
     "constat": "Dans avant, la page défilait automatiquement vers la SPEC (scrollY=561, titre à 138 px du haut). Dans apres, la SPEC est insérée au-dessus du chat (y=553) alors que la vue reste en bas (scrollY=1114) : l'utilisateur voit seulement « relis-la ci-dessus » et doit remonter lui-même.",
     "suggestion": "Rétablir le défilement automatique (scrollIntoView) vers l'en-tête « Spécification générée » une fois la génération terminée, au moins quand la SPEC est hors écran."},
    {"scenario": "M2", "titre": "Onglet « Déploiement » coupé sur mobile", "gravite": "mineur",
     "preuves_avant": ["M2-01-cadrage.png"], "preuves_apres": ["M2-01-cadrage.png"],
     "constat": "Dans avant, les onglets passaient à la ligne et restaient tous lisibles. Dans apres, ils sont sur une seule ligne qui déborde : « Déploiement » s'affiche « Dé… » (360 à 463 px pour un écran de 390 px), sans indice qu'on peut faire défiler la barre.",
     "suggestion": "Revenir au retour à la ligne, ou ajouter un dégradé ou une flèche signalant le défilement horizontal, et faire défiler l'onglet actif jusqu'à ce qu'il soit visible."},
    {"scenario": "M2", "titre": "« Abandonner le projet » devient la première action visible en cadrage mobile", "gravite": "mineur",
     "preuves_avant": ["M2-01-cadrage.png"], "preuves_apres": ["M2-01-cadrage.png"],
     "constat": "Dans avant, ce bouton était petit et poussé à droite. Dans apres, c'est un bouton rouge pleine largeur juste au-dessus des onglets : c'est l'action la plus visible de l'écran de cadrage, alors qu'elle est destructrice. Sur desktop aussi, il est passé à la même taille que « Demander une amélioration », avec un texte rouge plus vif.",
     "suggestion": "Garder « Abandonner » en style secondaire ou discret (lien ou petit bouton, ou dans un menu « … ») quand aucune action principale ne l'accompagne."}
  ]
}
```
