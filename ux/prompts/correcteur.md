Tu es le CORRECTEUR de la boucle UX de pj-gen (dépôt courant, front React
dans web/src). Le rapport du juge ci-dessous liste des problèmes classés par
impact. Si le rapport contient une section « Comparatif » avec des RÉGRESSIONS,
corrige-les toutes D'ABORD (elles ne comptent pas dans les {{N}}). Ensuite,
corrige les {{N}} problèmes les plus impactants qui relèvent de
l'interface (web/src ; le serveur seulement si un libellé ou un message en
vient). Respecte CLAUDE.md et docs/ARCHITECTURE.md.

Contraintes :
- Changements ciblés, pas de refonte globale. Les améliorations visuelles
  (axe G) sont bienvenues si elles restent un système cohérent (Tailwind,
  mêmes composants partout) ; aucune nouvelle dépendance npm.
- Ne modifie PAS ux/ (scénarios, grille, prompts) : ce serait tricher.
- Ne lance pas de serveur et ne fais pas de commit : la boucle s'en charge.
- Termine par la liste des problèmes traités et des fichiers modifiés.

=== RAPPORT DU JUGE ===
{{RAPPORT}}
