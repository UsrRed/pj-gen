# Système de design de l'interface web

Tout l'aspect de `web/` passe par `web/src/ui/` : des **jetons** (couleurs, tailles, rayons…)
et des **composants** partagés. Une page n'écrit jamais une couleur, une taille de texte ou
un style de bouton « à la main » : elle compose des composants et des classes de jetons.
`web/src/ui/` ne dépend de rien d'autre dans `web/src` (ni store, ni API, ni `fr.ts`) :
tous les libellés arrivent en props.

## Jetons (`web/src/ui/tokens.css`)

Déclarés dans le bloc `@theme` de Tailwind 4, qui **remet à zéro** la palette, l'échelle
de texte, les rayons et les ombres par défaut : `bg-zinc-800` ou `text-sm` ne génèrent plus
rien. Le test `web/test/buttonHover.test.ts` (garde du système de design) refuse aussi
toute couleur brute, taille par défaut, ancienne classe `.btn-*`/`.card` ou glyphe
Unicode servant d'icône dans `web/src`.

| Famille | Jetons → classes |
|---|---|
| Surfaces | `page` #0b0b0e, `surface-1` #151519, `surface-2` #1e1e24, `surface-3` #2a2a31 ; filets `line`, `line-strong` ; voile `scrim` |
| Texte | `fg` #f4f4f5, `fg-soft` #d4d4d8, `fg-muted` #a8a8b3, `fg-disabled` #71717a |
| Accent (un seul) | `accent` #4f46e5 (fond de l'action primaire), `accent-hover`, `on-accent`, `accent-fg` #aab4ff, `accent-bg`, `accent-border`, `accent-solid` ; anneau de focus `focus` #aab4ff |
| Statuts | `success`, `warning`, `danger`, `info`, `neutral`, chacun en `-fg` (texte), `-bg` (fond), `-border`, `-solid` (pastille, barre) |
| Texte | `text-display` 24/32 px (titre de page, seul à cette taille), `text-title` 17/24 (titre de section, gras ; un titre de carte descend d'un niveau : `text-body` semi-gras), `text-body` 14/22, `text-caption` 13/18 ; `font-sans`, `font-mono`. Un document affiché (SPEC, Markdown) ne dépasse jamais `text-title`, mais garde trois niveaux nets (`.prose-chat`) : h1 `title` gras + filet dessous, h2 `title` semi-gras, h3 `body` gras |
| Rayons | `rounded-sm` 6 px, `rounded-md` 10, `rounded-lg` 14 (+ `rounded-full`) |
| Élévation | `shadow-raised` (bouton primaire), `shadow-overlay` (dialogue) |
| Variables | `--touch-target` 44 px (`min-h-11`), `--header-height` |

Espacements : l'échelle Tailwind (pas de 4 px) est conservée telle quelle.

### Contrastes (WCAG 2.1, calculés)

| Couple | Ratio | Exigence |
|---|---|---|
| `fg` sur page / surface-1 / 2 / 3 | 17,9 / 16,6 / 15,1 / 13,0 | AA 4,5 |
| `fg-soft` sur page / surface-1 / 2 / 3 | 13,3 / 12,3 / 11,2 / 9,6 | AA 4,5 |
| `fg-muted` sur page / surface-1 / 2 / 3 | 8,4 / 7,7 / 7,0 / 6,1 | AA 4,5 |
| `<ton>-fg` sur son `<ton>-bg` (accent, success, warning, danger, info, neutral) | 8,3 / 10,0 / 10,6 / 8,5 / 9,5 / 10,4 | AA 4,5 |
| `<ton>-fg` sur surface-1 | 9,3 / 12,0 / 12,6 / 9,6 / 10,9 / 12,3 | AA 4,5 |
| `fg` / `fg-muted` sur un fond de ton | 13,9–14,9 / 6,5–6,9 | AA 4,5 |
| blanc sur `accent` / `accent-hover` | 6,3 / 5,6 | AA 4,5 |
| anneau `focus` sur page / surface-1 | 10,0 / 9,3 | non-texte 3 |
| `line-strong` (bord de champ) sur surface-1 / 2 | 3,5 / 3,2 | non-texte 3 |
| `fg-disabled` sur surface-2 | 3,4 | exempté (désactivé) |

## Composants (`web/src/ui/index.ts`)

| Composant | API (props principales) |
|---|---|
| `Icon` | `name` (jeu SVG local dérivé de Lucide, licence ISC en tête du fichier), `size`, `label` (sinon `aria-hidden`) |
| `Button` | `variant` primary/secondary/ghost/danger/link-danger, `size` md (44 px) / sm (36 px, 44 au doigt), `icon`, `iconRight`, `busy` + `busyLabel`, `fullWidth` ; `type="button"` par défaut. `buttonClass()` pour un lien stylé en bouton ; `crumbLinkClass` pour le fil d'Ariane / lien de retour : bouton secondaire de 44 px sur téléphone (ou écran tactile), simple texte souligné au survol sur grand écran |
| `IconButton` | `icon`, `label` **obligatoire** (nom accessible + infobulle) |
| `Card` | `level` 1/2, `padding` none/sm/md, `as` ; `interactiveCardClass` pour une carte cliquable ; `attentionCardClass` (liseré ambre à gauche) pour une carte qui attend l'utilisateur (y compris celles de « À traiter »), toujours avec le libellé d'action en texte `warning-fg` |
| `Badge`, `StatusBadge`, `StatusIcon` | `tone` ; `StatusBadge` : `label`, `srPrefix` (« Statut : »), `icon`, `pulse` ; `StatusIcon` : `state` done/active/failed/paused/pending + libellé lu par les lecteurs d'écran |
| `ProgressBar` | `value`, `tone`, `label` (role=progressbar, `aria-valuetext` « NN % ») ; toujours nommée, y compris dans une carte-lien (masquer plutôt le pourcentage visible voisin avec `aria-hidden`) |
| `Alert` | `tone`, `title`, `icon`, `actions` (la remédiation vit DANS l'alerte), `role` |
| `Toast` | `message`, `tone`, `busy` ; région `aria-live` toujours montée |
| `EmptyState` | `icon`, `title`, `description`, `action`, `compact` |
| `PageHeader` | `title`, `breadcrumb`, `badges`, `meta`, `primaryAction`, `secondaryActions`, `menu` (menu « Autres actions » : sur mobile, à droite du fil d'Ariane — ou du titre s'il n'y en a pas —, pour que le titre ait toute la largeur en dessous ; après les actions sur écran large ; même libellé visible « Autres actions », même style `secondary` et même chevron sur toutes les tailles) ; sur téléphone, `meta` occupe toute la largeur sous la ligne titre + menu (jamais tassée dans la colonne à gauche du menu) ; `compact` : les actions restent sur la ligne du titre même sur mobile (titre court, une action courte — tableau de bord) |
| `Section` | `title`, `description` (limitée à ~70 caractères par ligne, `max-w-prose`), `actions`, `card` (false = pas de fond, pour une liste de cartes) ; sur mobile, les actions passent sous le titre plutôt que de le tasser (titre ≥ 240 px) |
| `StickyActionBar` | barre d'action collée en bas (`fixed`), `status` à gauche ; fond opaque `surface-1` + filet `line-strong` en haut, pour ne jamais se confondre avec le contenu qu'elle recouvre. Son bouton n'est `primary` que s'il y a quelque chose à enregistrer (sinon `secondary`) |
| `Tabs` / `TabPanel` | `tabs` {id, label, indicator}, `value`, `onChange`, `label`, `idPrefix` ; flèches/Début/Fin ; à plat (soulignement accent sous l'onglet actif, pas de carte), toujours sur **une** ligne : sur mobile, libellés en `text-caption`, marges serrées et largeur partagée, pour que cinq onglets courts tiennent sur 360 px sans défiler ; s'ils débordent malgré tout, défilement horizontal, onglet actif gardé visible — et l'onglet `attention` (prochaine action de l'utilisateur) avec lui quand les deux tiennent —, fondu + chevron sur le bord qui déborde. `scrollLabels` {prev, next} : les chevrons deviennent de vrais boutons nommés (hors de l'ordre Tab, les flèches du clavier suffisent) ; sans, ils sont décoratifs et non cliquables |
| `Dialog` / `ConfirmDialog` | portail, piège de focus, Échap, focus rendu à la fermeture ; le reste de la page devient `inert` tant qu'il est ouvert (seule la boîte existe pour un lecteur d'écran) ; `ConfirmDialog` : `confirmVariant`, `busy`, focus initial sur Annuler |
| `Field`, `Input`, `Textarea`, `Select`, `CheckboxField` | `Field` : `label`, `hint`, `error`, `inline`, `hideLabel` + rendu enfant qui reçoit `id`/`aria-describedby`/`aria-invalid` ; `Select` : `select` natif (clavier, sélecteur mobile) sans la flèche du système, chevron `Icon` à droite ; `CheckboxField` : toute la ligne fait 44 px, à utiliser pour toute case à cocher d'un réglage (pas pour afficher/masquer un contenu, voir règle 10) |

Les correspondances métier (statut de projet → ton, etc.) restent côté application dans
`web/src/components/badges.ts`.

## Règles

1. **Une seule action primaire par écran** (bouton `primary`). Le reste est `secondary`,
   `ghost` ou dans « Autres actions ». Une action destructrice passe par `ConfirmDialog`.
2. **Pas de carte dans une carte** : une `Section` sans `card` pour une liste de cartes,
   `Card level={2}` ou un simple fond `surface-2` pour un bloc interne.
3. **Icônes = `Icon`**, jamais d'émoji ni de glyphe Unicode (✓ ✗ ⏸ ▶ ↻…). Le texte brut des
   journaux peut en contenir, l'interface non : `LogViewer` remplace le glyphe de tête de chaque
   ligne (⚠ ✗ ✓ ■ ▶ ● →) par l'`Icon` correspondante.
4. **Statut jamais par la seule couleur** : icône + texte (ou texte `sr-only`), et
   `aria-live` pour ce qui change en direct (étape courante, compteurs).
5. **Cibles de 44 px** au doigt (`min-h-11`, `pointer-coarse:`), focus visible partout
   (anneau global dans `index.css`).
6. **Rien ne doit masquer le titre, le statut ni l'action primaire** : pas de défilement
   automatique de la page, pas de zone de défilement interne sur mobile. Un contenu apparu hors
   de l'écran (SPEC rédigée au-dessus de la conversation) s'annonce là où se trouve l'utilisateur,
   avec un bouton `ghost` `sm` « Voir … » (icône `arrow-up`) qui y mène à la demande. L'action
   primaire n'apparaît qu'une fois, au même endroit sur toutes les tailles d'écran.
   Un indice d'infobulle (soulignement pointillé) n'existe qu'à la souris (`pointer-fine:`) : au
   doigt il ressemblerait à un petit lien.
7. **Une couleur, un rôle** : l'accent porte les boutons, les liens et l'état courant ; l'ambre
   (`warning`) porte les avertissements ; la couleur d'un projet est celle de son badge de statut,
   et rien d'autre sur sa carte ne la concurrence, hormis le « à toi de jouer » : une carte du
   tableau de bord qui attend l'utilisateur porte le liseré ambre (`attentionCardClass`) et sa
   consigne en `warning-fg` semi-gras + flèche, pour ressortir d'un coup d'œil, surtout sur
   téléphone (retirer le liseré a été jugé comme une régression). Les identifiants (dossier)
   restent en `font-mono` `fg-muted`. Un bandeau d'information permanent (mode démonstration)
   reste neutre (`surface-1` + icône `info-fg`), en une ligne courte sur mobile.
8. **Confirmation au plus près de ce qu'elle confirme** : un message d'état qui concerne un bloc
   (« La spécification est prête ») vit dans ce bloc, pas dans un bandeau au-dessus des onglets
   qui le repousserait hors de l'écran.
9. Libellés en français simple dans `web/src/i18n/fr.ts` ; pas de jargon (build, commit,
   poller…) sans explication.
10. **Afficher / masquer = un seul contrôle** : `Button variant="ghost" size="sm"` avec chevron
    (`chevron-right` replié, `chevron-down` déplié) et `aria-expanded` — détails techniques d'une
    erreur, du journal, messages précédents du chat. Jamais une case à cocher ni un lien souligné.

## Étendre

- **Nouveau jeton** : l'ajouter dans `tokens.css` (`--color-…`, `--text-…`), calculer son
  contraste contre `page`, `surface-1` et `surface-2` et compléter le tableau ci-dessus.
- **Nouvelle icône** : copier le tracé Lucide (ISC) dans `Icon.tsx`, l'ajouter à `ICON_NAMES`.
- **Nouveau composant** : dans `web/src/ui/`, sans import hors de `ui/`, exporté par
  `index.ts`, avec un test dans `web/test/ui.test.tsx` s'il a un comportement (clavier,
  focus, aria).
- Vérifier avec `ux/app.sh check` : la garde échoue si une couleur ou une taille brute
  réapparaît.
