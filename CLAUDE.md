# CLAUDE.md

Project instructions for Claude Code working in this repo.

## What this is

A static single-page web app: an EA FC 26 Clubs player build planner. No backend, no database,
no auth. It must build to a folder of static files that can be dropped on any free host.

Read `SPEC.md` first — it is the functional spec and the arbiter of intended behaviour.
Read `OPEN_QUESTIONS.md` for assumptions that haven't been verified; don't quietly resolve
them, surface them.

## Stack

- **Vite + React + JavaScript** (not TypeScript — the owner is not a developer and TS errors
  will get in the way more than they help).
- **Tailwind CSS** for styling.
- `html-to-image` (preferred) or `html2canvas` for PNG export.
- No state management library. `useState` + `useReducer` in a single `useBuild` hook is enough.
- Keep the dependency list short. Every dependency added is one more thing to break.

## Layout

```
/data                 # source data — treat as read-only reference
  fc26-data.json      # ← the runtime source of truth, copy/import this
  archetypes.csv
  playstyles.csv
  specialists.csv
  attribute_costs_tidy.csv
  attribute_costs_original_reference.csv
/scripts
  validate_data.py    # run this after ANY change to the data
/src
  /components
  /lib
    apCost.js             # cost math, pure functions
    playstyleRules.js     # availability rule evaluation, pure functions
    physicalModifiers.js  # STUB for the height/weight plane — see below
  /hooks
    useBuild.js
  App.jsx
```

## Hard rules

1. **Never edit `data/fc26-data.json` by hand.** If the data is wrong, say so and ask. The
   data was derived from the owner's spreadsheets and cross-validated; silently "fixing" it
   will introduce errors that are very hard to spot later.

2. **The AP cost formula is verified.** `scripts/validate_data.py` re-derives the AP cost to
   reach 99 for all 11 archetypes × 29 attributes and checks it against the original
   reference sheet. All 319 cells match. Run it after touching anything cost-related:
   ```
   python3 scripts/validate_data.py
   ```
   If it fails, the code is wrong, not the sheet.

3. **Cost math lives in `src/lib/apCost.js` and nowhere else.** Pure functions, no React.
   Same for playstyle availability rules in `src/lib/playstyleRules.js`. Both should have
   unit tests (Vitest is fine).

4. **`src/lib/physicalModifiers.js` is a deliberate stub.** FC 26 has a 2-axis height/weight
   plane that applies attribute trade-offs. That model has not been reverse-engineered yet.
   Export:
   ```js
   export function getPhysicalModifiers({ archetype, heightIn, weightLb }) {
     return {}; // attributeId -> delta; empty until the model is known
   }
   ```
   Call it in the attribute display path (so displayed value = base + modifier) even though it
   currently returns nothing. When the real model arrives, only this file should change.
   Do not scatter height/weight logic anywhere else.

5. **Attribute floors are the archetype's starting values.** A user can never go below them,
   and the app should never let a value go below them via any path — including the
   "Set attributes to meet this" button for specialist perks.

6. **Playstyles and the specialist perk cost 0 AP.** Only attributes, skill moves, and weak
   foot consume AP.

7. **Don't add a hard AP cap.** Display the ~1200 note; never block the user.

## Style

- Prefer plain, obvious code over clever code. The owner will be reading it.
- Comment the *why*, especially in the cost and rule modules.
- Small components. If a file passes ~200 lines, split it.
- Accessible: real `<button>`s and `<label>`s, keyboard-operable steppers, sensible focus order.

## Workflow

- Work in visible increments. Get the attribute list + AP math correct and verifiable before
  building playstyles, specialists, or export.
- After each increment, run `npm run build` and confirm it succeeds — the deploy story depends
  on a clean `dist/`.
- When something in the spec is ambiguous, ask rather than guess. When you make a judgement
  call anyway, note it in a `DECISIONS.md` file so it can be reviewed.
