J'ai corrigé les 4 régressions et les 8 problèmes. Rien n'a été exécuté : pas de tests, pas de typecheck, pas de serveur, pas de commit. La garde du système de design (`ux/app.sh check` / `web/test/buttonHover.test.ts`) reste donc à lancer par la boucle. Les vérifications automatiques n'ont rien couvert de ce qui suit.

## Régressions (traitées en premier)

1. **Onglet « Déploiement » coupé sur mobile** : un chevron apparaît maintenant sur le bord qui déborde, en plus du dégradé. Un toucher fait défiler la barre. Les marges des onglets sont réduites sur mobile. Une nouvelle option `attention` sur un onglet le garde visible à côté de l'onglet actif quand les deux tiennent ; « Déploiement » l'utilise quand une approbation est attendue.
2. **Libellés d'action des cartes** : ils repassent en ambre (et en semi-gras), distincts du violet des liens. Le bandeau « Mode démonstration » reste gris, comme le veut la règle 7 du système de design, mais tient désormais en une ligne courte sur mobile. La règle 7 est réécrite pour tenir compte de ce changement.
3. **Barres de progression des cartes sans nom** : chaque barre est nommée « Progression NN % » et annonce sa valeur sous la forme « NN % ». Le pourcentage affiché à côté est masqué aux lecteurs d'écran, pour éviter le doublon « 31 % 31 ».
4. **SPEC poussée vers le bas** : le bandeau au-dessus des onglets est supprimé. La confirmation « La spécification est prête… » s'affiche dans le bloc « Spécification générée » lui-même, avec une annonce pour les lecteurs d'écran.

## Les 8 problèmes

1. **Onglets tronqués sur mobile** : traité avec la régression 1.
2. **La zone de saisie du chat recouvre la conversation** : le bloc de saisie est maintenant opaque et séparé du fil par un filet en haut. Sur mobile, le champ ne fait qu'une ligne tant qu'il n'a pas le focus ou de texte, ce qui libère environ 40 px.
3. **Vocabulaire technique non expliqué** :
   - Une ligne visible sous la jauge de quota explique « jetons » et la fenêtre de 5 h.
   - « auto » devient « automatique ».
   - « Petite modification rapide » a un sous-titre toujours visible qui la distingue de « Demander une amélioration », et l'infobulle de cette dernière renvoie à l'autre option.
   - Non traités : le badge « fondations », « passe 1 » et le chemin /tmp.
4. **En-tête du projet trop haut sur mobile** : « Autres actions » devient un vrai bouton, en icône seule sur mobile (nommé pour les lecteurs d'écran) et placé à droite du titre. Le bandeau démo tient en une ligne et la marge du haut de page est réduite.
5. **« scaffold: » visible dans la cause d'échec** : les détails techniques affichent le nom d'étape traduit. « Détails techniques » est aussi devenu un vrai bouton de 44 px.
6. **SPEC non amenée à l'écran sur mobile** : la confirmation est dans le bloc SPEC et le bandeau qui la repoussait a disparu. Je n'ai volontairement pas ajouté de défilement automatique : la règle 6 du système de design l'interdit.
7. **Projets en attente d'action pas mis en avant** : une section « À traiter (n) » apparaît en tête du tableau de bord, suivie de « Autres projets ». Les cartes qui attendent l'utilisateur ont un liseré ambre à gauche, toujours accompagné du libellé d'action.
8. **Hiérarchie typographique peu marquée** : le titre de page passe à 24 px et les titres de section en gras. Les titres affichés dans la SPEC ne dépassent plus 17 px, donc restent sous le titre de page.

## Fichiers modifiés

- `web/src/ui/Tabs.tsx`, `PageHeader.tsx` (nouvelle option `menu`), `Card.tsx` (nouveau `attentionCardClass`), `index.ts`, `ProgressBar.tsx`, `Section.tsx`, `tokens.css`
- `web/src/pages/ProjectPage.tsx`, `web/src/pages/DashboardPage.tsx`
- `web/src/components/ProjectCard.tsx`, `ChatPanel.tsx`, `QuotaBanner.tsx`
- `web/src/lib/errorText.ts`, `web/src/i18n/fr.ts`, `web/src/App.tsx`, `web/src/index.css`
- `docs/DESIGN-SYSTEM.md` : jetons de texte, Card, ProgressBar, PageHeader, Tabs, règle 7 réécrite, nouvelle règle 8 (« confirmation au plus près de ce qu'elle confirme »), ancienne règle 8 renumérotée en 9
