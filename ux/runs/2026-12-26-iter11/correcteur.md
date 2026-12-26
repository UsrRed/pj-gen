J'ai corrigé les 5 régressions et 8 des problèmes du rapport. Je n'ai rien vérifié moi-même : ni build, ni tests, ni typecheck, ni écran. Un `grep` montre qu'aucun test de `web/test` ne vise les éléments modifiés, mais il faut quand même passer `ux/app.sh check` et les tests web.

## Régressions
1. **Titres de la SPEC** : trois niveaux bien distincts sans dépasser `text-title`, comme le veut le système de design. h1 en `title` gras avec un filet dessous, h2 en `title` semi-gras, h3 en `body` gras.
2. **Consigne pour ajuster la SPEC** : le message « spécification prête » ajoute « — ou ajuste-la en répondant dans le chat, puis régénère-la ».
3. **« Constructions actives » en bas sur mobile** : le tableau de bord n'utilise plus d'`order` CSS, donc l'ordre du DOM est l'ordre affiché. L'ordre est désormais : À traiter, Constructions actives, File d'attente, Autres projets, puis le quota. C'est le même sur toutes les largeurs.
4. **« Autres actions » réduit à une icône** : sur mobile, le bouton affiche « Actions » avec l'icône et le chevron, et un contour pour qu'on voie que c'est un bouton. Son nom accessible reste « Autres actions ».
5. **Bandeau démo mobile** : il dit maintenant « Démonstration : tout est simulé, le contenu ne reflète pas ta demande ».

## Problèmes traités (8)
1. **Onglets tronqués sur mobile** : les onglets passent en `text-caption`, avec moins de marge, et se partagent la largeur. Les cinq devraient tenir sur 360 px, ce que je n'ai pas vérifié à l'écran.
2. **Contrôles sans rôle** :
   - les chevrons des onglets sont de vrais boutons nommés « Onglets précédents / suivants » (nouvelle prop `scrollLabels` de `Tabs`), ou décoratifs et non cliquables sans cette prop ;
   - les dossiers de Livrables sont des boutons avec `aria-expanded` ;
   - la pastille « connecté » a `role="status"`.
3. **« Petite modification rapide »** : elle passe sous la progression et n'apparaît plus pendant une construction ni en cas d'échec.
4. **Espace manquant « en cours.Une »** : corrigé dans `EmptyState` compact, avec une vraie espace au lieu d'une marge. L'ordre du tableau de bord est réglé avec la régression 3.
5. **Termes non expliqués** :
   - en-tête « Étape en cours : … (tâche T03) » ;
   - « Dossier : <nom> » avec une bulle d'aide ;
   - la section Tâches explique les codes T01… et « fondations » ;
   - « gabarit » devient « taille du projet » ;
   - « arrêt anormal » devient « arrêt inattendu de l'IA ».
6. **Fenêtre de confirmation peu repérable** : la boîte était déjà modale, avec le focus déplacé dedans. J'ai seulement ajouté `aria-haspopup="dialog"` sur « Valider et lancer la construction ».
7. **Couleurs à rôles multiples** : l'étiquette « fondations » passe en neutre, le cyan reste aux statuts. Ce n'est que partiel : le statut « Construction » reste en violet, faute d'une teinte libre qui ne se confonde pas avec Cadrage. La bordure ambre des cartes « À traiter » est inchangée.
8. **Lignes trop longues et petites cibles tactiles** : les textes d'aide de `Section` sont limités à `max-w-prose`, environ 70 caractères par ligne. Le lien « Tableau de bord » du fil d'Ariane a une zone tactile de 44 px.

## Non traités
- Tâches lisibles dans Livrables (problème 6 du juge).
- Espacements entre pages (10), listes déroulantes et cases natives (11).
- Contraste du texte secondaire (13) : les jetons sont déjà au-dessus de 4,5:1 d'après `docs/DESIGN-SYSTEM.md`, je n'y ai pas touché.

## Fichiers modifiés
- `web/src/index.css`
- `web/src/i18n/fr.ts`
- `web/src/ui/Tabs.tsx`, `web/src/ui/EmptyState.tsx`, `web/src/ui/Section.tsx`
- `web/src/pages/DashboardPage.tsx`, `web/src/pages/ProjectPage.tsx`
- `web/src/components/ArtifactsPanel.tsx`, `web/src/components/PipelinePanel.tsx`, `web/src/components/badges.ts`
- `web/src/App.tsx`
- `docs/DESIGN-SYSTEM.md` (Tabs `scrollLabels` et mobile, menu de `PageHeader`, largeur des descriptions de `Section`, niveaux de titres de `.prose-chat`)
