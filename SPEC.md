# FC 26 Clubs Build Planner — Functional Spec

A single-page web app for planning an EA FC 26 Clubs player build: pick an archetype and
personalities, spend Attribute Points (AP) on attributes, pick playstyles and a specialist
perk, and export the result as a PNG.

Everything the app needs is in `data/fc26-data.json`. The CSVs in `data/` are the same
information in human-readable form — the JSON is the source of truth at runtime.

---

## 1. Core concepts

**Archetype** — 11 total, in 3 sections (Defender, Midfielder, Forward). An archetype fixes:
the starting value and cost tier of all 29 attributes, height min/max, skill-move and
weak-foot start/cap, two signature perks (unlocked at level 10 and level 25), and which
3 specialist perks are available.

**Personality** — Heartbeat, Virtuoso, or Maverick. A build has a 50% personality and a
25% personality. They gate which playstyles are available.

**AP (Attribute Points)** — the build currency. Spent on attributes, skill moves, and weak
foot. Playstyles and the specialist perk cost nothing.

**Cost tier** — every attribute is tier 1, 2, or 3 *for that archetype*. Tier 1 attributes
are the archetype's four "key attributes". Higher tier = more expensive to raise.

---

## 2. AP cost model

Cost is per-level and depends only on the tier and the level being bought.

| Tier | ≤74 | 75–79 | 80–89 | 90–99 |
|------|-----|-------|-------|-------|
| 1 (key)   | 1 | 1 | 1 | 2 |
| 2         | 1 | 1 | 2 | 3 |
| 3         | 1 | 2 | 3 | 4 |

Cost to raise an attribute from `start` to `target`:

```
cost = sum over level in (start+1 .. target) of bandCost(tier, level)
```

This is encoded in `costTiers` in the JSON as `bands: [[upToLevel, costPerLevel], ...]`,
evaluated first-match. **This formula reproduces all 319 cells of the original
"AP needed to reach 99" reference sheet exactly** — `scripts/validate_data.py` proves it.
If a change breaks that check, the change is wrong.

Attribute floor = the archetype's starting value. Ceiling = 99.

### Skill moves and weak foot

Cost is the *incremental* cost of each star, cumulative from the archetype's start value.

| Target | Skill moves | Weak foot |
|--------|-------------|-----------|
| 3★ | 15 | 20 |
| 4★ | 20 | 30 |
| 5★ | 30 | 40 |

So 2★ → 5★ skill moves costs 15 + 20 + 30 = 65 AP. Floor = archetype `skillMoves.start` /
`weakFoot.start`, ceiling = the corresponding `cap`. (See `OPEN_QUESTIONS.md` — this
cumulative reading is an assumption.)

### AP total

Show a running total of AP spent across attributes + skill moves + weak foot.
**Do not cap it.** Display a note near the total: *"No hard limit enforced. The practical
maximum appears to be around 1200 AP."*

---

## 3. Screen layout

Desktop-first, single page, no routing. Roughly:

```
┌─ Header: Archetype ▾   Personality 1 (50%) ▾   Personality 2 (25%) ▾   [Export PNG] ┐
├─ Body ─────────────────────────────┬──────────────────────────────────────────────┤
│  Attributes (6 groups)             │  Physical: height / weight sliders           │
│                                    │  Skill moves ★ / Weak foot ★                 │
│                                    │  Playstyles (toggle up to 7)                 │
│                                    │  Specialist perk (choose 1 of 3)             │
├────────────────────────────────────┴──────────────────────────────────────────────┤
│  Summary: all perks + running AP total                                            │
└───────────────────────────────────────────────────────────────────────────────────┘
```

Make it responsive enough to stack into one column on narrow screens, but optimise for
desktop.

---

## 4. Controls

### 4.1 Archetype dropdown

- Default: **Progressor**.
- Ordered by the `order` field (which is position order), grouped with visual separators:
  - **Defenders:** Progressor, Boss, Engine, Marauder
  - **Midfielders:** Recycler, Maestro, Creator, Spark
  - **Forwards:** Magician, Finisher, Target
- Changing it shows a **confirm dialog**: *"Changing archetype will reset all attributes to
  their starting values and clear all spent AP. Continue?"* Cancel leaves the build untouched.
- On confirm, reset everything: attributes, skill moves, weak foot, height, weight,
  playstyles, and the specialist perk.

### 4.2 Personality dropdowns

- Two dropdowns: Personality 1 (50%) and Personality 2 (25%). Both default to **None**.
- Options: None, Heartbeat, Virtuoso, Maverick.
- **Mutual exclusion:** whichever personality is selected in one dropdown is disabled in the
  other. If the user picks a value already held by the other dropdown, clear the other one.
- Show the archetype's `favorablePersonalities` as a non-blocking hint (a small badge or
  helper line, e.g. *"Favorable: Heartbeat"*). It does **not** restrict the choice.
- Changing a personality is *not* destructive to AP — no warning dialog. It only affects
  playstyle availability (see 4.5).

### 4.3 Attribute list

29 attributes in 6 labelled groups, in this exact order:

1. **Movement and Dribbling** — Agility, Balance, Reactions, Ball Control, Dribbling, Composure
2. **Shooting** — Attacking Positioning, Finishing, Shot Power, Long Shots, Volleys, Penalties
3. **Passing** — Vision, Crossing, Free Kick Accuracy, Short Passing, Long Passing, Curve
4. **Defending** — Interceptions, Heading, Defensive Awareness, Standing Tackling, Slide Tackling
5. **Pace** — Acceleration, Sprint Speed
6. **Physical** — Jumping, Strength, Stamina, Aggression

Each row: attribute name, `−` button, editable number input, `+` button, and — only when the
value is above the starting value — the total AP cost of getting from start to current value.

