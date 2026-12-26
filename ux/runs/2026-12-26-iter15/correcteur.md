J'ai traité les 3 régressions et 5 problèmes du rapport. Rien n'a été vérifié : je n'ai pas d'accès shell ici, donc ni `npm run typecheck`, ni les tests web, ni la garde du système de design (`ux/app.sh check`) n'ont tourné. Il faut les lancer avant de garder la correction.

## Priorités imposées
1. **Navigation mobile, cibles de 44 px (F2)** : les liens et boutons de l'en-tête et du menu font déjà 44 px, je n'y ai pas touché. Deux corrections ailleurs :
   - **« Consommation »** : le soulignement pointillé n'apparaît plus qu'à la souris (`pointer-fine:`). Au doigt, il ressemblait à un petit lien.
   - **Onglets du projet** : chaque onglet fait au moins 44 px de large (`min-w-11`), en plus des 44 px de haut.
2. **S2 en 6 actions au plus (B2)** : le juge en compte déjà 5. Je n'ai donc retiré aucune étape, et la boîte de confirmation du lancement est conservée.

## Régressions
1. **Message de l'assistant contradictoire** : les réponses du mode démonstration, qui viennent du serveur, ne renvoient plus vers un bouton disparu. La première dit « la spécification sera rédigée dès ta réponse », la suivante « je rédige la spécification maintenant. Relis-la puis valide-la ».
2. **SPEC hors de l'écran sur mobile** : une fois la SPEC rédigée, la barre de réponse affiche « Spécification rédigée : elle s'affiche en haut de cet onglet » et un bouton « Voir la spécification » qui y remonte. La page ne défile que sur ce clic, jamais toute seule.
3. **Titre du projet coupé sur deux lignes** : sur téléphone, « Autres actions » passe sur la ligne du fil d'Ariane et le titre prend toute la largeur en dessous.

## Problèmes du rapport
1. **#1, libellés instables (E1)** : le bouton s'appelle toujours « Générer la spécification ». Les variantes « Envoyer et générer… » et « Régénérer… » sont supprimées, l'icône et l'infobulle indiquent la régénération. Avant l'envoi, le champ annonce « Ta réponse : la spécification sera rédigée dès l'envoi ». Les textes d'aide ont été alignés sur ce libellé unique.
2. **#2, SPEC hors écran** : réglé par le bouton « Voir la spécification » (régression 2).
3. **#4, en-tête de projet tassé sur mobile** : réglé par le nouvel agencement de l'en-tête (régression 3).
4. **#5, « Valider et lancer la construction » affiché deux fois sur mobile** : la copie dans le bloc SPEC est retirée. Il ne reste que celle de la barre du bas, comme sur desktop.

Je n'ai pas traité le **#3** (pas de retour immédiat au clic sur « Valider et lancer la construction ») : dans le code, la boîte s'ouvre déjà au même rendu que le clic et reçoit le focus. Je n'ai pas trouvé de correctif sûr et ciblé.

## Fichiers modifiés
- `server/src/claude/fakeRunner.ts` : les deux réponses de cadrage simulées.
- `web/src/i18n/fr.ts` : ajout de `chatPlaceholderSpec`, `specReadyInChat` et `specJump` ; suppression de `sendAndGenerateSpec` et `regenerateSpec` ; mise à jour de `specPreviewHint`, `specReadyNotice` et `unsentDraftHint`.
- `web/src/components/ChatPanel.tsx` : nouvelles props `placeholder` et `notice`.
- `web/src/pages/ProjectPage.tsx` : libellé unique, avis « Voir la spécification », bouton en double retiré, soulignement de « Consommation » à la souris seulement.
- `web/src/components/PipelinePanel.tsx` : même soulignement à la souris seulement.
- `web/src/ui/PageHeader.tsx` : nouvel agencement sur téléphone.
- `web/src/ui/Tabs.tsx` : `min-w-11`.
- `docs/DESIGN-SYSTEM.md` : `PageHeader` décrit avec le menu sur la ligne du fil d'Ariane, et la règle 6 complétée (bouton « Voir … », action primaire présente une seule fois, soulignement à la souris seulement).
