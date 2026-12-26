## Synthèse

Le tour iter8 (`apres/`) est globalement meilleur que le tour iter7 (`avant/`) ou égal, scénario par scénario. Il n'y a **aucune régression bloquante ou majeure**. Les gains observés :
- **Retour après relance** : une relance d'échec affiche maintenant « Relance prise en compte : l'étape … repart. », sur desktop comme sur mobile.
- **Libellés cohérents** : le bouton « Pause » devient « Suspendre », comme dans le dialogue de lancement. Les étapes automatiques affichent « auto » au lieu d'une durée vide. « SPEC » devient « Spécification ».
- **Onglets sur mobile** : ils tiennent sur une seule ligne.
- **Projets plus haut sur mobile** : la première carte commence à 252 px au lieu de 506 px.
- **Zone de saisie du cadrage mobile** : elle est visible dès l'arrivée, sans défiler.

**Attention au biais de mesure :** la fenêtre mobile n'est pas la même dans les deux tours (390×664 avant, 390×844 après). Une partie des gains de hauteur sur mobile vient seulement d'un écran plus grand. En revanche, la place gagnée en haut du tableau de bord vient bien de l'interface : le quota et « Constructions actives » ont été déplacés.

**Deux régressions mineures :**
1. **Tableau de bord mobile** : le quota et « Constructions actives » sont maintenant tout en bas de la page, sous les cartes projets. Sur téléphone, on ne voit plus d'un coup d'œil s'il y a une construction en cours.
2. **Cadrage mobile** : le fil de discussion est enfermé dans une petite zone qui défile à part. Le message de l'IA y est coupé en plein milieu (« As-tu une préférence de … »).

**Points à vérifier pour la mesure :**
- **S3** : `apres/` n'a qu'une seule capture vraiment prise pendant la construction, alors que le scénario en demande deux. Le testeur a trop attendu ; ce n'est pas un défaut du produit. En plus, la capture `S3-01` montre l'étape 6/13 alors que le journal annonce 7/13.
- **Couleur des liens d'action** : les liens « → … » des cartes sont passés du bleu au jaune ambré. C'est un choix de goût, pas une régression.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même parcours en 4 actions, sans impasse. Le tableau de bord remplace les deux « Emplacement de construction libre » par « Aucune construction en cours. », plus sobre, et la question du cadrage précise « technologies (langage, outils) »."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "Même nombre d'actions (6). Le titre « Spécification — … » est plus clair que « SPEC — … », et le bouton « Suspendre » correspond au texte du dialogue (« Tu pourras la suspendre »), alors qu'avant il s'appelait « Pause »."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "Écrans identiques, mais « Contrôle de la demande » et « Vérification finale » affichent « auto » au lieu d'une durée vide, ce qui supprime une incohérence relevée avant. Seule une capture a été prise pendant la construction : c'est un problème de rythme du testeur, pas du produit."},
    {"scenario": "S4", "meilleur": "apres", "pourquoi": "Même chemin en 3 actions. La relance affiche maintenant le message « Relance prise en compte : l'étape … repart. », alors qu'avant seule la progression changeait."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Mêmes contenus (Déploiement à l'ouverture, Artefacts, audit, journal de progression). Toujours aucun « rapport de fin » nommé comme tel, et toujours pas de bandeau avec un bouton d'action sur l'onglet Déploiement."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Mêmes réglages, mêmes explications, et l'enregistrement est confirmé avec l'heure dans la barre du bas, dans les deux tours. L'écart d'actions (4 contre 5) vient seulement du défilement du testeur."},
    {"scenario": "M1", "meilleur": "apres", "pourquoi": "Les trois cartes projets, avec leur action attendue, sont visibles sans défiler. Une partie du gain vient de l'écran plus haut (844 contre 664 px), mais les projets passent aussi devant le quota."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "Les onglets tiennent sur une ligne et la zone de saisie est visible à l'arrivée. La SPEC s'affiche sous l'en-tête sans défilement automatique. Seule ombre : le fil de discussion est coupé dans une zone qui défile à part."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "Le message de confirmation de la relance s'affiche aussi sur mobile, les onglets tiennent sur une ligne et le bouton s'appelle « Suspendre » comme sur desktop."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même chemin en 3 actions (Menu, Réglages, fil d'Ariane) et le menu se referme tout seul dans les deux tours. Les réglages signalent en plus qu'une construction est en cours avant un redémarrage."}
  ],
  "regressions": [
    {
      "scenario": "M1",
      "titre": "Quota et constructions actives relégués tout en bas du tableau de bord mobile",
      "gravite": "mineur",
      "preuves_avant": ["M1-01-haut.png"],
      "preuves_apres": ["M1-01-tableau.png", "M1-02-defile.png"],
      "constat": "Avant, le quota et « Constructions actives (0/2) » apparaissaient dès le premier écran. Après, ils sont sous les trois cartes projets, ce qui oblige à défiler jusqu'en bas pour savoir si une construction tourne ou s'il reste du quota. Le gain de place pour les projets est réel, mais on perd une information visible d'un coup d'œil.",
      "suggestion": "Garder l'ordre « projets d'abord », mais ajouter sous le titre une ligne de résumé très courte (ex. « 1 construction en cours · quota 303k ») qui renvoie vers le bloc du bas, ou afficher ce bloc en haut seulement quand une construction est active."
    },
    {
      "scenario": "M2",
      "titre": "Fil de discussion du cadrage coupé dans une petite zone qui défile à part sur mobile",
      "gravite": "mineur",
      "preuves_avant": ["M2-01-cadrage.png"],
      "preuves_apres": ["M2-01-cadrage.png"],
      "constat": "Avant, le message de l'IA (les questions du cadrage) s'affichait en entier, mais la zone de texte était sous le bas de l'écran. Après, la zone de texte est visible, mais le fil est enfermé dans une zone d'environ 150 px de haut. La 2e question y est coupée (« As-tu une préférence de … ») et il faut défiler à l'intérieur de ce bloc pour la lire. Les boutons de suggestion reprennent les questions, ce qui limite la gêne.",
      "suggestion": "Sur mobile, laisser le fil défiler avec la page et garder seulement la zone de saisie collée en bas, ou donner au fil une hauteur minimale qui montre le dernier message en entier."
    }
  ]
}
```
