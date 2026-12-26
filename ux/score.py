#!/usr/bin/env python3
"""Calcule le score UX /100 à partir de la sortie du juge (ux/grille.md).

Usage : score.py <sortie-juge.md> <dossier-run> [suffixe]
Écrit <dossier-run>/score[-suffixe].json et rapport[-suffixe].md, affiche le score.
Grille v2 (axe G « Qualité visuelle » ajouté, poids rééquilibrés, cf. grille.md).
Le calcul est déterministe : poids fixes ci-dessous × moyenne des notes 0/0.5/1.
"""
import json, re, sys, pathlib

GRILLE = "v2"
AXES = {  # axe: (libellé, poids, critères)
    "A": ("Clarté", 18, ["A1", "A2", "A3", "A4", "A5"]),
    "B": ("Nombre d'actions", 12, ["B1", "B2", "B3", "B4"]),
    "C": ("Feedback d'état", 17, ["C1", "C2", "C3", "C4", "C5"]),
    "D": ("Gestion d'erreurs", 13, ["D1", "D2", "D3", "D4"]),
    "E": ("Cohérence", 12, ["E1", "E2", "E3", "E4"]),
    "F": ("Mobile et accessibilité", 13, ["F1", "F2", "F3", "F4", "F5"]),
    "G": ("Qualité visuelle", 15, ["G1", "G2", "G3", "G4", "G5"]),
}
assert sum(a[1] for a in AXES.values()) == 100
ORDRE_IMPACT = {"bloquant": 0, "majeur": 1, "mineur": 2}


def extraire(texte: str) -> dict:
    blocs = re.findall(r"```json\s*(\{.*?\})\s*```", texte, re.S)
    if not blocs:
        raise SystemExit("aucun bloc ```json dans la sortie du juge")
    return json.loads(blocs[-1])


def main() -> None:
    src, run = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    suf = f"-{sys.argv[3]}" if len(sys.argv) > 3 else ""
    data = extraire(src.read_text())
    crit = data.get("criteres", {})
    manquants, axes, total = [], {}, 0.0
    for k, (nom, poids, ids) in AXES.items():
        notes = []
        for c in ids:
            n = crit.get(c, {}).get("note")
            if n not in (0, 0.5, 1):
                manquants.append(c)
                n = 0.5  # non noté = non observé
            notes.append(float(n))
        s = poids * sum(notes) / len(notes)
        axes[k] = {"nom": nom, "poids": poids, "score": round(s, 2)}
        total += s
    total = round(total, 1)
    probs = sorted(data.get("problemes", []), key=lambda p: ORDRE_IMPACT.get(p.get("impact"), 3))
    (run / f"score{suf}.json").write_text(json.dumps(
        {"grille": GRILLE, "score": total, "axes": axes, "criteres_manquants": manquants, "criteres": crit, "problemes": probs},
        ensure_ascii=False, indent=2))
    l = [f"# Rapport du juge — {run.name}{suf}", "", f"**Score : {total} / 100** (grille {GRILLE}, seuil 90)", "",
         "| Axe | Poids | Score |", "|---|---|---|"]
    l += [f"| {a['nom']} | {a['poids']} | {a['score']} |" for a in axes.values()]
    if manquants:
        l += ["", f"Critères non notés (comptés 0.5) : {', '.join(manquants)}"]
    l += ["", "## Critères", "", "| Critère | Note | Preuves | Commentaire |", "|---|---|---|---|"]
    for ids in (v[2] for v in AXES.values()):
        for c in ids:
            d = crit.get(c, {})
            l.append(f"| {c} | {d.get('note', '—')} | {', '.join(d.get('preuves', []))} | {d.get('commentaire', '').replace('|', '/')} |")
    l += ["", "## Problèmes (par impact)", ""]
    for i, p in enumerate(probs, 1):
        l += [f"{i}. **[{p.get('impact')}] {p.get('titre')}** — critères {', '.join(p.get('criteres', []))} ; "
              f"preuves {', '.join(p.get('preuves', []))}",
              f"   - Constat : {p.get('constat', '')}", f"   - Suggestion : {p.get('suggestion', '')}"]
    (run / f"rapport{suf}.md").write_text("\n".join(l) + "\n")
    print(total)


if __name__ == "__main__":
    main()
