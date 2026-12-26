# Grille UX pondérée — v2 (figée depuis le 2026-12-26)

**Historique des versions** (les scores de versions différentes ne sont pas
comparables) :
- v1 (2026-12-26, tours iter1–iter3) : 6 axes ergonomiques A–F, 27 critères.
- v2 (2026-12-26, à partir d'iter4) : ajout de l'axe **G « Qualité
  visuelle »** (15 points, 5 critères ancrés), parce que la v1 notait
  l'ergonomie mais presque pas l'esthétique. Les 15 points viennent des axes
  A–F, le texte de leurs critères ne change pas : B −3 (saturé à 15/15 dès
  iter2, il ne discrimine plus), E −3 (E4 recoupe en partie G), A −2, C −3,
  D −2, F −2. Le poids reste concentré sur l'ergonomie (85 points).
  Même échelle 0 / 0.5 / 1, mais chaque niveau de G est décrit pour limiter la
  dérive entre juges.

Score /100 = somme, sur les 7 axes, de `poids × moyenne des critères de l'axe`.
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

## A. Clarté — poids 18
- A1 Chaque écran a un titre ou un repère qui dit où l'on est.
- A2 L'action principale de chaque écran est visuellement dominante (une seule).
- A3 Les statuts sont en langage clair (pas de code interne type `spec_ready`, `failed_retryable`).
- A4 Le vocabulaire est compréhensible par quelqu'un qui ne connaît pas le code (pas de jargon non expliqué).
- A5 La hiérarchie visuelle est lisible : densité raisonnable, regroupements évidents, rien de tronqué qui empêche de comprendre.

## B. Nombre d'actions — poids 12
- B1 S1 (créer un projet) aboutit en ≤ 4 actions depuis le tableau de bord.
- B2 S2 (répondre → SPEC → valider) aboutit en ≤ 6 actions.
- B3 S4 (relancer un échec) aboutit en ≤ 3 actions depuis le tableau de bord.
- B4 Aucun scénario n'a exigé d'impasse ou de retour arrière (journal du testeur).

## C. Feedback d'état — poids 17
- C1 Toute action déclenche un retour visible en < 2 s (chargement, toast, changement d'état).
- C2 Pendant la construction, l'étape courante et la progression sont visibles sans ouvrir les logs.
- C3 Les états terminaux (prêt à déployer, échec, terminé) sont distincts d'un coup d'œil (couleur + libellé).
- C4 Le tableau de bord montre quels projets attendent une action de l'utilisateur.
- C5 Les mises à jour arrivent sans recharger la page.

## D. Gestion d'erreurs — poids 13
- D1 La cause d'un échec est exprimée en une phrase compréhensible avant tout log brut.
- D2 L'action de reprise (relancer, corriger) est proposée à côté de l'erreur.
- D3 Les actions destructrices ou irréversibles demandent confirmation.
- D4 Une saisie invalide ou vide est signalée avant envoi (pas d'échec silencieux).

## E. Cohérence — poids 12
- E1 Les mêmes actions portent le même nom et le même style partout.
- E2 Les couleurs de statut sont cohérentes entre liste et vue projet.
- E3 La langue est homogène (pas de mélange français/anglais dans l'interface).
- E4 Les composants (boutons, cartes, onglets) suivent un même système visuel.

## F. Mobile et accessibilité — poids 13
- F1 Aucun défilement horizontal ni contenu coupé sur mobile.
- F2 Les cibles tactiles sont assez grandes et espacées (≈ 44 px), texte lisible sans zoom.
- F3 La navigation principale est accessible sur mobile (M4 réussi).
- F4 Contraste suffisant du texte sur son fond (texte secondaire compris).
- F5 Les contrôles ont un libellé (texte ou nom accessible visible dans l'arbre d'accessibilité du journal).

## G. Qualité visuelle — poids 15

Jugée **globalement** sur l'ensemble des captures (desktop et mobile), comme
un designer produit le ferait, mais selon les niveaux ci-dessous. Pour chaque
critère, citer les 2 ou 3 captures les plus représentatives, la meilleure et
la pire.

- **G1 Harmonie de la palette.**
  0 = couleurs nombreuses sans rôle clair (plusieurs accents qui se battent,
  teintes saturées partout, emoji colorés qui font office de couleur) ;
  0.5 = palette globalement maîtrisée, mais 1 ou 2 écrans où les accents ou
  les fonds jurent ;
  1 = palette restreinte (neutres + 1 accent principal + couleurs de statut),
  chaque couleur a un rôle et le même rôle partout.
- **G2 Espacements et alignements.**
  0 = blocs serrés ou collés, marges irrégulières d'un bloc à l'autre,
  éléments visiblement désalignés ;
  0.5 = rythme régulier dans l'ensemble, quelques zones tassées ou vides sans
  raison ;
  1 = rythme d'espacement constant (même pas entre éléments de même niveau),
  alignements nets, respiration suffisante autour des groupes.
- **G3 Typographie.**
  0 = trop de tailles et de graisses sans logique, titres peu distincts du
  texte, lignes trop longues ou texte minuscule ;
  0.5 = hiérarchie lisible, mais des incohérences (même niveau en tailles
  différentes, majuscules ou mono mal utilisés) ;
  1 = 3 ou 4 niveaux typographiques au plus par écran, hiérarchie évidente,
  longueur de ligne confortable, chiffres et code bien traités.
- **G4 Profondeur et contraste esthétique.**
  0 = surfaces plates indistinctes (« gris sur gris »), ou au contraire
  bordures et cadres partout qui morcellent l'écran ;
  0.5 = surfaces distinguables, mais séparation inégale (certaines zones se
  fondent, d'autres sont trop encadrées) ;
  1 = niveaux de surface clairs et discrets (fond, carte, élément actif),
  bordures et ombres utilisées avec parcimonie, contraste agréable sans
  être dur.
- **G5 Finition et modernité.**
  0 = aspect d'outil interne ou de prototype : icônes hétérogènes (emoji
  mêlés aux pictogrammes), états vides bruts, composants de styles
  différents ;
  0.5 = soigné dans l'ensemble, mais quelques détails bruts (un écran
  nettement moins fini, icônes mêlées, état vide ou chargement non traité) ;
  1 = impression de produit fini et actuel : icônes homogènes, états vides et
  de chargement soignés, détails cohérents d'un écran à l'autre.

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

Les 32 critères A1…G5 doivent tous être présents. `problemes` est classé par
impact décroissant (bloquant > majeur > mineur), puis par poids d'axe.
