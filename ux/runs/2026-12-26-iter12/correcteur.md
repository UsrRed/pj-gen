I've fixed all 3 regressions and 8 of the problems in the list. Nothing was run: no typecheck, no tests, no server, no commit. The loop handles those.

**Regressions (fixed first)**
1. **Failed step shown as "en cours"**: during a failure the project header now says "Étape échouée : …" in red. The label no longer wraps onto its own line. After the build finishes, the line no longer appears.
2. **"Petite modification rapide" not visible**: once the build is done, the card is back at the top of the Construction tab, on the first screen. While the build runs or after a failure it stays hidden.
3. **Journal with the word repeated and an empty frame**: the step label no longer shows the internal key ("Audit de conformité audit" becomes "Audit de conformité"). When there is no log line yet, the frame shrinks to fit its content. It shows the start message plus the last 3 finished steps ("Architecture terminée en 1 s").

**Problems fixed**
1. **#1 Mobile, no action after the spec is generated**: "Valider et lancer la construction" now sits right under the "La spécification est prête" message, on phones only. Downside: if you scroll far enough down on a phone, this button and the one in the reply bar can both be on screen at once.
2. **#2 Mobile, reply area too tall**: the 4-line help text is hidden on phones, the text field is lower, and "Envoyer" shares one row with the other button.
3. **#3 Contradictory messages**: the journal now shows the same cause as the error banner, not "arrêt inattendu de l'IA". The "Relance prise en compte" notice disappears as soon as the build moves past the relaunched step.
4. **#4 Desktop, too many actions in S2**: once a reply is typed, "Envoyer et générer la spécification" becomes the primary button and "Envoyer" becomes secondary.
5. **#5 Jargon**: the Modèle help now reads "Modèle d'IA utilisé pour ce projet (sinon : celui des réglages)", and "MVP" is replaced by "produit minimal".
6. **#6 Too many colours on the dashboard**: the orange edge on the cards is gone, and the "à toi de jouer" labels are in the normal text colour instead of yellow. Each card's colour now comes only from its status badge.
7. **#8 Weak typography hierarchy**: card titles are one level below section titles (normal size, semi-bold). The spec preview no longer repeats its own title.
8. **#9 Rough details**: drop-down lists use the design system's chevron instead of the system arrow. The "Afficher les détails techniques" box uses the same checkbox component as the settings. The ● ✓ ✗ characters in the journal are replaced by icons. The menu has the same label, "Autres actions", and the same secondary style on every screen size.

**Not fixed**
- In #3, the old failed journal line is not marked "tentative 1".
- In #5, the "ok" in the end report: it is text inside the generated document, not an interface label.
- #10 (touch targets): the two links already have a 44 px touch area. Only their look is small.
- #11 (contrast): the secondary grey already measures 7.7:1 by the ratios in DESIGN-SYSTEM.md.

**Files changed**
- `web/src/pages/ProjectPage.tsx`
- `web/src/components/PipelinePanel.tsx`
- `web/src/components/LogViewer.tsx`
- `web/src/components/ChatPanel.tsx`
- `web/src/components/ProjectCard.tsx`
- `web/src/ui/Field.tsx`
- `web/src/i18n/fr.ts`
- `docs/DESIGN-SYSTEM.md` (menu, Select, CheckboxField, attention cards, rule 3 on journal icons, rule 7 on colours, card title level)
