## Synthèse

L'itération 9 améliore le parcours sur desktop. Pour S3, il y a enfin deux vraies captures prises pendant la construction, et les états des étapes ont maintenant un texte lisible par l'accessibilité (« terminée : », « en cours : », « à venir : »). Pour S2, les actions « Valider et lancer la construction » et « Régénérer » restent visibles en bas d'écran. Pour S4 et M3, le bouton de relance est placé juste sous la cause de l'échec. S1, S4 et S5 donnent le même résultat, avec le même nombre d'actions.

En revanche, la nouvelle mise en page **régresse sur mobile** :
- **M2 (majeur)** : l'en-tête du bloc « Spécification générée » est écrasé dans une colonne d'environ 130 px. La SPEC et le bouton « Valider » ne sont plus visibles sans défiler.
- **Onglets** : sur mobile, ils passent sur deux lignes et « Déploiement » se retrouve seul sur la seconde.
- **M1** : la carte « Carnet de recettes » est coupée en bas du premier écran.

Sur desktop, il y a trois régressions mineures :
- la hiérarchie des titres de la SPEC est moins nette ;
- « Tout suspendre » ressemble maintenant à un simple lien du menu ;
- la fenêtre de confirmation se trouve hors de la zone principale (`main`) dans l'arbre d'accessibilité.

S2 compte 7 actions au lieu de 6, mais ce n'est pas une régression : le testeur a cliqué « Envoyer » au lieu d'appuyer sur Entrée.

Je n'ai pas ouvert toutes les captures. J'ai regardé côte à côte M1, M2, M3, S2, S3 et S6. Pour S1, S4, S5 et M4, je me suis appuyé sur les journaux.

