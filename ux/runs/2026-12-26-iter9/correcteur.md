Les 6 régressions et les 8 premiers problèmes du rapport sont corrigés, plus 3 problèmes mineurs (n° 9, 13 et 15). Je n'ai lancé ni les tests ni la vérification de typage, et aucun serveur : rien de tout ça n'a encore tourné, la boucle s'en charge. J'ai ajouté un test du dialogue dans `web/test/ui.test.tsx`.

## Régressions

1. **SPEC écrasée sur mobile (M2)** : dans `Section`, le bloc du titre ne descend plus sous 240 px de large. Sur mobile, « Ouvrir dans Livrables » passe donc sous le titre et le texte d'aide prend toute la largeur.
2. **Onglets sur deux lignes** : `Tabs` reste toujours sur une seule ligne. Sur mobile, la barre défile horizontalement, l'onglet actif reste visible et un fondu sur le bord indique qu'il y a d'autres onglets.
3. **Troisième carte coupée (M1)** : `PageHeader` a une nouvelle variante `compact`. « Nouveau projet » reste à côté du titre sur mobile, ce qui fait gagner une ligne.
4. **Titres de la SPEC peu distincts** : dans le rendu Markdown, `h1` est en taille titre de page et gras, `h2` en taille titre de section et gras, `h3` en semi-gras.
5. **Fenêtre de confirmation hors de la zone principale** : tant que le `Dialog` est ouvert, le reste de la page est inerte (attribut `inert`), donc le lecteur d'écran ne trouve que la fenêtre. Le focus va toujours sur « Revenir ».
6. **« Tout suspendre » confondu avec un lien** : c'est de nouveau un vrai bouton secondaire avec une icône pause, séparé des liens du menu par un filet (à gauche sur desktop, au-dessus dans le menu mobile).

## Problèmes traités

- **n° 1** : même correction que la régression 1.
- **n° 2, B2 (7 actions)** : quand une réponse est saisie, « Générer la spécification » devient « Envoyer et générer la spécification ». Le bouton envoie la réponse, attend celle de l'assistant, puis lance la génération. Les deux appels ne se chevauchent jamais, et rien n'est généré si le tour de l'assistant échoue. Ce bouton est l'action primaire quand l'assistant indique qu'il a ce qu'il faut ; dans ce cas « Envoyer » devient secondaire. Le parcours compte une action de moins, mais seulement quand une réponse est saisie : je n'ai pas vérifié que cela suffit à repasser sous 6 dans le scénario S2.
- **n° 3** : l'onglet « Tableau de bord » n'est plus en surbrillance sur les pages projet.
- **n° 4, jargon (en partie)** : « Artefacts » devient « Livrables ». L'audit apparaît en tête sous le nom « Rapport de fin ». « 2e essai » devient « 1 relance » et son infobulle a été reformulée.
- **n° 5** : même correction que la régression 2.
- **n° 6, jaune à deux rôles** : le bandeau « Mode démonstration » est maintenant neutre (fond de carte, icône info). Les libellés d'action des cartes prennent la couleur d'accent. Cette règle est ajoutée au système de design.
- **n° 7, cadres imbriqués (en partie)** : la barre d'onglets n'est plus une carte, l'onglet actif est souligné.
- **n° 8, titre en double (en partie)** : dans Livrables, le premier titre `#` d'un document clé devient le sous-titre au lieu d'être répété sous le titre.
- **n° 9** : « Demander une amélioration » et « Autres actions » sont maintenant sur la même ligne en mobile.
- **n° 13** : « Demander une amélioration » garde le même style secondaire quel que soit le statut.
- **n° 15** : les cartes affichent toujours « Étape n/13 », et le pourcentage n'est plus lu deux fois par les lecteurs d'écran.

## Ce qui reste à faire

- **n° 4** : il n'y a toujours pas d'infobulle sur « jetons » et « quota ». « scaffold: » n'est pas traduit, car le texte vient du journal brut.
- **n° 7** : les cartes imbriquées des Réglages et le bloc « Petite modification rapide » n'ont pas changé.
- **n° 8** : la graisse des titres de page n'a pas changé. `PageHeader` les affiche déjà en gras, donc je n'ai pas trouvé de correction ciblée.

## Fichiers modifiés

- `web/src/ui/Section.tsx`, `Tabs.tsx`, `Dialog.tsx`, `PageHeader.tsx`
- `web/src/index.css`
- `web/src/App.tsx`
- `web/src/pages/DashboardPage.tsx`, `ProjectPage.tsx`
- `web/src/components/ChatPanel.tsx`, `ConfirmButton.tsx` (nouvelle prop `icon`), `ProjectCard.tsx`, `ArtifactsPanel.tsx`
- `web/src/i18n/fr.ts`
- `web/test/ui.test.tsx`
- `docs/DESIGN-SYSTEM.md` (variantes `PageHeader compact`, comportement de `Tabs`, `Section` et `Dialog`, règle « une couleur, un rôle »)
