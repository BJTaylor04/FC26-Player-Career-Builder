# FC 26 Player Career Build Planner

A static single-page web app for planning an EA FC 26 Player Career build: pick an archetype
and personalities, spend Attribute Points (AP) on attributes, skill moves, and weak foot,
choose playstyles and a specialist perk, and export the result as a PNG.

No backend, no database, no accounts — it builds to a folder of static files.

## Run it

Requires [Node.js](https://nodejs.org) (LTS).

```
npm install
npm run dev
```

Opens at `http://localhost:5173`. Hot-reloads on save.

## Rebuild for deployment

```
npm run build
```

Produces a self-contained static site in `dist/`. See `DEPLOY.md` for where to host it for
free.

## Tests

```
npm run test
```

Runs the Vitest suite for the AP cost model and playstyle availability rules in `src/lib/`.
The cost model test loops all 11 archetypes × 29 attributes and checks the result against
`data/attribute_costs_tidy.csv` — if that fails, the cost math is wrong.

## Data

`data/fc26-data.json` is the runtime source of truth. It's read-only from the app's
perspective — if it ever looks wrong, don't hand-edit it, regenerate it from the source
CSVs and re-run:

```
python3 scripts/validate_data.py
```

## Project layout

```
/data          source data — see DATA_NOTES.md for provenance
/scripts       validate_data.py
/src
  /components  UI, one file per panel/row
  /hooks       useBuild.js — the single build-state hook (localStorage + URL hash)
  /lib         apCost.js, playstyleRules.js, physicalModifiers.js — pure functions, no React
```

See `CLAUDE.md` for the full layout and the hard rules behind the cost model and the
height/weight stub.

## Sharing a build

Every change updates the URL hash with the full build state, so copying the address bar
URL is a shareable link — opening it restores that exact build.

## Other docs

- `SPEC.md` — the functional spec
- `OPEN_QUESTIONS.md` — unverified assumptions in the data/rules; check here first if
  something behaves oddly
- `DATA_NOTES.md` — what was changed in the source spreadsheets and why
- `DECISIONS.md` — judgement calls made while building this, flagged for review
- `DEPLOY.md` — how to put it online for free
