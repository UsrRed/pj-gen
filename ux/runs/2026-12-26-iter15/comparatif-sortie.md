# Comparatif UX : iter14 (`avant/`) contre iter15 (`apres/`)

**Synthèse.** iter15 améliore surtout le cadrage. Le message de l'assistant ne demande plus de cliquer sur « Générer la spécification » alors que la spécification est déjà rédigée. La zone de saisie indique que la spécification sera rédigée dès l'envoi. Un état « Génération de la spécification en cours… » est maintenant visible. Sur mobile, la spécification s'affiche dans l'écran sans défiler.

Les autres scénarios (pipeline, échec et relance, livrables, réglages, tableau de bord et navigation mobiles) sont identiques à l'écran. J'ai vérifié les deux captures `S6-01` : elles sont identiques au pixel près.

**Une seule régression, mineure (S2 desktop).** Un nouveau bandeau « Spécification rédigée… / Voir la spécification » réduit la zone de conversation. La spécification est pourtant déjà à l'écran. Le message que l'utilisateur vient d'envoyer (« Moi seul, stack libre ») est caché alors qu'il était visible dans iter14. La phrase « La spécification est prête… » est aussi affichée deux fois (statut et en-tête de la spécification).

**Point à vérifier, non compté comme régression :**
- **M2 mobile.** Dans `M2-04-spec.png` de iter15, la spécification est entièrement visible mais aucun bouton « Valider et lancer la construction » n'apparaît à l'écran : il faut défiler jusqu'à la barre de saisie. Le journal iter14 dit que la spécification « est accompagnée » de ce bouton, mais sa capture est prise plus bas dans la page. Je ne peux pas dire si le bouton a vraiment disparu de l'en-tête.
- **Fenêtre de confirmation.** Elle n'apparaît toujours qu'en dehors de `main` et le testeur a dû la chercher, dans les deux tours. Ce n'est pas une régression, mais le problème reste ouvert.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "apres", "pourquoi": "La première réponse de l'assistant (« Réponds ci-dessous : la spécification sera rédigée dès ta réponse ») et le texte d'aide de la zone de saisie décrivent maintenant le vrai fonctionnement. Il y a une action de moins (4 contre 5)."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "L'incohérence « clique sur Générer la spécification » alors que la spécification existe déjà a disparu, et un état « Génération en cours… » est visible. En contrepartie, un bandeau redondant cache le dernier message de la conversation (voir régression)."},
    {"scenario": "S3", "meilleur": "egal", "pourquoi": "Même progression (étape n/13, %, liste des étapes, tâches), même bandeau de fin avec « Voir le déploiement », aucune action."},
    {"scenario": "S4", "meilleur": "egal", "pourquoi": "Même parcours en 3 actions : cause sur la carte et dans l'alerte, bouton « Relancer l'étape échouée », confirmation et fin visibles. Le compteur « 1 relance » affiché avant toute relance manuelle reste ambigu dans les deux tours."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Même ouverture sur l'onglet Déploiement, mêmes livrables (rapport, spécification, journal) et même écran de décision. Dans iter15, le bandeau sans « Voir le déploiement » ne s'affiche que sur l'onglet Construction, qu'iter14 n'avait pas visité."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Page de réglages identique (captures du haut identiques), même enregistrement confirmé et conservé après rechargement, 4 actions."},
    {"scenario": "M1", "meilleur": "egal", "pourquoi": "Même tableau de bord mobile sans débordement horizontal, mêmes cartes « À traiter » avec l'action attendue."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "La spécification est visible sans défiler (iter14 obligeait à remonter la page) et le message de l'assistant n'est plus en contradiction avec les boutons affichés."},
    {"scenario": "M3", "meilleur": "egal", "pourquoi": "Même parcours en 4 actions : alerte, « Détails techniques », relance qui aboutit. L'impasse comptée dans iter14 n'était que le retour au tableau de bord, que les deux tours font."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même menu (« Menu » puis « Réglages »), même fil d'Ariane pour revenir, 3 actions dans les deux tours."}
  ],
  "regressions": [
    {
      "scenario": "S2",
      "titre": "Bandeau « Spécification rédigée / Voir la spécification » redondant qui cache le dernier message",
      "gravite": "mineur",
      "preuves_avant": ["S2-03-spec.png"],
      "preuves_apres": ["S2-03-spec.png"],
      "constat": "Dans iter15, une barre « Spécification rédigée : elle s'affiche en haut de cet onglet » avec le bouton « Voir la spécification » s'ajoute au-dessus de la zone de saisie, alors que la spécification occupe déjà l'écran. Elle réduit la conversation : la bulle « Moi seul, stack libre », visible dans iter14, est maintenant coupée. La phrase « La spécification est prête… », plus longue (3 lignes), est affichée deux fois (statut sous l'en-tête et en-tête de la spécification), d'après le journal.",
      "suggestion": "N'afficher le bandeau « Voir la spécification » que si le bloc de la spécification est hors de l'écran (ou replié). Garder une seule fois la phrase « La spécification est prête… »."
    }
  ]
}
```
