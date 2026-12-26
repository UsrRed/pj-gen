# Comparatif UX : iter10 (avant) et iter11 (après)

**Synthèse :** iter11 est globalement meilleur. Tous les scénarios réussissent des deux côtés, sans aucune impasse. Les gains visibles :
- **Tableau de bord** : une section « À traiter (3) » regroupe les projets qui attendent une action, du plus urgent au moins urgent, et chaque carte porte un liseré orange. Une ligne explique aussi ce qu'est un jeton.
- **Mobile, cadrage (M2)** : la SPEC apparaît à l'écran sans avoir à défiler. Avant, le message « relis-la ci-dessous » renvoyait à un bloc situé hors de l'écran.
- **Onglets sur mobile** : ils débordaient déjà dans avant, sans aucun indice. Un chevron le signale maintenant.
- **En-tête projet sur mobile** : il est plus compact, donc l'alerte d'échec et le bouton « Relancer » remontent.
- **Divers** : « Détails techniques » a un chevron, « Petite modification rapide » est expliquée, et il n'y a plus de barres de progression sans nom.

Je n'ai trouvé **aucune régression bloquante ou majeure**. Il y a quelques pertes mineures :
- Dans la SPEC, les titres (Objectif, Fonctionnalités…) ont maintenant la taille du texte courant.
- La phrase qui disait qu'on peut encore ajuster la SPEC par le chat a disparu de son bloc.
- Sur mobile, « Constructions actives » est passé tout en bas de la page.
- Sur mobile, « Autres actions » n'est plus qu'une icône « ⋯ » sans texte.
- Sur mobile, le bandeau démo ne dit plus que le contenu ne reflète pas la demande.

Deux remarques sur les écarts entre journaux. Le nombre d'actions S1 (5 → 3) vient d'une autre façon de compter (saisies regroupées), pas d'un chemin plus court. En S5, le testeur d'iter11 n'a pas ouvert l'onglet Construction : c'est son choix de parcours, pas un recul de l'interface.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "apres", "pourquoi": "Même parcours de création. Le tableau de bord de départ a gagné la section « À traiter » et l'explication des jetons, et n'a plus de barre de progression sans nom."},
    {"scenario": "S2", "meilleur": "egal", "pourquoi": "Même nombre d'actions et même hésitation sur la fenêtre de confirmation. Le message « spécification prête » est mieux placé, dans le bloc SPEC, et la zone de saisie reste en bas de l'écran. En contrepartie, les titres de la SPEC sont aplatis et la consigne pour l'ajuster a disparu."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "Trois instants intermédiaires capturés au lieu de deux. Le journal montre son contenu dès l'étape en cours, et « auto » devient « automatique », plus clair."},
    {"scenario": "S4", "meilleur": "apres", "pourquoi": "Mêmes 3 actions. La carte en échec est en tête de « À traiter » et « Détails techniques » a un chevron qui montre qu'il se déplie."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Mêmes écrans Livrables et Déploiement, même rapport de fin. Seul changement visible : la SPEC affichée dans Livrables a des titres moins hiérarchisés."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Page de réglages pratiquement identique. L'enregistrement est confirmé de la même façon dans les deux tours."},
    {"scenario": "M1", "meilleur": "apres", "pourquoi": "« À traiter (3) » et les cartes à liseré permettent de repérer tout de suite les projets à débloquer. En revanche, « Constructions actives » est relégué tout en bas."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "La SPEC est visible sans défiler après la génération, ce qui supprime l'incohérence « ci-dessous » d'avant. Le débordement des onglets est maintenant signalé par un chevron."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "L'en-tête est plus compact : l'alerte d'échec et « Relancer l'étape échouée » remontent d'environ 75 px. Le parcours est identique, en 4 actions."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même chemin en 3 actions. Le menu se referme seul et il y a trois façons de revenir au tableau de bord dans les deux tours."}
  ],
  "regressions": [
    {"scenario": "S2", "titre": "Hiérarchie des titres de la SPEC aplatie", "gravite": "mineur",
     "preuves_avant": ["S2-03-spec.png", "M2-04-spec.png"], "preuves_apres": ["S2-03-spec.png", "S5-03-spec.png", "M2-04-spec.png"],
     "constat": "Avant, « Objectif », « Fonctionnalités » et « Hors périmètre » étaient de vrais titres, plus gros que le texte, et le titre principal était bien plus grand. Après, ils ont à peu près la taille du texte courant. On distingue moins bien les sections de la SPEC, sur desktop comme dans Livrables et sur mobile.",
     "suggestion": "Redonner aux titres markdown (h1/h2) de la SPEC une taille et une graisse nettement supérieures au corps du texte."},
    {"scenario": "S2", "titre": "La consigne pour ajuster la SPEC a disparu de son bloc", "gravite": "mineur",
     "preuves_avant": ["S2-03-spec.png"], "preuves_apres": ["S2-03-spec.png"],
     "constat": "La phrase « Relis-la avant de lancer la construction ; tu peux encore l'ajuster en répondant dans le chat puis en la régénérant » n'est plus sous « Spécification générée ». Le message de statut qui la remplace ne dit plus qu'on peut modifier la SPEC avant de la valider.",
     "suggestion": "Ajouter au message de statut une courte mention du type « …ou ajuste-la via le chat puis régénère »."},
    {"scenario": "M1", "titre": "« Constructions actives » relégué en bas du tableau de bord mobile", "gravite": "mineur",
     "preuves_avant": ["M1-01-haut.png"], "preuves_apres": ["M1-01-tableau.png", "M1-02-defile.png"],
     "constat": "Sur mobile, la section « Constructions actives (0/2) » s'affiche maintenant sous « Autres projets » et le bloc quota, tout en bas d'une page de 1379 px. Une construction en cours ne se voit donc plus sans défiler. En plus, l'ordre de lecture pour l'accessibilité (avant « À traiter ») ne correspond plus à l'ordre affiché.",
     "suggestion": "Afficher « Constructions actives » juste sous « À traiter » quand une construction tourne, et aligner l'ordre du DOM sur l'ordre visuel."},
    {"scenario": "M2", "titre": "« Autres actions » réduit à une icône sans texte sur mobile", "gravite": "mineur",
     "preuves_avant": ["M2-01-cadrage.png", "M3-01-echec.png"], "preuves_apres": ["M2-01-cadrage.png", "M3-01-echec.png"],
     "constat": "Le bouton qui affichait « ⋯ Autres actions ⌄ » n'est plus qu'un « ⋯ » isolé en haut à droite, à côté du fil d'Ariane. Il gagne de la place mais se repère moins bien.",
     "suggestion": "Garder le nom accessible « Autres actions » et envisager un court libellé visible, ou au moins une zone tactile plus marquée."},
    {"scenario": "M1", "titre": "Bandeau démo raccourci sur mobile : l'avertissement sur le contenu a disparu", "gravite": "mineur",
     "preuves_avant": ["M1-01-haut.png"], "preuves_apres": ["M1-01-tableau.png"],
     "constat": "Le bandeau est passé de « …sont simulées — leur contenu ne reflète pas ta demande » à « aucune IA appelée, tout est simulé ». Sur mobile, l'utilisateur n'est plus prévenu que la SPEC et les réponses ne correspondent pas à sa demande.",
     "suggestion": "Garder la mention « le contenu ne reflète pas ta demande », même en version courte."}
  ]
}
```
