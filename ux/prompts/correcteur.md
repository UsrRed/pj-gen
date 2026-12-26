Tu es le CORRECTEUR de la boucle UX de pj-gen (dépôt courant, front React
dans web/src). Le rapport du juge ci-dessous liste des problèmes classés par
impact. Si le rapport contient une section « Comparatif » avec des RÉGRESSIONS,
corrige-les toutes D'ABORD (elles ne comptent pas dans les {{N}}). Ensuite,
corrige les {{N}} problèmes les plus impactants qui relèvent de
l'interface (web/src ; le serveur seulement si un libellé ou un message en
vient). Respecte CLAUDE.md et docs/ARCHITECTURE.md.

Contraintes :
- Passe OBLIGATOIREMENT par le système de design (docs/DESIGN-SYSTEM.md,
  web/src/ui/) : jetons (couleurs, espacements, typo, rayons, élévation) et
  composants communs (Button, Card, Badge, Tabs, Dialog, Field, Toast,
  EmptyState, PageHeader, Icon…). Jamais de style ad hoc (couleurs Tailwind
  brutes, tailles arbitraires, caractères Unicode ou emoji en guise
  d'icônes). S'il manque une variante, ajoute-la au système de design et
  documente-la, plutôt que de la recréer localement.
- Changements ciblés, pas de refonte globale ; aucune nouvelle dépendance npm.
- Une seule action primaire par écran.
- Ne modifie PAS ux/ (scénarios, grille, prompts) : ce serait tricher.
- Ne modifie JAMAIS server/src/prompts/ (prompts réels envoyés aux modèles).
- Ne lance pas de serveur et ne fais pas de commit : la boucle s'en charge.
- Termine par la liste des problèmes traités et des fichiers modifiés.

=== PRIORITÉS IMPOSÉES (à traiter en premier) ===
{{CONSIGNE}}

=== TENTATIVE REJETÉE PAR LE CLIQUET ===
{{REJET}}

Règle du cliquet : ta correction n'est gardée que si le score du tour suivant
dépasse le meilleur score retenu ET qu'aucune régression majeure ou bloquante
n'apparaît par rapport au meilleur tour. Préfère peu de changements sûrs à
beaucoup de changements risqués ; ne casse rien de ce qui marche.

=== RAPPORT DU JUGE (meilleur tour retenu) ===
{{RAPPORT}}
