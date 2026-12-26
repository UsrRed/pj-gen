J'ai corrigé les 8 problèmes les plus impactants, et aussi quelques problèmes mineurs au passage. **Rien n'a été compilé ni vérifié** : je n'ai pas d'accès au shell ici, donc ni `npm run typecheck` ni les tests n'ont tourné. La boucle devrait les lancer avant de rejouer les scénarios. Rien n'a été commité, et `ux/` n'a pas été touché.

## Problèmes traités

1. **Page plus large que l'écran sur mobile (bloquant)**
   - En dessous de `lg`, la navigation passe dans un bouton « ☰ Menu » avec liens empilés et « Tout suspendre ». Le logo tient sur une ligne.
   - La page active est indiquée (`NavLink`), et un lien « Tableau de bord » est ajouté.
   - Ce qui débordait passe maintenant à la ligne : ligne d'infos du projet, listes Taille / Étude d'inspiration, en-tête des logs, jauge de quota, bandeaux.
   - La barre d'onglets défile dans son propre conteneur. La zone de texte du cadrage prend toute la largeur sur mobile.
   - Les emplacements vides du tableau de bord tiennent sur une ligne compacte.

2. **Jargon et anglais**
   - Renommés : Mise en place du projet, Étude d'inspiration visuelle, Spécification, Emplacement de construction libre, Dossier du projet, Limites par étape, Journal, Statistiques, Dépannage, jetons, remise à zéro, Réserver du quota, Produit minimal, fondations.
   - Les logs n'affichent plus « run #… crash » : l'état et le type d'erreur sont traduits.
   - Une infobulle explique le quota de 5 h.

3. **Cause d'échec**
   - Le préfixe interne (`scaffold:`) devient « L'étape « Mise en place du projet » a échoué », suivi de la cause et de la suite à donner. Le texte brut est replié dans « Détails techniques ».
   - Sur la carte, la cause s'affiche sur 2 lignes au lieu d'être coupée.
   - Le bandeau disparaît pendant une relance.
   - Le message du serveur n'a pas été modifié : la version actuelle du faux runner ne cite déjà plus `PJGEN_FAKE_FAIL_ONCE`.

4. **Attente déploiement**
   - Un bouton principal « Préparer le déploiement » apparaît dans l'en-tête, avec un bandeau « Construction terminée — prochaine étape… ».
   - La page ne change plus d'onglet toute seule : l'onglet est choisi une seule fois, à l'arrivée sur le projet.

5. **Questions reposées au cadrage**
   - Les questions déjà répondues sont cochées (✓).
   - Si l'assistant renvoie exactement le même message, une note le signale et oriente vers « Générer la spécification ».
   - Je n'ai pas ajouté de bandeau « mode démonstration » : le front ne reçoit aucune indication du mode simulation.

6. **Parcours S2**
   - La spécification s'affiche directement dans l'onglet Cadrage dès qu'elle est prête.
   - Le lancement passe par une petite fenêtre qui résume ce qui va être lancé, avec « Lancer » et « Revenir ». Un double-clic ne peut plus lancer par accident. Après le lancement, la page ouvre l'onglet Pipeline.
   - « Générer la spécification » devient le bouton principal quand l'assistant est prêt.

7. **Clic sur une étape**
   - Un clic ouvre le détail de l'étape (état, durée, tentatives, erreur), avec « Relancer l'étape échouée » et « Voir le journal ↓ ».
   - Les étapes jamais exécutées sont désactivées.
   - Un compteur « Étape X/13 » avec barre de progression s'affiche, et les logs suivent la dernière exécution réelle.

8. **« Annuler », « Améliorer » et « Réessayer »**
   - « Abandonner le projet » est mis à l'écart et demande une confirmation explicite dans une fenêtre.
   - « Demander une amélioration » et « Relancer l'étape échouée » ont chacun une infobulle.

**Au passage :**
- Titre « Tableau de bord », cartes triées par urgence, avec un repère « → Votre réponse est attendue / À relancer / Déploiement à approuver » (n° 12).
- Gris secondaires éclaircis dans la pipeline et la jauge (n° 14).
- Indicateur « reconnexion… » masqué sur les pages sans flux en direct, comme les Réglages (n° 15).
- Noms accessibles ajoutés sur quelques contrôles : listes de la vue projet, zones de texte, onglets (n° 9, en partie).

## Fichiers modifiés
- `web/src/App.tsx`
- `web/src/i18n/fr.ts`
- `web/src/pages/ProjectPage.tsx`
- `web/src/pages/DashboardPage.tsx`
- `web/src/components/PipelinePanel.tsx`
- `web/src/components/ChatPanel.tsx`
- `web/src/components/ConfirmButton.tsx` (nouvelle fenêtre `ConfirmDialog`)
- `web/src/components/ProjectCard.tsx`
- `web/src/components/StatusBadge.tsx`
- `web/src/components/QuotaBanner.tsx`
- `web/src/lib/errorText.ts` (nouveau)

## Pas traités
- n° 9 en entier : modèle par étape, champs tours/minutes et clés API dans les Réglages.
- n° 10 : barre de projet fixe.
- n° 11 : tableaux Markdown et rapport de fin.
- n° 15 : découpage des Réglages.
