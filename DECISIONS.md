# Decisions

Judgement calls made while building this that weren't fully specified. Nothing here silently
resolves an actual data conflict — those are still tracked in `OPEN_QUESTIONS.md` #0 and
untouched by any of this.

## Layout

- Implemented the two-column desktop layout sketched in `SPEC.md` section 3 (attributes on
  the left, physical/skill-moves/playstyles/specialist stacked on the right, summary full-width
  below), collapsing to a single column below the `lg` breakpoint (1024px). The exact breakpoint
  and column split (3fr/2fr) are my call — worth checking on your actual monitor.
- Specialist cards are a stacked single column, not three across, even on wide screens. Three
  cards with a description and three requirements each didn't stay readable at the width the
  right-hand column gets in the two-column layout.

## Controls

- The archetype-change confirmation uses the browser's native `window.confirm()` rather than a
  custom modal. Satisfies the spec's requirement with no extra UI/dependency; the tradeoff is
  it looks like a browser dialog, not part of the app's visual design.
- Height, weight, skill moves, and weak foot are all +/− steppers, not sliders (the spec's
  ASCII layout says "sliders" loosely). Steppers match the attribute rows and are easier to
  make precisely keyboard-accessible and clamped to integer, archetype-specific ranges than a
  native range input would be.
- Playstyle descriptions are shown via the native `title` tooltip attribute (the spec left this
  open: "on hover/tooltip, or inline; your call"). Simple, but native tooltips are slow to
  appear and awkward on touch devices — worth revisiting if this becomes a phone/tablet app
  later (currently a non-goal per `SPEC.md` section 8).
- Clicking an already-selected specialist card deselects it. The spec says "picks at most one"
  but doesn't describe how to clear the selection; this is the standard pattern and avoids a
  separate "clear" control.
- The "+N AP" feedback after "Set attributes to meet this" is a persistent inline note on that
  specialist's card, not a toast. Simpler, and it stays visible instead of disappearing before
  you'd necessarily see it.

## Accessibility

- Each attribute row now shows a small "T1"/"T2"/"T3" text badge next to the name, in addition
  to the tier background tint, so cost tier doesn't depend on color vision. Exact placement and
  format (text badge vs. an icon) is my call.

## Data / state

- The URL hash encodes the build as plain `encodeURIComponent(JSON.stringify(build))` — no
  compression or shortening. It's a few hundred characters for a typical build, which is fine
  for a hash fragment (never sent to a server, no practical length limit), but it's not a
  short/pretty link. Worth a real encoding scheme if link length ever matters.
- `physicalModifiers.js` is called from the attribute display path as instructed (`CLAUDE.md`
  rule 4), but since the stub always returns `{}`, that code path has no visible effect and is
  unverified against anything — it'll need a real check once the height/weight model is known.
