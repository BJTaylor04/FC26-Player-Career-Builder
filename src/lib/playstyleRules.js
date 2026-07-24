// Rule notation (see SPEC.md 4.5 / DATA_NOTES.md):
//   "All"                    -> always available
//   "<Personality> 50%"      -> available only when that personality is in the 50% slot
//   "<Personality> 25%"      -> available when that personality is in either slot
//   "None"                   -> never available
export function isPlaystyleAvailable(rule, personality50, personality25) {
  if (rule === 'All') return true
  if (rule === 'None') return false

  const parts = rule.split(' ')
  const slot = parts.pop()
  const personality = parts.join(' ')

  if (slot === '50%') return personality50 === personality
  if (slot === '25%') return personality50 === personality || personality25 === personality
  return false
}

// Until both personality slots are filled, no playstyles are available at all
// (see SPEC.md 4.5 and OPEN_QUESTIONS.md #5).
export function availablePlaystyles(section, personality50, personality25, data) {
  if (!personality50 || !personality25) return []

  return data.playstyles.filter((playstyle) =>
    isPlaystyleAvailable(playstyle.availability[section], personality50, personality25)
  )
}
