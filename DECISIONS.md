# Decisions

Judgement calls made while building this that weren't fully specified. Nothing here silently
resolves an actual data conflict — those are still tracked in `OPEN_QUESTIONS.md` #0 and
untouched by any of this.

## Branding

- Renamed "FC 26 Clubs Build Planner" to "FC 26 Player Career Build Planner" in the page
  title, the app header, the PNG export header, and the top of `README.md` — this was
  originally scaffolded as a Clubs planner, but the owner clarified it's actually for Player
  Career mode. I only touched user-facing text; `SPEC.md`, `OPEN_QUESTIONS.md`, and
  `DATA_NOTES.md` still describe the original Clubs framing since the underlying archetype/
  playstyle/AP data and rules appear to be shared FC 26 mechanics, not Clubs-specific — didn't
  want to silently rewrite the spec's provenance without confirming that's safe.

## Layout — tab navigation

- Replaced the earlier two-column scrolling layout with tab navigation mimicking the in-game
  screen (Attributes / PlayStyles / Specializations / Body), per the reference screenshot. This
  supersedes the earlier "two-column desktop layout" decision from the previous pass.
- The reference screenshot's per-attribute detail panel (click a stat → side panel shows
  "Related PlayStyles" and an "Upgrade" button with next-cost preview) was **not** built. That
  requires an attribute-to-playstyle mapping that doesn't exist anywhere in
  `data/fc26-data.json` — building it would mean guessing at undocumented game data, which
  `CLAUDE.md` explicitly says not to do. Attributes stay directly editable inline instead
  (name, value, native spinner, AP cost) rather than a click-to-select interaction model.
- Specialist cards are a stacked single column, not three across — same reasoning as before,
  just now the constraint is a full-width tab panel rather than a narrow right-hand column
  (three cards with a description and three requirements each still don't stay readable at
  typical desktop widths without shrinking type uncomfortably).
- The Summary box is **not** a tab — it stays a persistent, always-visible section below
  whichever tab is active, matching `SPEC.md` section 5's "always visible" requirement. The
  reference game UI doesn't have an equivalent aggregate summary screen, so this is a deliberate
  deviation from the mimicry, not an oversight.

## Dark theme

- Went dark (near-black backgrounds, tier-colored labels, neutral underline bars instead of
  full-row tints) per the reference screenshot.
- **Update:** `src/components/ExportView.jsx` (the PNG export target) initially stayed light on
  purpose (legible/shareable/printable). The owner asked for it to match the dark app instead,
  so it now does — dark background, tier badges/colored labels/neutral bars on the exported
  attribute list, and `SummaryBox.jsx`'s `dark` prop now defaults to matching the live app
  (`dark={true}`) rather than being forced to `false` for the export. `ExportButton.jsx`'s
  `backgroundColor` option passed to `toPng()` was updated to a matching near-black
  (`#0a0a0a`) — a transparent-looking edge otherwise renders badly, per `SPEC.md` section 6.
- Tier is shown as both a color (label text) and a "T1"/"T2"/"T3" text badge — carried over from
  the earlier accessibility pass. **Update:** the underline bar itself is now a single neutral
  color (`neutral-400`) for every tier, not tier-colored. A tier-colored bar reads as "this stat
  is at a high/low level" (typical progress-bar convention: green=good/full, red=bad/empty),
  which conflicts with what tier actually means (cost to raise, unrelated to the stat's current
  value) — per the owner's report that this was confusing. Label color + badge now carry tier;
  the bar's length and neutral fill carry the stat's magnitude, and only that.

## Controls

