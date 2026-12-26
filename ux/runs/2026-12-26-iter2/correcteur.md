Les 8 problèmes prioritaires sont corrigés, plus quatre problèmes mineurs au passage. **Rien n'a été compilé ni testé** : je n'avais pas de shell, donc ni `npm run typecheck` ni `npm test` n'ont tourné. La boucle doit les lancer avant de rejouer les scénarios. Rien n'a été commité, et `ux/` n'a pas été touché.

## Problèmes traités

1. **Jargon et anglais (n° 1)**
   - « SPEC » devient « spécification » partout, y compris dans les messages du serveur et du faux runner (« Générer la spécification »).
   - Renommés : « Renforcement des tests », « Finition de l'interface », « Tests automatiques GitHub », « Construction en cours », « remise à zéro du quota », « Assistants IA actifs en même temps », « copie du projet » (au lieu d'« arbre de travail git »), « dossier du projet » (au lieu de « workspace »).
   - `PJGEN_HOST` et `run_cmd` ne sont plus affichés.
   - « jetons » / « tokens » deviennent « Consommation », avec une infobulle qui explique le terme. « tours » devient « échanges ».
   - Journal : les lignes « ▶ session … modèle … » et les commandes brutes (« → Bash … ») sont masquées par défaut. Une case « Afficher les détails techniques » les fait réapparaître et indique combien de lignes sont masquées.
2. **Page Réglages (n° 2)**
   - Une barre fixe en bas de l'écran garde « Enregistrer » toujours visible. Elle affiche « ● Modifications non enregistrées », puis « Réglages enregistrés à HH:MM ✓ », qui reste affiché, ou l'erreur.
   - Chaque réglage a maintenant une ligne d'aide visible.
   - « Modèle par étape » et « Limites par étape » sont repliés dans « Réglages avancés ».
3. **Rapport d'audit en texte brut (n° 3)**
   - Les tableaux Markdown s'affichent maintenant comme de vrais tableaux. J'ai écrit un petit composant `Markdown` parce que `remark-gfm` n'est pas installé. Il sert dans Artefacts, l'aperçu de la spécification et le chat.
   - En tête de l'onglet Artefacts, un bloc « Documents clés » propose : Rapport de fin (`FEATURE_AUDIT.md`, ouvert par défaut quand il existe), Spécification, Journal de progression. Le « Rapport de fin » ouvre l'audit existant : je n'ai pas créé de nouveau résumé.
4. **Cadrage simulé (n° 4)** : un bandeau « Mode démonstration » s'affiche sur toutes les pages quand `/api/health` renvoie `fakeCli`. Il dit clairement que les réponses du cadrage, la spécification et la construction sont simulées. La spécification simulée s'intitule toujours « Projet simulé » et ne reprend pas encore les réponses de l'utilisateur.
5. **Noms accessibles (n° 5)**
   - Formulaire de création : chaque liste est reliée à son libellé, et le titre et la description ont un nom.
   - Réglages : les 19 listes de modèle s'appellent « <étape> — modèle », et les 38 champs « <étape> — échanges max » / « <étape> — minutes max ». Les champs de clé ont un libellé visible « Clé API context7 / EXA / … ».
6. **Mobile (n° 6)**
   - Les onglets passent à la ligne au lieu de défiler : plus de « D… » coupé.
   - Le texte du gabarit proposé passe à la ligne au lieu d'être tronqué.
   - Cibles d'environ 44 px : la ligne entière des cases à cocher est cliquable, ainsi que les onglets, les puces d'étape (sur mobile), « Abandonner le projet » et les raccourcis d'Artefacts.
7. **Noms d'action en double (n° 7)**
   - Le bouton d'en-tête « ▶ Préparer le déploiement » est supprimé. L'en-tête reste identique sur tous les onglets.
   - Le bandeau ne garde qu'un seul appel, « Approuver le déploiement → », qui porte le même nom que le bouton de l'onglet.
8. **Réglages sans repère (n° 8)**
   - Un fil d'Ariane « Tableau de bord › Réglages » est ajouté.
   - La pastille « connecté » est conservée : la page Réglages s'abonne au flux en direct.

**Au passage :**
- Le gabarit s'affiche dans une étiquette grise « Gabarit : … » au lieu d'une pastille colorée (n° 9).
- La barre de progression devient rouge en cas d'échec et verte à la fin (n° 9).
- La carte du tableau de bord affiche la même progression par étape que la vue projet (n° 10).
- Les actions principales sont toutes en violet, plus de boutons verts (n° 13).
- Les gris secondaires sont éclaircis (n° 14).
- Les boutons désactivés expliquent ce qui manque : création, Envoyer, test de notification (n° 12).

## Fichiers modifiés
- `web/src/App.tsx`
- `web/src/api/client.ts` (ajout de `api.health()`, la route existait déjà)
- `web/src/i18n/fr.ts`
- `web/src/lib/format.ts`
- `web/src/pages/SettingsPage.tsx`
- `web/src/pages/ProjectPage.tsx`
- `web/src/components/Markdown.tsx` (nouveau)
- `web/src/components/ArtifactsPanel.tsx`
- `web/src/components/ChatPanel.tsx`
- `web/src/components/LogViewer.tsx`
- `web/src/components/PipelinePanel.tsx`
- `web/src/components/ProjectCard.tsx`
- `web/src/components/NewProjectModal.tsx`
- `web/src/components/DeployPanel.tsx`
- `server/src/cadrage/specService.ts` (messages)
- `server/src/claude/fakeRunner.ts` (libellés)
- `server/test/specGuard.test.ts` (chaînes attendues alignées sur les nouveaux messages)

## Pas traités
- n° 10 en partie : le séparateur « Relance à HH:MM » dans le journal et la numérotation continue des tentatives.
- n° 11 : le résumé des actions attendues en haut du tableau de bord sur mobile.
