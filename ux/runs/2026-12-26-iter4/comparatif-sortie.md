**Synthèse**

Je ne vois **aucune différence produit** entre iter3 et iter4. Pour chaque scénario, j'ai comparé côte à côte les écrans équivalents (S1-01, S1-03, S1-04, S2-03, S3-04, S4-02, S5-01, S6, M1-01, M2-01, la SPEC mobile, M3-01, M4-01). Mis à part les horodatages et les heures de quota, ils sont identiques au pixel près : mêmes libellés, même mise en page, mêmes défauts. Les journaux concordent : même nombre d'actions, aucune impasse. Les seuls écarts (S5 −1, S6 +1, M3 +1) viennent du chemin choisi par le testeur, pas de l'interface. **Aucune régression constatée.**

Trois points à corriger côté protocole plutôt que côté produit :
- **Fenêtre mobile différente :** l'émulation mobile est passée de **390×844 à 390×664**. Sur M1-01, la 2e carte n'est donc plus visible au chargement. C'est un changement du banc de test, pas de l'interface, mais il fausse la comparaison des scores mobiles d'un tour à l'autre. Il faut fixer la taille de fenêtre.
- **Journal `apres` S5 inexact :** il dit que la page de « Suivi de plantes » s'ouvre sur le bandeau « Construction terminée ». La capture `S5-01-projet.png` montre l'onglet Déploiement **sans** bandeau, exactement comme `avant`. Le défaut (bandeau absent de l'onglet ouvert par défaut) est donc toujours là.
- **Journal `apres` S6 inexact :** il dit qu'il reste « 2 cases » après le passage à 3. La capture `S6-04-tableau-verif.png` en montre bien 3. Il n'y a pas d'incohérence produit.

Défauts toujours présents à l'identique dans les deux tours (ce ne sont pas des régressions) :
- l'en-tête de la visionneuse colle le titre et le chemin (« Rapport de findocs/FEATURE_AUDIT.md ») ;
- le « Rapport de fin » ne contient pas de partie « ce qu'il reste à faire » ;
- le compteur affiche « tentative 2 » avant la relance, puis « tentative 1 » ;
- « Consommation : — » avec l'infobulle « exécutions antérieures à cette version » sur une étape qui vient de démarrer ;
- « Contrôle de la demande » et « Vérification finale » sont des boutons désactivés à la fin ;
- sur mobile, la page de cadrage défile seule à l'ouverture et cache le titre du projet ;
- les options des « Réglages avancés » n'ont pas de liste déroulante nommée dans l'arbre d'accessibilité.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Tableau de bord, formulaire, page après création et première réponse du cadrage identiques ; 4 actions dans les deux tours, aucune hésitation."},
    {"scenario": "S2", "meilleur": "egal", "pourquoi": "Même parcours en 6 actions, SPEC affichée et fenêtre de confirmation identiques au pixel près."},
    {"scenario": "S3", "meilleur": "egal", "pourquoi": "Barre d'étapes, tâches, journal et bandeau final identiques ; mêmes défauts (étapes finales désactivées sans durée, « Consommation : — » trompeur)."},
    {"scenario": "S4", "meilleur": "egal", "pourquoi": "Carte d'échec, alerte, bouton de relance et fin de pipeline identiques ; 3 actions dans les deux tours ; l'incohérence tentative 2 → 1 est toujours là."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Les captures sont identiques (ouverture sur l'onglet Déploiement sans bandeau) ; la différence d'actions (6 → 5) vient du testeur. Le journal apres décrit à tort un bandeau à l'ouverture."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Page de réglages, barre d'enregistrement fixe et confirmation identiques ; le réglage modifié est bien pris en compte (3 emplacements affichés)."},
    {"scenario": "M1", "meilleur": "egal", "pourquoi": "Rendu identique ; on voit moins de contenu à l'écran dans apres uniquement parce que la fenêtre d'émulation est plus courte (664 px au lieu de 844 px)."},
    {"scenario": "M2", "meilleur": "egal", "pourquoi": "Même défilement automatique à l'ouverture, même SPEC, 5 actions dans les deux tours."},
    {"scenario": "M3", "meilleur": "egal", "pourquoi": "Écran d'échec et alerte identiques, bouton Relancer visible sans défiler ; l'action en plus vient du retour au tableau de bord par le menu au lieu du logo."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Menu, page de réglages et retour par le fil d'Ariane identiques, 3 actions dans les deux tours."}
  ],
  "regressions": []
}
```
