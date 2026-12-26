## Synthèse

L'itération 14 améliore le parcours dans l'ensemble. Sur le tableau de bord, desktop comme mobile, les cartes « À traiter » ont maintenant une bordure gauche et un appel à l'action en jaune, ce qui les rend plus visibles. Après « Relancer l'étape échouée », un bandeau confirme que la relance est prise en compte, alors qu'avant rien ne s'affichait. Enfin, la SPEC se génère dès l'envoi de la réponse au cadrage, ce qui économise une action en S2 et en M2.

Aucune régression bloquante ni majeure. J'en relève trois mineures :

1. **Message contradictoire de l'assistant.** Après la génération automatique, l'assistant dit encore « clique sur Générer la spécification quand tu veux », alors que la SPEC est déjà générée et que ce bouton s'appelle désormais « Régénérer la spécification ». Le testeur l'a relevé sur desktop et sur mobile.
2. **SPEC hors de vue sur mobile.** Avant, le titre « Objectif » de la SPEC était visible sans défiler (y = 613 px). Après, l'écran reste sur la conversation et la SPEC est générée au-dessus : il faut remonter la page pour la voir.
3. **Titre du projet coupé sur mobile.** Le lien « Tableau de bord » est devenu un bouton, et « Convertisseur echec » passe maintenant sur deux lignes.

S3, S5, S6 et M4 sont équivalents. Le testeur a fait moins d'actions en S5 et S6, mais le parcours n'a pas changé : il a simplement sauté des étapes facultatives.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même formulaire et même cadrage initial ; seule différence, les cartes « À traiter » du tableau de bord sont mieux mises en avant (bordure et action en jaune)."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "La SPEC se génère dès l'envoi de la réponse, sans clic sur « Générer la spécification » (5 actions contre 7) ; en revanche, le message de l'assistant contredit désormais l'écran."},
    {"scenario": "S3", "meilleur": "egal", "pourquoi": "Même vue Construction : étape n/13, pourcentage, liste des étapes et bandeau de fin identiques ; les instants intermédiaires sont simplement mieux échantillonnés après."},
    {"scenario": "S4", "meilleur": "apres", "pourquoi": "Après la relance, un bandeau « Relance prise en compte : l'étape … repart. » confirme l'action, alors qu'avant aucun retour explicite ne s'affichait."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Mêmes onglets Livrables et Déploiement et même rapport de fin ; l'écart d'actions vient seulement de l'onglet Construction que le testeur n'a pas revisité."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Page et confirmation « Réglages enregistrés à … » identiques ; après enregistrement, le bouton repasse en style neutre, ce qui est cohérent puisqu'il n'y a plus rien à enregistrer."},
    {"scenario": "M1", "meilleur": "apres", "pourquoi": "Même contenu, mais les cartes qui demandent une action se repèrent plus vite grâce à la bordure et à l'appel à l'action jaunes."},
    {"scenario": "M2", "meilleur": "apres", "pourquoi": "Une action de moins grâce à la génération automatique ; mais la SPEC apparaît au-dessus de la conversation, hors de l'écran, et le message de l'assistant est contradictoire."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "Le bandeau de confirmation de relance apparaît aussi sur mobile ; petit défaut : le titre du projet passe maintenant sur deux lignes."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même chemin Menu → Réglages → fil d'Ariane, en 3 actions dans les deux versions."}
  ],
  "regressions": [
    {"scenario": "S2", "titre": "Message de l'assistant contradictoire depuis la génération automatique de la SPEC", "gravite": "mineur",
     "preuves_avant": ["S2-02-reponse.png", "S2-03-spec.png"], "preuves_apres": ["S2-02-reponse.png", "S2-03-spec.png", "M2-03-spec.png"],
     "constat": "Avant, le message « clique sur Générer la spécification quand tu veux » était juste, car le bouton existait. Après, la SPEC est déjà générée et le bouton s'appelle « Régénérer la spécification », mais le message est resté le même. Le testeur a noté cette incohérence sur desktop et sur mobile.",
     "suggestion": "Quand la SPEC est générée automatiquement, adapter la réponse de l'assistant (par exemple : « J'ai rédigé la spécification, elle s'affiche en haut : relis-la puis valide-la »)."},
    {"scenario": "M2", "titre": "Sur mobile, la SPEC générée n'est plus visible sans remonter la page", "gravite": "mineur",
     "preuves_avant": ["M2-04-spec.png"], "preuves_apres": ["M2-03-spec.png"],
     "constat": "Avant, après le clic sur « Générer », le haut de l'onglet était affiché et « Objectif » se trouvait à y = 613 px, donc visible. Après, la génération se déclenche depuis la zone de saisie en bas : l'écran reste sur la conversation et il faut remonter pour voir la SPEC (relevé par le testeur).",
     "suggestion": "Une fois la SPEC générée, faire défiler jusqu'au bloc « Spécification générée » ou afficher un lien « Voir la spécification ↑ » près de la zone de saisie."},
    {"scenario": "M3", "titre": "Titre du projet coupé sur deux lignes dans l'en-tête mobile", "gravite": "mineur",
     "preuves_avant": ["M3-03-relance.png"], "preuves_apres": ["M3-03-apres-relance.png"],
     "constat": "Avant, « Convertisseur echec » tenait sur une ligne sous le lien « Tableau de bord ». Après, le lien est devenu un bouton et le titre passe sur deux lignes (« Convertisseur / echec »), ce qui alourdit l'en-tête.",
     "suggestion": "Donner toute la largeur au titre sur mobile, en plaçant « Autres actions » sur la ligne du fil d'Ariane et non à côté du titre."}
  ]
}
```