```json
{
  "verdicts": [
    {"scenario": "S1", "meilleur": "egal", "pourquoi": "Même parcours en 4 actions sans impasse, et la première réponse du cadrage est déjà affichée dans les deux versions."},
    {"scenario": "S2", "meilleur": "apres", "pourquoi": "« Valider et lancer la construction » et « Régénérer la spécification » restent visibles en bas d'écran, et un message dit clairement que la spécification est prête. La 7e action vient seulement d'un clic sur « Envoyer » au lieu de la touche Entrée. Petit bémol : les titres de la SPEC sont moins marqués."},
    {"scenario": "S3", "meilleur": "apres", "pourquoi": "Deux vraies captures pendant la construction (3/13 puis 7/13) au lieu d'une seule. Les états des étapes ont un libellé lisible par l'accessibilité, alors qu'avant ils passaient par des icônes masquées."},
    {"scenario": "S4", "meilleur": "egal", "pourquoi": "Même cause compréhensible, même relance en 3 actions, même état final."},
    {"scenario": "S5", "meilleur": "egal", "pourquoi": "Mêmes livrables et même décision de déploiement en 5 actions. L'onglet affiche maintenant « Déploiement (déploiement à approuver) », ce qui aide un peu. Il n'existe toujours pas de « rapport de fin » explicite."},
    {"scenario": "S6", "meilleur": "egal", "pourquoi": "Explications et enregistrement confirmés de la même façon. La section « Construction » a maintenant un titre et le texte de mise à jour est plus clair. En contrepartie, la barre fixe d'enregistrement se détache moins bien du contenu qui défile dessous."},
    {"scenario": "M1", "meilleur": "avant", "pourquoi": "Avant, les trois cartes et leur libellé d'action tenaient dans le premier écran. Après, la carte « Carnet de recettes » est coupée et « Ta réponse est attendue » n'est visible qu'après défilement."},
    {"scenario": "M2", "meilleur": "avant", "pourquoi": "Avant, la SPEC complète et le bouton « Valider » étaient visibles sans défiler. Après, l'en-tête de la spécification est écrasé en colonne étroite, les onglets passent sur deux lignes et la SPEC est repoussée sous l'écran."},
    {"scenario": "M3", "meilleur": "apres", "pourquoi": "Le bouton de relance est placé juste sous la cause, dans l'alerte, ce qui fait une action de moins. En contrepartie, les onglets passent sur deux lignes et la progression de l'étape échouée sort du premier écran."},
    {"scenario": "M4", "meilleur": "egal", "pourquoi": "Même chemin en 3 actions (Menu, Réglages, fil d'Ariane) dans les deux versions."}
  ],
  "regressions": [
    {"scenario": "M2", "titre": "En-tête de la spécification écrasé sur mobile, SPEC et bouton « Valider » hors de l'écran", "gravite": "majeur",
     "preuves_avant": ["M2-03-spec.png"], "preuves_apres": ["M2-04-spec.png"],
     "constat": "Le titre « Spécification générée » et le bouton « Ouvrir dans Artefacts » sont sur la même ligne en mobile. Le texte d'aide est donc compressé dans une colonne d'environ 130 px sur 6 lignes. Avant, la SPEC entière et « Valider et lancer la construction » tenaient dans le premier écran. Après, on ne voit que le début des fonctionnalités.",
     "suggestion": "Sous environ 480 px, mettre le bouton « Ouvrir dans Artefacts » sous le titre, ou le réduire à une icône, et laisser le texte d'aide prendre toute la largeur."},
    {"scenario": "M2", "titre": "Onglets du projet sur deux lignes en mobile", "gravite": "mineur",
     "preuves_avant": ["M2-03-spec.png", "M3-01-echec.png"], "preuves_apres": ["M2-04-spec.png", "M3-01-echec.png"],
     "constat": "Avant, les 5 onglets tenaient sur une ligne. Après, « Déploiement » se retrouve seul sur une seconde ligne, ce qui ajoute environ 50 px et isole visuellement cet onglet.",
     "suggestion": "Réduire le padding des onglets en mobile ou rendre la barre défilable horizontalement sans retour à la ligne."},
    {"scenario": "M1", "titre": "Troisième carte projet coupée au premier écran mobile", "gravite": "mineur",
     "preuves_avant": ["M1-01-tableau.png"], "preuves_apres": ["M1-01-haut.png"],
     "constat": "La ligne de résumé et le gros bouton « Nouveau projet » pleine largeur repoussent les cartes vers le bas. La carte « Carnet de recettes » est coupée et son libellé « Ta réponse est attendue » n'est plus visible sans défiler. Avant, les trois cartes étaient entières.",
     "suggestion": "Rendre le bouton « Nouveau projet » plus compact (à côté du titre, comme avant) ou fusionner la ligne de résumé avec le titre."},
    {"scenario": "S2", "titre": "Titres de la SPEC moins distincts", "gravite": "mineur",
     "preuves_avant": ["S2-03-spec.png"], "preuves_apres": ["S2-03-spec.png"],
     "constat": "Les titres « Objectif », « Fonctionnalités » et « Hors périmètre » étaient en gras et plus grands. Ils ont maintenant presque le même poids et la même taille que le texte courant, donc la SPEC est plus difficile à parcourir.",
     "suggestion": "Remettre une graisse et une taille distinctes pour les titres de niveau 2 et 3 dans le rendu de la SPEC."},
    {"scenario": "S2", "titre": "Fenêtre de confirmation hors de la zone principale pour l'accessibilité", "gravite": "mineur",
     "preuves_avant": ["S2-04-confirmation.png"], "preuves_apres": ["S2-05-confirmation.png"],
     "constat": "D'après le journal d'après, après le clic sur « Valider… », la zone principale (`main`) ne changeait pas. La fenêtre « Lancer la construction ? » se trouvait ailleurs et le testeur ne l'a repérée qu'en la cherchant explicitement. Avant, ce problème n'était pas signalé.",
     "suggestion": "Rendre la fenêtre comme une vraie boîte de dialogue modale (role=dialog, aria-modal), déplacer le focus sur « Revenir » et rendre le reste de la page inerte."},
    {"scenario": "S6", "titre": "« Tout suspendre » ressemble à un simple lien du menu", "gravite": "mineur",
     "preuves_avant": ["S6-01-reglages-haut.png"], "preuves_apres": ["S6-01-reglages-haut.png"],
     "constat": "Cette action globale à fort impact était un bouton encadré, bien séparé des liens. Elle a maintenant le même style que les liens de navigation, donc elle est plus facile à confondre avec eux ou à cliquer par erreur.",
     "suggestion": "Lui redonner l'aspect d'un bouton (bordure ou couleur d'avertissement) et la séparer visuellement des liens."}
  ]
}
```
