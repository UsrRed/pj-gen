J'ai traité les deux priorités, les 6 régressions et 4 problèmes du rapport. Je n'ai rien lancé (ni typecheck, ni tests, ni serveur), comme demandé : c'est le prochain tour de la boucle qui dira si ça tient.

## Priorités imposées
1. **Cibles tactiles mobiles (F2)** :
   - Le fil d'Ariane et le lien de retour utilisent une nouvelle classe du système de design, `crumbLinkClass`. Sur téléphone, c'est un vrai bouton secondaire de 44 px ; sur grand écran, ça reste du texte. Appliqué aux pages Projet, Réglages et Issue.
   - Le bouton « Menu » de l'en-tête et « Tout suspendre / reprendre » du menu mobile passent en taille `md` (44 px).
   - « Détails techniques » et « Ouvrir dans Livrables » sont maintenant de vrais boutons (`Button`) au lieu de liens texte.
2. **S2 en 6 actions au plus (B2)** : après un simple « Envoyer » (bouton ou touche Entrée), si la réponse de l'assistant indique que le cadrage est complet (`ready_for_spec`), la spécification se génère toute seule. Le clic « Générer la spécification » disparaît, la fenêtre de confirmation du lancement reste. Si l'assistant pose encore des questions, rien ne se déclenche. Le bouton « Envoyer et générer » existe toujours, et le texte d'aide sous le champ explique ce comportement.
   - **Limite** : le gain suppose que l'assistant simulé renvoie `ready_for_spec` après la réponse du scénario. Si ce n'est pas le cas, S2 garde ses 7 actions.

## Régressions
1. **Cartes « À traiter »** : le liseré ambre et l'appel à l'action en ambre sont de retour (la règle 7 du système de design est mise à jour en conséquence).
2. **Case « Afficher les détails techniques »** : remplacée par un bouton chevron « Afficher / Masquer les détails techniques », avec sa note sur la même ligne.
3. **Bandeau de relance** : il reste ses 8 secondes au lieu de disparaître dès que l'étape suivante démarre.
4. **Titre de la spécification** : le bloc s'intitule de nouveau « Spécification générée — <nom> », repris du titre du document.
5. **« Autres actions »** : la flèche de menu est revenue sur mobile.
6. **Métadonnées du projet sur mobile** : le `PageHeader` est réorganisé en grille ; la ligne de métadonnées prend toute la largeur sous la ligne titre + menu, et le placement sur grand écran ne change pas.

## Problèmes du rapport
- **n°3 (A2)** : « Enregistrer » n'est en bouton principal que s'il y a des modifications (ou une erreur) ; sinon il est secondaire.
- **n°4 (A4)** : une phrase d'aide sous chacune des trois notifications. La partie Livrables de ce point n'est pas traitée.
- **n°7 (G4)** : le menu mobile a sa propre surface (fond de carte, filet, ombre) mais s'ouvre toujours dans le flux de la page, pas en panneau superposé. La barre d'enregistrement a un fond opaque et un filet en haut.
- **n°10 (E4)** : un seul contrôle pour afficher ou masquer (bouton discret + chevron + `aria-expanded`) pour les détails d'erreur, le journal et les messages précédents. Documenté comme règle 10.

## Fichiers modifiés
- `web/src/ui/Button.tsx`, `web/src/ui/index.ts`, `web/src/ui/PageHeader.tsx`, `web/src/ui/StickyActionBar.tsx`
- `web/src/App.tsx`
- `web/src/pages/ProjectPage.tsx`, `web/src/pages/SettingsPage.tsx`, `web/src/pages/IssuePage.tsx`
- `web/src/components/ChatPanel.tsx` (nouvelle prop `onSent`), `web/src/components/LogViewer.tsx`, `web/src/components/ProjectCard.tsx`
- `web/src/i18n/fr.ts`
- `docs/DESIGN-SYSTEM.md`