- Removed the custom `−`/`+` buttons on attribute rows in favor of the native number input
  spinner (per the owner's request that they were redundant). Typing still only commits on
  blur/Enter so a partial number like "9" isn't clamped mid-keystroke, but that meant the native
  spinner arrows and up/down keys — which fire a real `change` event immediately, distinct from
  React's `onChange` (really the `input` event) — needed their own listener wired up directly to
  the DOM node so nudging the spinner updates the AP total right away instead of only on blur.
- Reset button reuses the same "recreate the build for this archetype" logic as the archetype
  dropdown's reset-on-change, behind its own `window.confirm`, since it's just as destructive
  (clears all spent AP and every selection) and deserves the same guard.
- Personalities now default to the archetype's `favorablePersonalities` instead of `None`/`None`
  (previously a mistake per the owner). When an archetype only lists one favorite, the second
  slot is filled with whichever personality comes first in `data.personalities` that isn't
  already used — the owner said this choice doesn't matter, so it's arbitrary but deterministic
  (same archetype always gets the same default pair).
- Playstyles now list all 30 always, bucketed by the archetype section's rule for that
  playstyle (`All` / `Heartbeat` / `Maverick` / `Virtuoso` / `Not Available with this
  Archetype`), with non-selectable ones greyed out rather than hidden. This replaces the earlier
  "hide everything until both personalities are picked" behavior, which the owner said was a
  design mistake — personalities are prefilled now anyway, so that empty state would rarely
  have shown regardless.
- Summary box's playstyle line is now `<description> (<name>)` — description first, name last
  in parens, per the owner's request. Dropped the playstyle `type` label from that line
  entirely since the new format wasn't specified to include it and description-first reads
  better without a third element competing for attention.
- Skill moves & weak foot moved from the Body tab to the bottom of the Attributes tab (per the
  owner's request), inside the same panel as the attribute grid rather than a separate card —
  matches how Body tab already grouped Physical and Skill moves/weak foot together in one panel
  before this move. They now sit side-by-side on wide screens and stack on narrow ones
  (`flex flex-wrap`), matching the Physical tab's height/weight layout instead of always being
  stacked vertically.

## Data / state

- Fixed a real gap: `data/fc26-data.json`'s `meta.attributeMax` (99) and `meta.apSoftCap` (1200)
  existed for exactly this purpose but weren't actually read anywhere — the attribute ceiling
  was hardcoded as a literal `99` in three places (`useBuild.js`, `AttributeRow.jsx`,
  `ExportView.jsx`) and the "~1200 AP" note was a duplicated literal string in `ApSummary.jsx`
  and `SummaryBox.jsx`. Both now read from `fc26Data.meta`, so once the true AP cap is known,
  updating `meta.apSoftCap` in the JSON is enough — no component edits needed. The sentence
  structure around the number is still authored in code (`meta.apSoftCapNote` has different,
  shorter wording — "Not enforced by the app. Community estimate of the practical ceiling." —
  and doesn't itself include the number), so only the *number* is data-driven, not the prose.
  `recommendedRoles` and `personalityAbbrev` are confirmed intentionally unused for now, per the
  owner — left alone.
- PNG export filenames now include a `HH-MM-SS` component (local time) alongside the date, so
  multiple exports of the same build on the same day don't collide or silently overwrite.
- Fixed a real bug surfaced by the dark-theme rewrite: `html-to-image`'s default behavior is to
  copy *every* computed CSS property — including all of Tailwind's custom `--color-*` theme
  variables inherited from `:root` — onto every single cloned node. `toPng()` now passes an
  explicit `includeStyleProperties` list (every standard property, with the `--*` custom
  properties filtered out) since the custom properties are redundant by the time
  `getComputedStyle()` resolves them into concrete `color`/`background-color`/etc. values
  anyway. This didn't turn out to be the cause of a hang I hit during this session's browser
  testing (that was a degraded state in the specific browser tool session, confirmed by
  reproducing the *exact* same export successfully in an independent, freshly-launched headless
  Chrome instance outside that tool) — but it's a legitimate fix for unnecessary bloat in the
  exported SVG regardless, so it stays.

## Carried over from the previous pass

- The archetype-change confirmation uses the browser's native `window.confirm()` rather than a
  custom modal — same now for the Reset button.
- Height and weight are still +/− steppers (not sliders) — this wasn't part of the "remove the
  attribute steppers" request, since height/weight have no corresponding native-input
  affordance to fall back on.
- Clicking an already-selected specialist card still deselects it.
- The "+N AP" feedback after "Set attributes to meet this" is still a persistent inline note on
  that specialist's card, not a toast.
- The URL hash still encodes the build as plain `encodeURIComponent(JSON.stringify(build))`,
  no compression.
- `physicalModifiers.js` is still called from the attribute display path per `CLAUDE.md` rule 4,
  still unverified against anything since the stub returns `{}`.
