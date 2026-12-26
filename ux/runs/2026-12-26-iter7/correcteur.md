J'ai corrigé les 2 régressions et 8 des problèmes du rapport. Rien n'a été testé : je n'ai lancé ni le typecheck, ni les tests, ni de serveur, et je n'ai rien commité, comme demandé.

**Régressions**
1. **Carte coupée dans le premier écran mobile** : sur mobile, « Tous les projets » (triés par urgence) passe juste sous le titre. La jauge de quota et les constructions actives viennent après. S'il n'y a aucune construction, une seule ligne « Aucune construction en cours. » remplace les emplacements libres. Les emplacements libres ne s'affichent plus que sur desktop. Sur desktop, l'ordre ne change pas.
2. **Couleur des lignes « → … »** : elles sont de nouveau en ambre (`text-amber-300`).

**Problèmes traités**
1. **(#1) Projets sous le pli sur mobile** : réglé par la correction de la première régression. Pour pouvoir placer la jauge à part, j'ai ajouté un composant `QuotaGauge` séparé des bandeaux bloquants.
2. **(#2) Bouton dominant du cadrage** : dès qu'une réponse est saisie, « Envoyer » devient le bouton principal et « Générer la spécification » passe en secondaire. Une phrase sous le champ prévient que générer ne tient pas compte du texte non envoyé. Je n'ai pas fait envoyer le texte automatiquement avant la génération : je n'ai pas vérifié comment le serveur réagit si une génération démarre pendant une réponse en cours.
3. **(#3) Jargon** :
   - Le titre des spécifications devient « # Spécification — … », dans le gabarit de consigne et dans les réponses simulées. Les projets déjà générés gardent leur ancien titre.
   - « Préférence de stack » devient « Préférence de technologies », et « Squelette CLI » devient « Commande de base ».
   - Les modèles ont des noms lisibles (« Opus (le plus capable) »…).
   - « Mettre du quota de côté » devient « Réserver du quota ».
   - L'infobulle de la carte en échec ne montre plus « scaffold: ».
   - Pas encore fait : le regroupement des fichiers techniques sous « Fichiers techniques ».
4. **(#4) Relance sans message** : après « Relancer l'étape échouée », un message s'affiche pendant 8 s : « Relance prise en compte : l'étape « … » repart. »
5. **(#5) Étapes terminées sans durée dans la frise** : elles affichent maintenant « auto », avec une infobulle qui explique pourquoi elles n'ont pas de journal.
6. **(#6) Bandeau de fin** : « Construction terminée » s'affiche aussi sur l'onglet Déploiement, sans le bouton qui mène à cet onglet. Je n'ai pas créé de document « Rapport de fin ».
7. **(#12) Onglets sur deux lignes** : sous 640 px, les onglets se partagent la largeur avec des libellés en 13 px et un espacement réduit, pour tenir sur une ligne à 390 px. Ce calcul de largeur n'a pas été vérifié à l'écran. Le passage à la ligne reste possible en dernier recours.
8. **(#13) Pause / suspendre** : le bouton « Pause » devient « Suspendre » et le statut « En pause » devient « Suspendu ». Ça s'accorde avec « Tout suspendre » et avec le texte du dialogue.

**Corrections partielles en plus**
- **(#9) Intertitres** : ceux du tableau de bord ne sont plus en majuscules et suivent le même style qu'ailleurs (`text-sm font-semibold text-zinc-300`). Je n'ai pas touché au titre interne de la spécification ni aux tailles de petit texte.
- **(#10) Cibles tactiles** : les puces de suggestion, « Envoyer », « Générer la spécification » et les lignes de clé API font maintenant 44 px de haut, avec du texte en 14 px. Les textes d'aide des réglages restent en 12 px.
- **(#11) Éléments sans nom** : j'ai ajouté `aria-label` aux cases context7 et EXA. Je n'ai pas pu confirmer que ce sont bien les deux éléments signalés (e524, e534) : il faudra le vérifier au prochain passage.
- **(#14) Contrôles natifs** : les cases à cocher prennent l'accent indigo (`accent-color`). Les listes déroulantes natives n'ont pas changé.

**Non traités** : #7 (icônes en caractères texte et emoji ⏳) et #8 (cadres imbriqués et répétés).

**Fichiers modifiés**
- `web/src/pages/DashboardPage.tsx`
- `web/src/pages/ProjectPage.tsx`
- `web/src/pages/SettingsPage.tsx`
- `web/src/components/ProjectCard.tsx`
- `web/src/components/QuotaBanner.tsx`
- `web/src/components/ChatPanel.tsx`
- `web/src/components/PipelinePanel.tsx`
- `web/src/i18n/fr.ts`
- `web/src/index.css`
- `server/src/claude/fakeRunner.ts`
- `server/src/prompts/steps.ts`
