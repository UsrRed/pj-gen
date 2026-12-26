J'ai corrigé les 3 régressions et 8 problèmes du rapport. Je n'ai rien exécuté (je n'ai pas d'accès shell) : ni `npm run typecheck`, ni les tests, ni de rendu à l'écran. J'ai relu à la main le seul test qui touche le CSS des boutons (`web/test/buttonHover.test.ts`), il reste compatible, et aucun test ne vérifie les libellés que j'ai changés. Pas de commit, comme demandé.

## Régressions

- **R1, la spécification n'est plus amenée à l'écran sur mobile** : quand une génération lancée pendant la visite se termine, la page défile jusqu'à « Spécification générée », mais seulement si le titre est hors de vue.
- **R2, onglet « Déploiement » coupé** : la barre d'onglets passe de nouveau à la ligne au lieu de défiler de côté, et le code qui gérait ce défilement est supprimé.
- **R3, « Abandonner » trop visible** : le bouton rouge quitte l'en-tête. Il devient un lien discret en bas de la page (nouveau style `.btn-link-danger`), et la boîte de confirmation ne change pas.

## Problèmes traités

1. **#1, action principale hors écran en cadrage** : l'en-tête n'a plus de bouton rouge, et la carte du chat est plus courte sur téléphone. La zone de réponse et « Générer la spécification » remontent donc dans le premier écran.
2. **#2, jargon technique** :
   - Le journal de progression affiche des heures lisibles (« 2026-12-26 09:48 ») et « dossier du projet créé » au lieu de « workspace initialisé ».
   - Remplacements de libellés : « selon les réglages » au lieu de « défaut (réglages) », « Mettre du quota de côté » au lieu de « Réserver du quota » (avec une infobulle), « technologies » au lieu de « stack », « taille » au lieu de « gabarit ».
   - « SPEC » disparaît des messages d'erreur du serveur, et la jauge de quota ne dit plus « jetons ».
   - Dans Artefacts, les documents clés montrent une description au lieu d'un chemin de fichier.
3. **#3, spécification hors écran sur mobile** : réglé par R1. Le message du chat dit aussi où se trouve la spécification (« en haut de l'onglet Cadrage ») au lieu de « ci-dessus ».
4. **#4, icônes hétérogènes** : j'ai retiré les emoji des boutons, titres, bandeaux et messages d'erreur (⚡ 🧪 ✂ ⏸ ▶ 📄 📋 📂 📁 🔐 ⚠️ ⏳ 🔒 🎨 🔄 🗑 ❓). L'étape en pause utilise désormais le signe ‖ au lieu de ⏸.
5. **#5, « 31 % » sur deux lignes** : le pourcentage ne passe plus à la ligne et garde une largeur fixe. La barre d'onglets est réglée par R2.
6. **#6, boutons en double** :
   - « Valider et lancer la construction » n'apparaît plus qu'une fois dans l'onglet Cadrage, sous la spécification. Si la spécification ne s'affiche pas, le bouton reste quand même visible.
   - Le bandeau de fin de construction affiche « Voir le déploiement → » et ne double plus « Approuver le déploiement ».
7. **#11, texte secondaire peu contrasté** :
   - Les gris trop sombres passent à un gris plus clair dans les panneaux Accès et Aperçu.
   - « Détails techniques », sur l'alerte rouge, est plus contrasté et sa zone cliquable fait 44 px.
   - Le lien de réserve de quota a lui aussi une cible de 44 px sur mobile.
8. **#14, style des boutons instable et tutoiement mêlé** :
   - « Générer la spécification » garde le même style pendant la génération.
   - Un bouton principal désactivé s'affiche maintenant en gris neutre au lieu de la couleur principale.
   - Les cartes disent « Ta réponse est attendue ».

En plus, partiellement, pour le #9 : le titre « Documents clés » n'est plus en majuscules grises, et l'identifiant sous le nom du projet n'est plus en police à chasse fixe.

## Fichiers modifiés
- `web/src/pages/ProjectPage.tsx`
- `web/src/components/ChatPanel.tsx`
- `web/src/components/PipelinePanel.tsx`
- `web/src/components/ArtifactsPanel.tsx`
- `web/src/components/QuotaBanner.tsx`
- `web/src/components/AccessPanel.tsx`
- `web/src/components/AppPanel.tsx`
- `web/src/components/CutModal.tsx`
- `web/src/components/DeployPanel.tsx`
- `web/src/components/ProjectCard.tsx`
- `web/src/App.tsx`
- `web/src/i18n/fr.ts`
- `web/src/index.css`
- `server/src/pipeline/workspace.ts` (heure lisible dans le journal de progression)
- `server/src/cadrage/specService.ts` (message du chat)
- `server/src/http/routes/projects.ts` (messages d'erreur)

Pas traités : #7 (rapport de fin), #8 (cartes à traiter en tête du tableau de bord sur mobile), #10 (trop de cadres), #12 (sauf deux cibles tactiles), #13 (arbre d'accessibilité des réglages). Je n'ai touché ni à `ux/`, ni aux contrats décrits dans `docs/INTERFACES.md`.
