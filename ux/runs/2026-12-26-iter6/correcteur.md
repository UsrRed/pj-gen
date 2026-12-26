Les 4 régressions sont corrigées, ainsi que 8 problèmes du rapport. Rien n'a été vérifié : je n'ai pas d'accès shell, donc pas de `npm run typecheck`, pas de tests, pas de rendu à l'écran. Aucun test de `web/test` ne touche les composants modifiés. Pas de commit, `ux/` intact.

## Régressions
1. **« Abandonner le projet » est de retour dans l'en-tête** : il est dans un bouton « Autres actions ▾ », toujours au même endroit dans la zone d'actions, dans tous les états sauf Déployé et Annulé. Ce n'est pas un bouton rouge et la boîte de confirmation ne change pas. Le lien en bas de page est supprimé.
2. **Heures du journal décalées d'une heure** : le serveur écrit maintenant l'heure en UTC (« 2026-12-26T09:48Z »). L'onglet Artefacts la convertit dans le fuseau du navigateur, le même que le chat (nouvelle fonction `localizeStamps`). Limite : les fichiers déjà écrits avec l'ancien format resteront décalés, la conversion ne peut pas les corriger.
3. **Unité de la ligne de quota** : elle affiche de nouveau « … jetons consommés ».
4. **Double flèche dans l'arborescence** : la flèche du navigateur est masquée. Il ne reste qu'une flèche, ▾ (ouvert) ou ▸ (fermé), qui suit l'état réel du dossier.

## Problèmes traités
1. **#1, zone de réponse coupée sur desktop** : la carte du chat calcule sa hauteur pour s'arrêter en bas de l'écran. Le champ, « Envoyer » et « Générer la spécification » sont visibles en entier sans défiler, et c'est le fil qui défile.
2. **#2, jargon** :
   - Le compteur d'essais n'apparaît qu'à partir du 2e essai (« 2e essai »), avec une info-bulle qui l'explique.
   - « Modèle : défaut » est masqué si aucun modèle n'est imposé.
   - « socle technique » devient « fondations ».
3. **#3, cadrage sur mobile** :
   - Si le dernier message de l'assistant est plus haut que la zone, le fil l'affiche depuis son début (on voit les questions).
   - L'en-tête est allégé : barre de quota retirée, identifiant masqué sur téléphone, listes « Taille » et « Étude d'inspiration » déplacées dans l'onglet Cadrage.
4. **#4, accessibilité des réglages avancés** : le contenu replié n'est plus du tout rendu, donc il disparaît de l'arbre d'accessibilité. Chaque sélecteur de modèle a son libellé (« Architecture — Modèle »). La zone d'état vide près d'« Enregistrer » affiche « Aucune modification en attente ».
5. **#5, vue projet trop chargée** :
   - La jauge de quota n'est plus sur la page projet, seulement les bandeaux bloquants.
   - « Petite modification rapide » est déplacée dans les onglets Construction et Déploiement.
   - Les étapes ne sont plus encadrées une à une : elles forment une frise, et seules l'étape en cours, en échec ou en pause ont un fond teinté.
6. **#6, en-tête instable** : une seule disposition dans tous les états. Le titre et le badge de statut sont sur la même ligne, les métadonnées dessous (« Taille : … » en texte simple, séparées par des espaces, sans « · » orphelins), et les actions toujours à droite.
7. **#7, détails non finis** :
   - Le journal utilise la police normale pour les phrases ; la police à chasse fixe reste pour les commandes.
   - Bulles de l'utilisateur moins saturées.
   - Les lignes « → action » des cartes passent en violet, la couleur des boutons principaux, au lieu du jaune des avertissements.
   - Les tailles s'affichent en « 91 octets » au lieu de « 91 o ».
8. **#8, cibles et texte trop petits** :
   - « + Nouveau projet » fait 44 px de haut.
   - Le texte secondaire passe de 12 à 14 px : métadonnées des cartes, emplacements libres, jauge, heures du chat.
   - Le contraste est relevé pour les identifiants T01…, les lignes ✓ du journal et les intertitres du tableau de bord.

**Pas traités :**
- #9 : seules les heures sont corrigées, il n'y a pas d'entrée « Rapport de fin » dans les Artefacts.
- #10 : étapes finales sans durée.
- Le bandeau démo qui passe sous l'en-tête collant au défilement.

## Fichiers modifiés
- `web/src/pages/ProjectPage.tsx`
- `web/src/pages/SettingsPage.tsx`
- `web/src/pages/DashboardPage.tsx`
- `web/src/components/ChatPanel.tsx`
- `web/src/components/PipelinePanel.tsx`
- `web/src/components/LogViewer.tsx`
- `web/src/components/ArtifactsPanel.tsx`
- `web/src/components/QuotaBanner.tsx`
- `web/src/components/ProjectCard.tsx`
- `web/src/lib/format.ts`
- `web/src/i18n/fr.ts`
- `server/src/pipeline/workspace.ts` (format de l'heure dans le journal de progression)
