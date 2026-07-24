# Open questions and unverified assumptions

Things baked into the data or spec that are *assumptions*, not confirmed facts. If the app
ever behaves oddly, check here first.

---

## 0. TWO SOURCE SPREADSHEETS DISAGREE — needs a decision ⚠️

This is the one thing genuinely worth resolving. The archetypes sheet and the attribute-costs
sheet disagree on exactly two of 638 values:

| Cell | Archetypes sheet | Cost sheet |
|------|------------------|------------|
| **Recycler → Attacking Positioning, cost tier** | 2 | 3 |
| **Marauder → Curve, starting value** | 60 | 65 |

Neither can be ruled out from the data alone. The cost sheet is *internally* self-consistent —
its "AP to reach 99" column matches its own start value and tier in both cases (Recycler Att
Pos: 65 + tier 3 = 89 AP, which is what it lists; Marauder Curve: 65 + tier 2 = 64 AP, which is
what it lists). But that only proves the cost sheet was computed by formula from whatever
numbers were in it — not that those numbers were right.

**Currently the app uses the archetypes sheet values (tier 2, start 60)**, on the reasoning that
the file is named "Archetypes new" and is the natural per-archetype source of truth.

**How to check in game:** load a Recycler and see whether raising Attacking Positioning from 65
costs 1 AP per point up to 79 (tier 2) or drops to 1 AP only up to 74 (tier 3). Load a Marauder
and read its starting Curve — 60 or 65.

**How to flip it if the cost sheet turns out to be right:** change the two values in
`data/archetypes.csv`, regenerate `fc26-data.json` to match, update the `usedInApp` fields in
the `dataConflicts` block, remove the entries from `KNOWN_CONFLICTS` in
`scripts/validate_data.py`, and re-run the validator. It should then pass with zero warnings.

Both cells are recorded in `dataConflicts` at the top of `data/fc26-data.json`. The validator
reports them as warnings on every run so they don't get forgotten.

---

## 1. Skill move / weak foot costs are treated as cumulative

**Stated:** skill moves cost 15 / 20 / 30 for 3★ / 4★ / 5★; weak foot 20 / 30 / 40.

**Assumed:** those are the *incremental* cost of each individual star, and reaching a level
means paying for every step along the way. So 2★ → 5★ skill moves = 15 + 20 + 30 = **65 AP**.

**The alternative reading** is that they're flat totals — that 5★ costs 30 AP regardless of
where you started. If the in-game numbers don't match the app, this is the first thing to check.

**Also unverified:** archetypes with a start value of 3 (Spark, Magician, Finisher skill moves;
Maestro, Creator, Spark, Magician, Finisher weak foot). The app assumes they simply skip the
3★ payment, so e.g. 3★ → 5★ weak foot = 30 + 40 = 70 AP. It's possible the game prices these
differently.

---

## 2. The height/weight trade-off plane is not modelled

FC 26 applies attribute trade-offs along a 2-axis height/weight plane. That model hasn't been
worked out. Height and weight are in the app as plain inputs with **no mechanical effect**.

`src/lib/physicalModifiers.js` is the designated stub. When the model is understood, only that
file should need to change.

Weight range (132–220 lb) is stated as global for all archetypes. Height range is per-archetype
from the source data. If it turns out weight range varies by archetype, the per-archetype
`weight.min` / `weight.max` fields already exist in the JSON to hold it.

---

## 3. The AP soft cap of ~1200 is a community estimate

Not enforced anywhere. Purely a displayed note. Worth revisiting if a hard limit is ever confirmed.

Note that a fully maxed build costs far more than 1200 — the cheapest archetype's "everything
to 99" total is over 2000 AP (see the `SUM` row of the original reference sheet). So the ~1200
figure represents a real, binding constraint in practice, even though the app doesn't enforce it.

---

## 4. Playstyle availability ignores the archetype

Verified from the source data: availability depends only on **section** (Defender / Midfielder /
Forward) and the **personality pair**. All four defenders share identical playstyle rules, as do
all four midfielders and all three forwards.

This is almost certainly correct, but it does mean that if EA ever differentiates playstyles
*within* a section, the data shape will need to change from per-section to per-archetype.

---

## 5. No handling for a single personality being selected

The source data only defines availability for the six ordered pairs where both slots are filled
with different personalities. The spec resolves this by hiding playstyles entirely until both
are chosen. If it turns out a build can legitimately run with only one personality, the rules
need extending.

---

## 6. Level 10 / level 25 signature perks are always shown

The summary lists both signature perks regardless of any notion of player level, labelled with
the level at which they unlock. The app has no concept of player level. That's intentional, but
worth flagging in case a level field is wanted later.

---

## 7. Specialist perk requirement names were normalised by hand

The source spreadsheet used inconsistent shorthand across rows — `Comp`, `Sprint`,
`Attacking Position`, `Sliding Tackle`, `Standing Tackle`, `Heading Accuracy`, and so on. Every
one was mapped to a canonical attribute id, and the original text is preserved in the `raw`
field of each requirement in the JSON so the mapping can be audited.

All 99 requirements (33 specialists × 3) mapped cleanly with no leftovers. But if a requirement
ever looks like it's checking the wrong attribute, compare `attribute` against `raw`.

---

## 8. Gamechanger for forwards — resolved in favour of the archetypes sheet

The two source sheets disagreed on exactly one cell. The archetypes sheet said Gamechanger is
available to forwards with `Maverick 50%`; the playstyle grid marked it available only for
Maverick 50% / Virtuoso 25%, not Maverick 50% / Heartbeat 25%.

**Resolved as `Maverick 50%`** per instruction — the grid has been corrected to match. If in-game
behaviour disagrees, this is the cell to revisit.
