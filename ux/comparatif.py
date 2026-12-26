#!/usr/bin/env python3
"""Intègre la sortie du juge comparatif dans le run : comparatif.json + section
« Régressions » en tête de rapport.md (le correcteur les traite en priorité).

Usage : comparatif.py <sortie-comparatif.md> <dossier-run> <run-precedent>
Affiche le nombre de régressions.
"""
import json, re, sys, pathlib

src, run, avant = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
blocs = re.findall(r"```json\s*(\{.*?\})\s*```", src.read_text(), re.S)
data = json.loads(blocs[-1]) if blocs else {"verdicts": [], "regressions": [], "erreur": "pas de JSON"}
(run / "comparatif.json").write_text(json.dumps({"avant": avant, **data}, ensure_ascii=False, indent=2))
regs = data.get("regressions", [])
l = [f"## Comparatif avec {avant} (hors score)", ""]
if regs:
    l += [f"**{len(regs)} régression(s) — à traiter EN PRIORITÉ par le correcteur :**", ""]
    for i, r in enumerate(regs, 1):
        l += [f"{i}. **[RÉGRESSION {r.get('gravite', '?')}] {r.get('scenario')} — {r.get('titre')}** ; "
              f"avant {', '.join(r.get('preuves_avant', []))} → après {', '.join(r.get('preuves_apres', []))}",
              f"   - Constat : {r.get('constat', '')}", f"   - Suggestion : {r.get('suggestion', '')}"]
else:
    l += ["Aucune régression signalée.", ""]
l += ["", "| Scénario | Meilleur | Pourquoi |", "|---|---|---|"]
l += [f"| {v.get('scenario')} | {v.get('meilleur')} | {v.get('pourquoi', '').replace('|', '/')} |" for v in data.get("verdicts", [])]
rap = run / "rapport.md"
txt = rap.read_text()
head, sep, rest = txt.partition("\n## Critères")
rap.write_text(head.rstrip() + "\n\n" + "\n".join(l) + "\n" + sep + rest)
print(len(regs))
