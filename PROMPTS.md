# Prompts for Claude Code

Copy-paste these one at a time. Don't paste them all at once — each phase should be working
before you move on.

---

## Phase 0 — Kickoff (paste this first)

> Read `CLAUDE.md`, `SPEC.md`, `OPEN_QUESTIONS.md`, and `DATA_NOTES.md` before doing anything.
>
> Then scaffold the project: Vite + React + JavaScript + Tailwind. Don't build any UI yet.
>
> What I want out of this first pass:
> 1. A working scaffold where `npm run dev` and `npm run build` both succeed.
> 2. `data/fc26-data.json` importable from `src/`.
> 3. `src/lib/apCost.js` implementing the cost model from SPEC section 2, as pure functions:
>    `apCostForAttribute(tier, start, target)`, `apCostForSkillMoves(start, target)`,
>    `apCostForWeakFoot(start, target)`, and `totalAP(build, archetype)`.
> 4. `src/lib/playstyleRules.js` with `isPlaystyleAvailable(rule, personality50, personality25)`
>    and `availablePlaystyles(section, p50, p25, data)`.
> 5. Vitest unit tests for both modules. For apCost, include a test that loops all 11
>    archetypes × 29 attributes and asserts `apCostForAttribute(tier, start, 99)` matches the
>    `AP to 99` column in `data/attribute_costs_tidy.csv`. That test must pass — it's the
>    proof the math is right.
> 6. `src/lib/physicalModifiers.js` as the stub described in CLAUDE.md rule 4.
>
> Then stop and show me the test output. Don't start on UI.

---

## Phase 1 — Attributes and AP

> Now build the core UI: the archetype dropdown, the attribute list, and the AP total.
>
> Follow SPEC sections 4.1, 4.3, and the AP total part of section 5. Specifically:
> - Archetype dropdown defaults to Progressor, grouped Defenders / Midfielders / Forwards with
>   separators, in the `order` given in the data.
> - Changing archetype pops the confirmation dialog and resets everything on confirm.
> - All 29 attributes in the 6 groups in the exact order in SPEC 4.3.
> - `−` / editable number / `+` per row, floored at the archetype start value, capped at 99.
> - Row tinted light green / light yellow / light red by cost tier, with a legend.
> - Per-row AP cost shown only when the value is above the start value.
> - Running AP total displayed somewhere persistent, with the "no hard limit, ~1200 practical
>   max" note.
> - Build state in a `useBuild` hook, persisted to localStorage.
>
> Keep the styling clean and readable but don't spend long on visual polish yet.

---

## Phase 2 — Personalities, playstyles, specialists

> Add the personality dropdowns, the playstyle panel, and the specialist perk picker.
> Follow SPEC 4.2, 4.5, and 4.6.
>
> The parts I care most about getting exactly right:
> - Personality dropdowns default to None and mutually exclude each other.
> - **Playstyles are completely hidden until both personalities are selected** — show an
>   empty-state message, not greyed-out rows.
> - Max 7 playstyles; at 7, remaining toggles are disabled but still visible.
> - Changing a personality silently drops any now-unavailable selected playstyle.
> - Specialist requirement checking with per-requirement ✓/✗ and a "Set attributes to meet
>   this" button that raises only the unmet attributes, never lowers anything, and tells me
>   how much AP it just spent.
> - Selecting a specialist with unmet requirements is allowed but clearly flagged.

---

## Phase 3 — Physical, summary, export

> Add:
> 1. Height (inches, archetype min–max, shown as both inches and feet′inches″) and weight
>    (132–220 lb) inputs. They cost no AP. Route their display effect through
>    `physicalModifiers.js` even though it currently returns nothing — see CLAUDE.md rule 4.
> 2. Skill move and weak foot star steppers with their AP costs (SPEC 2), included in the total.
> 3. The full summary box (SPEC 5): level 10 and level 25 signature perks explicitly labelled
>    as such, the specialist perk, all selected playstyles with descriptions, and the AP
>    breakdown.
> 4. PNG export per SPEC 6 — one button, captures the whole build, hides interactive controls,
>    filename `fc26-<archetype>-<date>.png`.
>
> Test the PNG export actually produces a legible image before telling me it's done.

---

## Phase 4 — Polish and ship

> Final pass:
> - Tidy the visual design. Desktop-first, but it should stack sanely on a narrow window.
> - Accessibility check: keyboard-operable steppers, real labels, sensible focus order,
>   colour is not the only signal for cost tier (add a small tier label or icon too, since the
>   green/yellow/red tinting is invisible to some colourblind users).
> - Nice-to-have if it's cheap: encode build state in the URL hash for shareable links.
> - Write a short `README.md` explaining how to run and rebuild it.
> - Run `npm run build` and confirm `dist/` is clean and self-contained.
> - Write `DECISIONS.md` listing any judgement calls you made that I should review.

---

## Useful follow-ups

**When the height/weight model is figured out:**
> I've worked out the FC 26 height/weight trade-off plane. Here's the model: [describe it].
> Implement it in `src/lib/physicalModifiers.js` only. Don't change any other file's logic —
> the rest of the app already routes through that stub. Add unit tests for it.

**If the data turns out to be wrong:**
> I think `data/fc26-data.json` has an error: [describe]. Don't edit the JSON directly.
> Update the relevant CSV in `data/`, then update the JSON to match, then run
> `python3 scripts/validate_data.py` and show me the output.

**To sanity-check the build:**
> Walk me through what a maxed Progressor build costs: raise every attribute to 99, skill
> moves and weak foot to cap, and tell me the total AP. Compare it to the ~1200 practical
> ceiling and tell me how far over it is.
