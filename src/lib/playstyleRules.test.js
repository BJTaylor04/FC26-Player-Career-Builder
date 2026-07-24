import { describe, it, expect } from 'vitest'
import { isPlaystyleAvailable, availablePlaystyles } from './playstyleRules'
import fc26Data from '../../data/fc26-data.json'

describe('isPlaystyleAvailable', () => {
  it('"All" is always available', () => {
    expect(isPlaystyleAvailable('All', null, null)).toBe(true)
    expect(isPlaystyleAvailable('All', 'Heartbeat', 'Maverick')).toBe(true)
  })

  it('"None" is never available', () => {
    expect(isPlaystyleAvailable('None', 'Heartbeat', 'Maverick')).toBe(false)
  })

  it('"<Personality> 50%" requires that personality in the 50% slot specifically', () => {
    expect(isPlaystyleAvailable('Maverick 50%', 'Maverick', 'Heartbeat')).toBe(true)
    expect(isPlaystyleAvailable('Maverick 50%', 'Heartbeat', 'Maverick')).toBe(false)
    expect(isPlaystyleAvailable('Maverick 50%', 'Heartbeat', 'Virtuoso')).toBe(false)
  })

  it('"<Personality> 25%" allows that personality in either slot', () => {
    expect(isPlaystyleAvailable('Maverick 25%', 'Maverick', 'Heartbeat')).toBe(true)
    expect(isPlaystyleAvailable('Maverick 25%', 'Heartbeat', 'Maverick')).toBe(true)
    expect(isPlaystyleAvailable('Maverick 25%', 'Heartbeat', 'Virtuoso')).toBe(false)
  })
})

describe('availablePlaystyles', () => {
  it('returns nothing until both personalities are selected', () => {
    expect(availablePlaystyles('Midfielder', null, null, fc26Data)).toEqual([])
    expect(availablePlaystyles('Midfielder', 'Maverick', null, fc26Data)).toEqual([])
    expect(availablePlaystyles('Midfielder', null, 'Maverick', fc26Data)).toEqual([])
  })

  it('includes a playstyle whose rule matches the given section and personality pair', () => {
    // First Touch: Midfielder -> "Maverick 50%"
    const withMaverick50 = availablePlaystyles('Midfielder', 'Maverick', 'Heartbeat', fc26Data)
    expect(withMaverick50.some((p) => p.id === 'first_touch')).toBe(true)

    const withoutMaverick50 = availablePlaystyles('Midfielder', 'Heartbeat', 'Maverick', fc26Data)
    expect(withoutMaverick50.some((p) => p.id === 'first_touch')).toBe(false)
  })

  it('every returned playstyle is actually available for that section/pair per the rules', () => {
    const results = availablePlaystyles('Forward', 'Virtuoso', 'Heartbeat', fc26Data)
    for (const playstyle of results) {
      expect(
        isPlaystyleAvailable(playstyle.availability.Forward, 'Virtuoso', 'Heartbeat')
      ).toBe(true)
    }
  })
})
