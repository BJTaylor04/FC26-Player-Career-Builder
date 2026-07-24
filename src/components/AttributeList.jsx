import fc26Data from '../../data/fc26-data.json'
import AttributeRow from './AttributeRow'
import { getPhysicalModifiers } from '../lib/physicalModifiers'

const attributesByGroup = fc26Data.attributeGroups.map((group) => ({
  group,
  attributes: fc26Data.attributes
    .filter((a) => a.group === group)
    .sort((a, b) => a.orderInGroup - b.orderInGroup),
}))

const TIER_COLOR = { 1: 'green', 2: 'yellow', 3: 'red' }

export default function AttributeList({ archetype, values, heightIn, weightLb, onChange, onAdjust }) {
  // Displayed value = base + physical modifier (CLAUDE.md rule 4). The stub returns {}
  // today, so every modifier is 0 until the height/weight trade-off model is known.
  const modifiers = getPhysicalModifiers({ archetype, heightIn, weightLb })

  return (
    <div className="space-y-6">
      {attributesByGroup.map(({ group, attributes }) => (
        <section key={group}>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            {group}
          </h3>
          <div className="space-y-1.5">
            {attributes.map((attribute) => {
              const { start, tier } = archetype.attributes[attribute.id]
              return (
                <AttributeRow
                  key={attribute.id}
                  attribute={attribute}
                  start={start}
                  tier={tier}
                  tierColor={TIER_COLOR[tier]}
                  value={values[attribute.id]}
                  modifier={modifiers[attribute.id] ?? 0}
                  onChange={(nextValue) => onChange(attribute.id, nextValue)}
                  onAdjust={(delta) => onAdjust(attribute.id, delta)}
                />
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