- The number input is directly editable. Clamp to `[start, 99]`; reject/round non-integers;
  revert to the last valid value on blur if the field is empty or garbage.
- `−` is disabled at the floor; `+` is disabled at 99.
- Row background colour by tier: **tier 1 = light green, tier 2 = light yellow, tier 3 = light red.**
  Include a small legend explaining that green = key attribute (cheapest).
- Nice-to-have: shift-click or hold on `+`/`−` to step by 5 or 10.

### 4.4 Height, weight, skill moves, weak foot

- **Height** — integer inches, range from the archetype's `height.min` to `height.max`.
  Default to the minimum. Display as both inches and feet′inches″ (e.g. `70 in (5'10")`).
- **Weight** — integer pounds, 132–220 for every archetype. Default to a sensible midpoint
  (e.g. 165).
- Height and weight **cost no AP and have no mechanical effect in the app yet.** In FC 26
  there is a 2-axis height/weight plane that applies attribute trade-offs; that model has
  not been worked out yet. Build these as plain inputs whose values live in build state, and
  **isolate the future trade-off logic behind a single stub module** —
  `src/lib/physicalModifiers.js` exporting `getPhysicalModifiers({ archetype, heightIn, weightLb })`
  which currently returns an empty object / all zeros. Call it from the attribute display
  path so that when the real curve is known, only that one file changes.
- **Skill moves / weak foot** — star steppers from `start` to `cap`. Show the AP cost of the
  current level next to each. Include in the AP total.

### 4.5 Playstyles

- Availability is a function of **section (Defender/Midfielder/Forward) + personality pair
  only** — not the specific archetype. The `availability` object on each playstyle gives the
  rule per section:
  - `"All"` → always available
  - `"<Personality> 50%"` → available only when that personality is in the **50% slot**
  - `"<Personality> 25%"` → available when that personality is in **either slot**
  - `"None"` → never available for that section
- **Until both personalities are selected, show no playstyles at all.** Render an empty-state
  message in the panel: *"Select both personalities to see available playstyles."* Do not
  grey out unavailable ones — hide them entirely.
- Once both are selected, list every available playstyle, grouped by its `type`
  (Ball Control, Defending, Finishing, Passing, Physical). All start **untoggled**.
- The user may toggle on up to **7**. At 7, disable the remaining toggles (don't hide them)
  and show `7 / 7 selected`.
- Playstyles cost no AP.
- Show each playstyle's description — on hover/tooltip, or inline; your call, but the text
  must be reachable.
- **If a personality changes and a selected playstyle is no longer available, silently drop
  it** from the selection. No warning.

### 4.6 Specialist perk

- Each archetype has exactly 3 specialists (see `specialists` in the JSON). Show all 3 as
  selectable cards; the user picks **at most one**. Costs no AP.
- Each card shows: specialization name, player example, perk name, perk description, and the
  3 attribute requirements.
- **Requirement checking:** compare each requirement against the current attribute values.
  Mark each individually as met (✓) or unmet (✗, showing `current / required`).
- Requirements are **advisory, not blocking** — the user can select a specialist whose
  requirements aren't met. Flag it clearly on the card and in the summary.
- When a selected specialist has unmet requirements, show a **"Set attributes to meet this"**
  button. Clicking it raises exactly the unmet attributes to their required values (never
  lowers anything), recalculates AP, and shows how much AP that added.

---

## 5. Summary box (bottom of page)

Always visible. Contains, in order:

1. **Archetype signature perks**, explicitly labelled:
   - `Level 10 — <sigPerkLvl10.name>: <description>`
   - `Level 25 — <sigPerkLvl25.name>: <description>`
2. **Specialist perk** (if one is selected): name, description, and requirement status.
3. **Selected playstyles**: name, type, and description for each of the toggled playstyles.
4. **Running AP total**, broken down:
   - Attributes: X AP
   - Skill moves: Y AP
   - Weak foot: Z AP
   - **Total: N AP**
   - Note: *"No hard limit enforced. The practical maximum appears to be around 1200 AP."*

---

## 6. PNG export

- A single **Export PNG** button captures the whole build — header selections, attributes,
  physical, playstyles, specialist, and summary — as one image and downloads it.
- Use `html2canvas` (or `html-to-image`, which handles modern CSS better) against a wrapper
  element that has an explicit background colour (transparent backgrounds export badly).
- Filename: `fc26-<archetype>-<YYYY-MM-DD>.png`.
- Hide interactive chrome (`+`/`−` buttons, dropdown arrows, the export button itself) in the
  captured output — either via a temporary `.exporting` class or by rendering a dedicated
  export view.
- The export should be legible and self-contained: someone receiving the PNG should be able to
  read the full build without the app.

---

## 7. State and persistence

- Single build state object. Suggested shape:

```js
{
  archetypeId: "progressor",
  personality50: null,      // "Heartbeat" | "Virtuoso" | "Maverick" | null
  personality25: null,
  attributes: { agility: 70, balance: 71, ... },  // absolute values
  heightIn: 70,
  weightLb: 165,
  skillMoves: 2,
  weakFoot: 2,
  playstyleIds: [],         // max 7
  specialistId: null,
}
```

- **Persist to `localStorage`** so a refresh doesn't lose the build.
- Nice-to-have (build it if it's cheap, otherwise note it as future work): encode build state
  into the URL hash so builds can be shared as links.
- No accounts, no backend, no analytics. Fully static.

---

## 8. Non-goals for v1

- Multiple saved builds / build comparison
- The height/weight attribute trade-off plane (stubbed, see 4.4)
- Player roles, chemistry, or anything outside the archetype/AP system
- Mobile-first design
