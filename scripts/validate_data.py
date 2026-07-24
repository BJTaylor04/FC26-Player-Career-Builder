#!/usr/bin/env python3
"""
Validates data/fc26-data.json against the original reference spreadsheet.

Run:  python3 scripts/validate_data.py

Checks:
  1. The AP cost tier model reproduces every cell of the original "AP needed to reach 99"
     sheet (11 archetypes x 29 attributes = 319 cells).
  2. Starting values and cost tiers in the JSON match the original sheet.
  3. Every archetype has exactly 4 key attributes, and they are exactly its tier-1 attributes.
  4. Every specialist requirement points at a real attribute id.
  5. Every playstyle availability rule is well-formed.
  6. attribute_costs_tidy.csv agrees with the JSON.

Exits non-zero on any failure.
"""

import csv
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")

failures = []
warnings = []

# Cells where the two source spreadsheets disagree. These are recorded in
# data/fc26-data.json under "dataConflicts" and in OPEN_QUESTIONS.md #0.
# They are reported as warnings, not failures, until the owner confirms which
# sheet is correct. Keyed by (archetype name, reference-sheet attribute label, field).
KNOWN_CONFLICTS = {
    ("Recycler", "Attacking Positioning", "tier"),
    ("Marauder", "Curve", "start"),
}


def check(condition, message):
    if not condition:
        failures.append(message)


def check_cell(condition, arch, label, field, message):
    """Like check(), but downgrades a known source-sheet conflict to a warning."""
    if condition:
        return
    if (arch, label, field) in KNOWN_CONFLICTS:
        warnings.append(message)
    else:
        failures.append(message)


def ap_cost(tier_bands, start, target):
    """AP to raise an attribute from `start` to `target` given its tier bands."""
    total = 0
    for level in range(start + 1, target + 1):
        for up_to, cost in tier_bands:
            if level <= up_to:
                total += cost
                break
    return total


