J'ai traité les deux priorités imposées et cinq problèmes du rapport (les régressions et les problèmes 1 à 4 se recoupent, voir ci-dessous). Je n'ai rien exécuté : ni typecheck, ni tests, ni serveur. Ces changements ne sont donc pas encore vérifiés.

**Priorités imposées**
1. **Cibles tactiles de l'en-tête et du menu (F2).** Les liens de navigation et le logo ont maintenant une largeur minimale de 44 px (`min-w-11`) en plus de la hauteur de 44 px qu'ils avaient déjà. Dans le menu mobile, chaque entrée prend toute la largeur. J'ai aussi changé « Consommation » dans les métadonnées : sur téléphone, ce n'est plus un faux lien souligné trop étroit, mais du texte simple. Le pointillé et l'infobulle restent sur grand écran.
2. **S2 en 6 actions au plus (B2).** Le meilleur tour en compte déjà 5 grâce à la génération automatique. Je n'ai rien changé au parcours et la confirmation du lancement reste en place.

**Régressions du comparatif et problèmes principaux**
- **Message de l'assistant contradictoire (régression 1, problème 1).** En mode simulation, l'assistant ne dit plus « clique sur Générer la spécification ». Il dit maintenant « je rédige la spécification, elle s'affichera en haut de cet onglet ; relis-la puis valide-la », et invite simplement à répondre au premier tour. J'ai ajouté la même consigne au vrai assistant : ne jamais demander de cliquer pour générer.
- **Sur mobile, la spécification est hors de l'écran (régression 2, problème 2).** Un bouton « Voir la spécification » apparaît à la fin de la conversation, sur téléphone seulement, juste après la génération. C'est l'utilisateur qui déclenche le défilement, la page ne défile jamais seule. Contrairement à la tentative rejetée, ce n'est pas un bandeau dans la barre de saisie : rien n'est masqué, et la phrase « La spécification est prête… » ne s'affiche toujours qu'une fois.
- **Pas de retour visible au clic sur « Valider et lancer » (problème 3).** Je n'ai pas trouvé la cause : la boîte de confirmation s'ouvre déjà dans le même rendu que le clic. J'ai seulement fait annoncer la confirmation dès son ouverture (rôle `alertdialog`, ajouté en variante dans `Dialog` et documenté). C'est la correction la moins sûre des cinq.
- **En-tête de projet tassé et titre sur deux lignes (régression 3, problème 4).** Dans `PageHeader`, sur téléphone, le lien de retour et « Autres actions » partagent maintenant la première ligne. Le titre prend toute la largeur en dessous, suivi des métadonnées puis des actions. Sur grand écran, la disposition ne change pas.

Les deux tests de `ConfirmDialog` dans `web/test/ui.test.tsx` cherchent maintenant le rôle `alertdialog` au lieu de `dialog`.

**Fichiers modifiés**
- `web/src/App.tsx`
- `web/src/ui/PageHeader.tsx`
- `web/src/ui/Dialog.tsx`
- `web/src/pages/ProjectPage.tsx`
- `web/src/components/ChatPanel.tsx` (nouvel emplacement `threadEnd`, en fin de conversation)
- `web/src/components/PipelinePanel.tsx`
- `web/src/i18n/fr.ts` (`specJump`)
- `server/src/claude/fakeRunner.ts`
- `server/src/prompts/steps.ts`
- `web/test/ui.test.tsx`
- `docs/DESIGN-SYSTEM.md`
