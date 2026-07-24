import fc26Data from '../../data/fc26-data.json'
import SpecialistCard from './SpecialistCard'

const attributeNameById = Object.fromEntries(fc26Data.attributes.map((a) => [a.id, a.name]))

export default function SpecialistPicker({ archetype, attributes, specialistId, onSelect, onMeetRequirements }) {
  const specialists = fc26Data.specialists.filter((s) => s.archetype === archetype.id)

  return (
    <div className="space-y-3">
      {specialists.map((specialist) => (
        <SpecialistCard
          key={specialist.id}
          specialist={specialist}
          archetype={archetype}
          attributeNameById={attributeNameById}
          attributes={attributes}
          isSelected={specialist.id === specialistId}
          onSelect={onSelect}
          onMeetRequirements={onMeetRequirements}
        />
      ))}
    </div>
  )
}