def main():
    with open(os.path.join(DATA, "fc26-data.json")) as f:
        d = json.load(f)

    attr_ids = {a["id"] for a in d["attributes"]}
    name_to_id = {a["name"]: a["id"] for a in d["attributes"]}
    bands = {t: d["costTiers"][t]["bands"] for t in ("1", "2", "3")}

    check(len(d["attributes"]) == 29, f"expected 29 attributes, got {len(d['attributes'])}")
    check(len(d["archetypes"]) == 11, f"expected 11 archetypes, got {len(d['archetypes'])}")
    check(len(d["specialists"]) == 33, f"expected 33 specialists, got {len(d['specialists'])}")

    # ---- 1 & 2: cross-check against the original reference sheet ----
    ref_path = os.path.join(DATA, "attribute_costs_original_reference.csv")
    rows = list(csv.reader(open(ref_path)))
    ref_archetypes = rows[3][1:12]
    # The original sheet uses its own attribute labels; map them to canonical ids.
    ref_label_to_id = {
        "Agility": "agility", "Balance": "balance", "Reactions": "reactions",
        "Ball Control": "ball_control", "Dribbling": "dribbling", "Composure": "composure",
        "Attacking Positioning": "attacking_positioning", "Finishing": "finishing",
        "Shot Power": "shot_power", "Long Shots": "long_shots", "Volleys": "volleys",
        "Penalties": "penalties", "Vision": "vision", "Crossing": "crossing",
        "Free Kick Accuracy": "free_kick_accuracy", "Short Passing": "short_passing",
        "Long Passing": "long_passing", "Curve": "curve", "Interceptions": "interceptions",
        "Heading": "heading", "Defensive Awareness": "defensive_awareness",
        "Standing Tackling": "standing_tackling", "Slide Tackling": "slide_tackling",
        "Acceleration": "acceleration", "Sprint Speed": "sprint_speed", "Jumping": "jumping",
        "Strength": "strength", "Stamina": "stamina", "Aggression": "aggression",
    }

    by_name = {a["name"]: a for a in d["archetypes"]}
    cells = 0
    for row in rows[4:]:
        if not row or row[0] == "SUM":
            continue
        attr_id = ref_label_to_id.get(row[0])
        check(attr_id is not None, f"unknown attribute label in reference sheet: {row[0]!r}")
        if attr_id is None:
            continue
        for i, arch_name in enumerate(ref_archetypes):
            ref_ap = int(row[1 + i])
            ref_start = int(row[12 + i])
            ref_tier = int(row[23 + i])
            a = by_name.get(arch_name)
            check(a is not None, f"archetype {arch_name!r} missing from JSON")
            if a is None:
                continue
            got = a["attributes"][attr_id]
            check_cell(got["start"] == ref_start, arch_name, row[0], "start",
                       f"{arch_name}/{row[0]}: JSON start {got['start']} != cost sheet {ref_start}")
            check_cell(got["tier"] == ref_tier, arch_name, row[0], "tier",
                       f"{arch_name}/{row[0]}: JSON tier {got['tier']} != cost sheet {ref_tier}")
            # This is the important one: the tier model must reproduce the sheet's own
            # AP-to-99 column from the sheet's own start value and tier.
            derived = ap_cost(bands[str(ref_tier)], ref_start, 99)
            check(derived == ref_ap,
                  f"{arch_name}/{row[0]}: derived AP-to-99 {derived} != sheet {ref_ap}")
            cells += 1
    check(cells == 319, f"expected 319 reference cells, checked {cells}")

    # ---- 3: key attributes == tier-1 attributes ----
    for a in d["archetypes"]:
        tier1 = sorted(k for k, v in a["attributes"].items() if v["tier"] == 1)
        check(sorted(a["keyAttributes"]) == tier1,
              f"{a['name']}: keyAttributes {sorted(a['keyAttributes'])} != tier-1 {tier1}")
        check(len(a["keyAttributes"]) == 4,
              f"{a['name']}: expected 4 key attributes, got {len(a['keyAttributes'])}")
        check(len(a["attributes"]) == 29, f"{a['name']}: expected 29 attributes")
        check(a["skillMoves"]["start"] <= a["skillMoves"]["cap"], f"{a['name']}: skill start > cap")
        check(a["weakFoot"]["start"] <= a["weakFoot"]["cap"], f"{a['name']}: WF start > cap")
        check(a["height"]["min"] <= a["height"]["max"], f"{a['name']}: height min > max")

    # ---- 4: specialist requirements ----
    arch_ids = {a["id"] for a in d["archetypes"]}
    for s in d["specialists"]:
        check(s["archetype"] in arch_ids, f"specialist {s['name']}: unknown archetype")
        check(len(s["requirements"]) == 3,
              f"specialist {s['name']}: expected 3 requirements, got {len(s['requirements'])}")
        for r in s["requirements"]:
            check(r["attribute"] in attr_ids,
                  f"specialist {s['name']}: unknown attribute {r['attribute']!r} (raw {r['raw']!r})")
            check(1 <= r["value"] <= 99,
                  f"specialist {s['name']}: requirement value out of range: {r['value']}")
    for a in d["archetypes"]:
        n = sum(1 for s in d["specialists"] if s["archetype"] == a["id"])
        check(n == 3, f"{a['name']}: expected 3 specialists, got {n}")

    # ---- 5: playstyle rules ----
    valid_pct = {"50%", "25%"}
    for p in d["playstyles"]:
        for section, rule in p["availability"].items():
            check(section in ("Defender", "Midfielder", "Forward"),
                  f"playstyle {p['name']}: bad section {section!r}")
            if rule in ("All", "None"):
                continue
            parts = rule.rsplit(" ", 1)
            check(len(parts) == 2 and parts[0] in d["personalities"] and parts[1] in valid_pct,
                  f"playstyle {p['name']} / {section}: malformed rule {rule!r}")
        check("Yes" not in p["description"],
              f"playstyle {p['name']}: description still contains 'Yes' (find/replace corruption)")

    # ---- 6: tidy CSV agrees with JSON ----
    tidy = list(csv.DictReader(open(os.path.join(DATA, "attribute_costs_tidy.csv"))))
    check(len(tidy) == 319, f"attribute_costs_tidy.csv: expected 319 rows, got {len(tidy)}")
    for row in tidy:
        a = by_name.get(row["Archetype"])
        aid = name_to_id.get(row["Attribute"])
        if a is None or aid is None:
            failures.append(f"tidy CSV: unknown {row['Archetype']} / {row['Attribute']}")
            continue
        got = a["attributes"][aid]
        check(got["start"] == int(row["Start"]),
              f"tidy CSV {row['Archetype']}/{row['Attribute']}: start mismatch")
        check(got["tier"] == int(row["Tier"]),
              f"tidy CSV {row['Archetype']}/{row['Attribute']}: tier mismatch")
        check(ap_cost(bands[str(got["tier"])], got["start"], 99) == int(row["AP to 99"]),
              f"tidy CSV {row['Archetype']}/{row['Attribute']}: AP-to-99 mismatch")

    # ---- report ----
    if warnings:
        print(f"{len(warnings)} known source conflict(s) — see OPEN_QUESTIONS.md #0:\n")
        for w in warnings:
            print("  !", w)
        print()

    if failures:
        print(f"FAILED — {len(failures)} problem(s):\n")
        for f in failures:
            print("  -", f)
        sys.exit(1)

    print("PASS")
    print(f"  {cells} reference cells verified against the original cost sheet")
    print(f"  {len(d['archetypes'])} archetypes, {len(d['playstyles'])} playstyles, "
          f"{len(d['specialists'])} specialists")
    print("  cost tier model reproduces the source spreadsheet exactly")
    if warnings:
        print(f"  ({len(warnings)} known, documented source conflict(s) — not a failure)")


if __name__ == "__main__":
    main()
