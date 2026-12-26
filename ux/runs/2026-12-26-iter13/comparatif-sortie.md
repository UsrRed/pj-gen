Le tour iter13 (`apres/`) n'apporte **aucune régression bloquante ni majeure** : les 10 scénarios réussissent dans les deux tours, sans impasse, avec un nombre d'actions égal ou inférieur.

**Ce qui s'améliore dans `apres/` :**
- **Suivi de la construction (S3) :** le journal n'est plus vide quand une étape démarre ; il affiche les dernières étapes terminées.
- **Échec (S4) :** l'en-tête dit maintenant « Étape échouée », en rouge. Avant, il affichait « Étape en cours » alors que le projet était en échec.
- **Mobile (M2) :** le bouton « Valider et lancer la construction » apparaît en haut du bloc de spécification, donc visible sans défiler.
- **Réglages (S6) :** les listes déroulantes ont un style cohérent avec le reste, et le jargon « MVP » est remplacé par « produit minimal ».

**Six régressions mineures, dont surtout de la finition visuelle :**
1. **Cartes « À traiter » moins visibles :** les cartes du tableau de bord ont perdu leur liseré orange à gauche, et les liens d'action (« À relancer », « Ta réponse est attendue ») ne sont plus en couleur, sur ordinateur comme sur mobile.
2. **Case « Afficher les détails techniques » éloignée de son libellé :** elle est passée à droite du texte, détachée de lui.
3. **Confirmation de relance absente :** le bandeau « Relance prise en compte » n'apparaît plus dans la capture prise juste après la relance. Cela peut venir du moment de la capture ; c'est à vérifier.
4. **Titre retiré de la spécification :** le titre « Spécification — Projet simulé » ne s'affiche plus.
5. **Bouton « Autres actions » sur mobile :** il a perdu sa flèche ▾, qui indiquait un menu.
6. **Texte replié sur mobile :** « Étape en cours : Renforcement des tests » passe sur deux lignes.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même parcours en 4 actions et écrans identiques ; seule différence : les cartes du tableau de bord sont moins colorées (voir régressions)."},
    {"scenario": "S2", "meilleur": "egal", "pourquoi": "7 actions dans les deux cas, même boîte de confirmation ; apres affiche les dernières étapes dans le journal au lancement, mais perd le titre de la spécification et la case « détails techniques » est mal placée."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "Le journal n'est plus vide au démarrage d'une étape : il liste les dernières étapes terminées et les lignes d'activité, ce qui aide à comprendre ce qui a été fait."},
    {"scenario": "S4", "meilleur": "apres", "pourquoi": "L'en-tête indique « Étape échouée » en rouge au lieu de « Étape en cours », ce qui supprime une incohérence ; une info-bulle explique « 1 relance ». Il reste à vérifier la disparition du bandeau de confirmation après la relance."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Livrables, rapport, spécification et décision de déploiement identiques en 6 actions."},
    {"scenario": "S6", "meilleur": "apres", "pourquoi": "Listes déroulantes au style cohérent, jargon « MVP » remplacé par « produit minimal » ; la vérification se fait aussi par l'effet visible au tableau de bord (0/3)."},
    {"scenario": "M1", "meilleur": "avant", "pourquoi": "Même contenu, mais le liseré orange et les liens d'action jaunes d'avant faisaient mieux ressortir les projets qui demandent une action."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "Le bouton « Valider et lancer la construction » apparaît en haut du bloc de spécification, visible sans défiler, et le parcours compte 4 actions au lieu de 5."},
    {"scenario": "M3", "meilleur": "egal", "pourquoi": "Même parcours, cause et relance trouvables ; apres corrige « Étape échouée » mais la confirmation de relance n'est plus mentionnée dans le journal du testeur."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même navigation en 3 actions (Menu, Réglages, fil d'Ariane) ; le bouton « Autres actions » a perdu sa flèche ▾."}
  ],
  "regressions": [
    {"scenario": "M1", "titre": "Les cartes « À traiter » ont perdu leur mise en valeur", "gravite": "mineur",
     "preuves_avant": ["S1-01-dashboard.png", "M1-01-haut.png"], "preuves_apres": ["S1-01-dashboard.png", "M1-01-tableau.png"],
     "constat": "Avant, les cartes avaient un liseré orange à gauche et les appels à l'action (« À relancer », « Déploiement à approuver », « Ta réponse est attendue ») étaient en jaune. Après, les cartes sont neutres, les actions en blanc et les titres plus petits : les projets qui attendent l'utilisateur ressortent moins, surtout sur mobile.",
     "suggestion": "Rétablir le liseré d'accent et la couleur des liens d'action sur les cartes de la section « À traiter »."},
    {"scenario": "S2", "titre": "Case « Afficher les détails techniques » détachée de son libellé", "gravite": "mineur",
     "preuves_avant": ["S2-05-apres-validation.png"], "preuves_apres": ["S2-05-lance.png"],
     "constat": "Avant, la case était à gauche du libellé, sur une ligne. Après, le libellé et sa description sont sur deux lignes et la case flotte à droite (x≈597), éloignée du texte, une disposition inhabituelle pour une case à cocher.",
     "suggestion": "Remettre la case à gauche du libellé, ou l'aligner comme les cases à cocher des Réglages."},
    {"scenario": "S4", "titre": "Bandeau de confirmation de relance absent", "gravite": "mineur",
     "preuves_avant": ["S4-04-apres-relance.png", "M3-03-apres-relance.png"], "preuves_apres": ["S4-04-relance.png", "M3-03-relance.png"],
     "constat": "Avant, juste après la relance, un bandeau « Relance prise en compte : l'étape « Mise en place du projet » repart. » s'affichait (le journal mobile le cite aussi). Après, ni la capture desktop ni le journal mobile ne le montrent. Cela peut venir du moment de la capture.",
     "suggestion": "Vérifier que la confirmation est toujours affichée et qu'elle reste visible quelques secondes après la relance."},
    {"scenario": "S2", "titre": "Titre de la spécification retiré", "gravite": "mineur",
     "preuves_avant": ["S2-03-spec.png", "M2-03-spec.png"], "preuves_apres": ["S2-03-spec.png", "M2-04-spec.png"],
     "constat": "Le titre « Spécification — Projet simulé » placé au-dessus d'Objectif a disparu. Le nom de la spécification n'apparaît plus que dans le message du chat.",
     "suggestion": "Garder le nom de la spécification dans l'en-tête du bloc, par exemple « Spécification générée — Projet simulé »."},
    {"scenario": "M4", "titre": "Le bouton « Autres actions » n'a plus d'indice de menu sur mobile", "gravite": "mineur",
     "preuves_avant": ["M4-01-menu.png", "M2-03-spec.png"], "preuves_apres": ["M4-01-menu.png", "M2-04-spec.png"],
     "constat": "Avant, le bouton « Actions » avait une flèche ▾. Après, « Autres actions » n'en a plus sur mobile, alors qu'elle est toujours là sur desktop, ce qui crée une incohérence.",
     "suggestion": "Remettre la flèche ▾ sur mobile."},
    {"scenario": "M3", "titre": "« Étape en cours » passe sur deux lignes sur mobile", "gravite": "mineur",
     "preuves_avant": ["M3-03-apres-relance.png"], "preuves_apres": ["M3-03-relance.png"],
     "constat": "Le bouton « Autres actions », plus large, réduit la colonne de gauche : « Étape en cours : Renforcement des tests » passe sur deux lignes et pousse les onglets vers le bas.",
     "suggestion": "Laisser cette ligne de métadonnées occuper toute la largeur sous le bouton, ou raccourcir le libellé du bouton sur mobile."}
  ]
}
```
