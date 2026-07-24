# Data notes — what changed and why

Everything in `data/` was derived from four spreadsheets. This file records every change made
to them, so nothing is a mystery later.

## Files

| File | What it is |
|------|-----------|
| `fc26-data.json` | **The runtime source of truth.** Normalised, everything the app needs. |
| `archetypes.csv` | Human-readable archetypes, one row each. |
| `playstyles.csv` | Human-readable playstyles with both the rule notation and the expanded Yes/No grid. |
| `specialists.csv` | Human-readable specialists with requirements parsed into columns. |
| `attribute_costs_tidy.csv` | One row per archetype × attribute: start, tier, AP to reach 99. |
| `attribute_costs_original_reference.csv` | The original cost sheet, unmodified, kept for validation. |

---

## Changes made

### 1. Fixed a botched find-and-replace in playstyle descriptions

When the Yes/No availability columns were filled in, a find-and-replace turned every lowercase
`x` in the description text into `Yes`. Four descriptions were affected:

| Playstyle | Before | After |
|-----------|--------|-------|
| Jockey | "maYes speed" | "max speed" |
| Low Driven Shot | "eYesecute", "eYesecution" | "execute", "execution" |
| Tiki Taka | "EYesecutes", "conteYestually" | "Executes", "contextually" |
| Quick Step | "EYesplosive Sprint" | "Explosive Sprint" |

Verified that no legitimate standalone "Yes" or "No" appeared in any description, so the reverse
replacement was unambiguous. The other three spreadsheets were scanned for the same corruption
and were clean.

### 2. Resolved the Gamechanger conflict

The archetypes sheet and the playstyle grid disagreed on exactly one of 540 availability cells:
Gamechanger for forwards. The archetypes sheet (`Maverick 50%`) was taken as correct and the
grid corrected to match — so Gamechanger is now available to forwards on both
Maverick 50% / Heartbeat 25% and Maverick 50% / Virtuoso 25%.

Every other cell agreed between the two sheets.

### 3. Renamed the duplicate `Slide Tackle` column

The original archetypes sheet had two columns named `Slide Tackle` — one the attribute, one the
playstyle. Any CSV parser that keys by column name silently drops one of them. All playstyle
columns are now prefixed `PS: ` (e.g. `PS: Slide Tackle`).

### 4. Split combined "Name: Description" fields

Signature perks and specialist perks were stored as a single string like
`"Restarter: Successful Stand Tackle in def. half boosts..."`. These are now split into separate
name and description fields.

### 5. Parsed and normalised specialist perk requirements

Requirements were free text with inconsistent shorthand (`Comp 90`, `Sprint 92`,
`Attacking Position 90`, `Sliding Tackle 90`...). All 99 requirements are now structured as
`{ attribute, value, raw }`, where `attribute` is a canonical id and `raw` preserves the
original text. Every one mapped cleanly.

### 6. Canonicalised attribute names

The sheets used abbreviations (`Att Pos`, `Fin`, `Def Aware`, `Head Accuracy`, `Accel`). These
are now full names with stable snake_case ids, matching the display names and grouping in the
spec.

### 7. Recorded two unresolved source conflicts (did not silently pick a winner)

The archetypes sheet and the cost sheet disagree on two of 638 values: Recycler's Attacking
Positioning cost tier (2 vs 3) and Marauder's starting Curve (60 vs 65). The app currently uses
the archetypes sheet, but **this is an open question, not a resolved one** — see
`OPEN_QUESTIONS.md` #0. Both are recorded in the `dataConflicts` block at the top of
`fc26-data.json`, and `scripts/validate_data.py` prints them as warnings on every run.

### 8. Added weight

Weight wasn't in the source data. Added as 132–220 lb for every archetype, per instruction.
Stored per-archetype in the JSON even though the range is currently global, so it can vary later
without a schema change.

---

## What was verified, not changed

- **The AP cost tier model reproduces the original cost sheet exactly.** Deriving "AP needed to
  reach 99" from (starting value, cost tier) using the tier bands matches all **319 cells** of
  the original sheet with zero mismatches — using each cell's own start value and tier. This is
  the strongest confirmation available that the tier rules are correct, and it holds regardless
  of how the two conflicts in note 7 are resolved. `scripts/validate_data.py` re-runs this check.

- **Key attributes are exactly the tier-1 attributes.** For all 11 archetypes, the four
  attributes listed in the `Key Attributes` text field are precisely the four with cost tier 1.
  These are the same fact, so the app derives key attributes from the tier rather than parsing
  the text.

- **Playstyle availability depends only on section and personality pair.** All archetypes within
  a section have identical playstyle rules.

- **Rule notation decodes as:** `All` = always; `<Personality> 50%` = that personality must be
  in the 50% slot; `<Personality> 25%` = that personality in either slot; blank = never.
  Confirmed against all 540 grid cells.
