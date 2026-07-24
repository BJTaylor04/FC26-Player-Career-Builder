// STUB — see CLAUDE.md rule 4 and OPEN_QUESTIONS.md #2. FC 26's height/weight attribute
// trade-off plane has not been reverse-engineered yet. Call this from the attribute display
// path (displayed value = base + modifier) so that when the real model is known, only this
// file needs to change.
export function getPhysicalModifiers({ archetype, heightIn, weightLb }) {
  return {} // attributeId -> delta; empty until the model is known
}
