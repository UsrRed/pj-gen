J'ai corrigé les 8 problèmes prioritaires, plus des parties des n° 9 à 11 et 15. Le rapport ne signalait aucune régression. Rien n'a été vérifié : pas de typecheck, pas de tests, pas de rendu (aucun serveur lancé, aucun commit, comme demandé). J'ai seulement relu le code et vérifié que les tests de `web/test` et `server/test` ne dépendent d'aucun texte que j'ai modifié.

## Problèmes traités

1. **L'en-tête fixe masquait le titre, les onglets et la SPEC.** La cause : le chat faisait défiler toute la page au lieu de son propre fil. Il ne fait plus défiler que son fil, donc le haut de la page reste en place. J'ai aussi ajouté une marge en haut égale à l'en-tête (`scroll-padding-top: 5rem`) pour tous les défilements dans la page. Je n'ai pas fait la barre compacte fixe « nom + statut + onglets » suggérée par le juge : corriger la cause suffit.
2. **« Valider et lancer la construction » hors de l'écran.** Le bouton principal est maintenant aussi en bas du bloc de la spécification, à côté de « Ouvrir dans Artefacts ». Ce dernier passe de lien souligné à bouton secondaire. La bordure intérieure de la spécification a disparu (aide pour le n° 11), et son titre devient un vrai titre de section, sans emoji.
3. **Actions mal alignées et onglets sur deux lignes sur mobile.**
   - Sur mobile, les actions sont empilées en pleine largeur, toutes de 44 px : principale, puis secondaire, puis « Abandonner » en dernier. Sur grand écran, elles tiennent sur une ligne.
   - « Abandonner le projet » utilise le style rouge `btn-danger` à la même taille que les autres, et le trait vertical orphelin a disparu.
   - Les onglets tiennent sur une seule ligne qui défile sur le côté, et l'onglet actif est ramené à l'écran. Le soulignement de l'onglet actif est maintenant une bordure basse.
   - Les emoji 🔄 et ⏸ ont été retirés des boutons.
4. **Jargon et unités.**
   - La consommation affiche son unité (« 37,2k jetons »), y compris la jauge de quota.
   - « Gabarit » devient « Taille ».
   - « 1 échanges » devient « 1 échange avec l'IA », avec le bon accord du pluriel.
   - « Micro-modification en direct » devient « Petite modification rapide ».
   - « fondations » devient « socle technique ».
   - L'onglet « Pipeline » devient « Construction » (aide pour le n° 15).
5. **« Rapport de fin ».** La carte s'appelle désormais « Audit de conformité », avec une description qui correspond au contenu réel. Le titre et le chemin du fichier sont séparés, à l'écran comme pour les lecteurs d'écran, et l'emoji 📘 a disparu.
6. **Message de fin affiché deux fois.** La barre de progression affiche maintenant un résumé neutre (« 13/13 étapes terminées »). Le bandeau vert garde l'appel à l'action.
7. **Compteur de tentatives remis à 1.** La tentative est maintenant comptée sur toutes les exécutions de la même étape ou tâche : une relance après deux échecs affiche « tentative 3 ». Même chose sur la page d'une issue.
8. **Durée « 30 à 90 s » trompeuse.** L'estimation est supprimée du message envoyé par le serveur. Dans le chat, un message « ⏳ … en cours » disparaît dès qu'un message plus récent arrive, donc seul le résultat reste.

## En plus
- **États vides (n° 10) :** une étape qui démarre affiche « L'étape « … » démarre — le journal s'affichera ici… » avec un point animé, au lieu de « … ». « Consommation : — » est masqué quand il n'y a aucune donnée (en-tête du projet, cartes du tableau de bord, journal).
- **Couleurs sans rôle (n° 9) :** les emoji de la navigation (🏠🐙🛠⌨📊⚙) sont retirés. Ceux des autres écrans restent, dont ⚡ sur le panneau de modification rapide.

## Fichiers modifiés
- `web/src/pages/ProjectPage.tsx`
- `web/src/components/ChatPanel.tsx`
- `web/src/components/PipelinePanel.tsx`
- `web/src/components/LogViewer.tsx`
- `web/src/components/ArtifactsPanel.tsx`
- `web/src/components/ProjectCard.tsx`
- `web/src/pages/IssuePage.tsx`
- `web/src/pages/SettingsPage.tsx` (`T.turns` est devenu une fonction, donc le libellé « échanges » y est écrit en dur)
- `web/src/App.tsx`
- `web/src/i18n/fr.ts`
- `web/src/lib/format.ts`
- `web/src/index.css`
- `server/src/cadrage/specService.ts` (libellé seulement)

Je n'ai changé aucun contrat de `docs/INTERFACES.md`, donc ni ce fichier ni `docs/PROGRESS.md` ne sont à mettre à jour.
