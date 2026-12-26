# Grille UX pondérée — v1 (figée)

Score /100 = somme, sur les 6 axes, de `poids × moyenne des critères de l'axe`.
Chaque critère est noté **0, 0.5 ou 1** à partir de ce qui est **visible sur
les captures** (ou noté factuellement dans le journal du testeur) :

- **1** : vrai partout où le critère s'applique ;
- **0.5** : vrai la plupart du temps, une exception notable ;
- **0** : faux, ou faux sur un scénario critique (S2, S4).

Le juge doit citer pour chaque critère au moins une capture en preuve. Un
critère non observable (aucune capture ne le montre) vaut **0.5** et est
signalé `non_observe` — on ne devine pas. Le calcul est fait par
`ux/score.py`, pas par le juge : c'est ce qui rend le score reproductible.

Seuil d'acceptation : **≥ 90**.

## A. Clarté — poids 20
- A1 Chaque écran a un titre ou un repère qui dit où l'on est.
- A2 L'action principale de chaque écran est visuellement dominante (une seule).
- A3 Les statuts sont en langage clair (pas de code interne type `spec_ready`, `failed_retryable`).
- A4 Le vocabulaire est compréhensible par quelqu'un qui ne connaît pas le code (pas de jargon non expliqué).
- A5 La hiérarchie visuelle est lisible : densité raisonnable, regroupements évidents, rien de tronqué qui empêche de comprendre.

## B. Nombre d'actions — poids 15
- B1 S1 (créer un projet) aboutit en ≤ 4 actions depuis le tableau de bord.
- B2 S2 (répondre → SPEC → valider) aboutit en ≤ 6 actions.
- B3 S4 (relancer un échec) aboutit en ≤ 3 actions depuis le tableau de bord.
- B4 Aucun scénario n'a exigé d'impasse ou de retour arrière (journal du testeur).

## C. Feedback d'état — poids 20
- C1 Toute action déclenche un retour visible en < 2 s (chargement, toast, changement d'état).
- C2 Pendant la construction, l'étape courante et la progression sont visibles sans ouvrir les logs.
- C3 Les états terminaux (prêt à déployer, échec, terminé) sont distincts d'un coup d'œil (couleur + libellé).
- C4 Le tableau de bord montre quels projets attendent une action de l'utilisateur.
- C5 Les mises à jour arrivent sans recharger la page.

## D. Gestion d'erreurs — poids 15
- D1 La cause d'un échec est exprimée en une phrase compréhensible avant tout log brut.
- D2 L'action de reprise (relancer, corriger) est proposée à côté de l'erreur.
- D3 Les actions destructrices ou irréversibles demandent confirmation.
- D4 Une saisie invalide ou vide est signalée avant envoi (pas d'échec silencieux).

## E. Cohérence — poids 15
- E1 Les mêmes actions portent le même nom et le même style partout.
- E2 Les couleurs de statut sont cohérentes entre liste et vue projet.
- E3 La langue est homogène (pas de mélange français/anglais dans l'interface).
- E4 Les composants (boutons, cartes, onglets) suivent un même système visuel.

## F. Mobile et accessibilité — poids 15
- F1 Aucun défilement horizontal ni contenu coupé sur mobile.
- F2 Les cibles tactiles sont assez grandes et espacées (≈ 44 px), texte lisible sans zoom.
- F3 La navigation principale est accessible sur mobile (M4 réussi).
- F4 Contraste suffisant du texte sur son fond (texte secondaire compris).
- F5 Les contrôles ont un libellé (texte ou nom accessible visible dans l'arbre d'accessibilité du journal).

## Format de sortie du juge

Un bloc JSON unique, entre balises ```json :

```json
{
  "criteres": {
    "A1": {"note": 1, "preuves": ["S1-01-dashboard.png"], "commentaire": "…"},
    "…": {}
  },
  "problemes": [
    {"titre": "…", "impact": "bloquant|majeur|mineur", "criteres": ["D1"],
     "preuves": ["S4-02-cause.png"], "constat": "…", "suggestion": "…"}
  ]
}
```

Les 27 critères A1…F5 doivent tous être présents. `problemes` est classé par
impact décroissant (bloquant > majeur > mineur), puis par poids d'axe.
