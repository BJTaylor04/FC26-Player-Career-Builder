import { useRef } from 'react'
import { useBuild } from './hooks/useBuild'
import ArchetypeSelect from './components/ArchetypeSelect'
import PersonalityPicker from './components/PersonalityPicker'
import AttributeList from './components/AttributeList'
import TierLegend from './components/TierLegend'
import ApSummary from './components/ApSummary'
import PlaystylePanel from './components/PlaystylePanel'
import SpecialistPicker from './components/SpecialistPicker'
import PhysicalPanel from './components/PhysicalPanel'
import SkillWeakFootPanel from './components/SkillWeakFootPanel'
import SummaryBox from './components/SummaryBox'
import ExportView from './components/ExportView'
import ExportButton from './components/ExportButton'

const PANEL = 'rounded border border-slate-200 bg-white p-4'
const HEADING = 'mb-2 text-lg font-semibold text-slate-800'

function App() {
  const {
    build,
    archetype,
    setArchetype,
    setAttribute,
    adjustAttribute,
    setPersonality,
    togglePlaystyle,
    setSpecialist,
    meetRequirements,
    adjustHeight,
    adjustWeight,
    adjustSkillMoves,
    adjustWeakFoot,
    apBreakdown,
  } = useBuild()

  const exportRef = useRef(null)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <ApSummary apBreakdown={apBreakdown} />
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">FC 26 Clubs Build Planner</h1>
          <div className="flex items-center gap-3">
            <ArchetypeSelect archetypeId={build.archetypeId} onChange={setArchetype} />
            <ExportButton targetRef={exportRef} archetypeId={build.archetypeId} />
          </div>
        </header>

        <div className={PANEL}>
          <PersonalityPicker
            archetype={archetype}
            personality50={build.personality50}
            personality25={build.personality25}
            onChange={setPersonality}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
          <section className={PANEL}>
            <TierLegend />
            <div className="mt-3">
              <AttributeList
                archetype={archetype}
                values={build.attributes}
                heightIn={build.heightIn}
                weightLb={build.weightLb}
                onChange={setAttribute}
                onAdjust={adjustAttribute}
              />
            </div>
          </section>

          <div className="space-y-6">
            <section className={PANEL}>
              <h2 className={HEADING}>Physical</h2>
              <PhysicalPanel
                archetype={archetype}
                heightIn={build.heightIn}
                weightLb={build.weightLb}
                onAdjustHeight={adjustHeight}
                onAdjustWeight={adjustWeight}
              />
            </section>

            <section className={PANEL}>
              <h2 className={HEADING}>Skill moves &amp; weak foot</h2>
              <SkillWeakFootPanel
                archetype={archetype}
                skillMoves={build.skillMoves}
                weakFoot={build.weakFoot}
                onAdjustSkillMoves={adjustSkillMoves}
                onAdjustWeakFoot={adjustWeakFoot}
              />
            </section>

            <section className={PANEL}>
              <h2 className={HEADING}>Playstyles</h2>
              <PlaystylePanel
                archetype={archetype}
                personality50={build.personality50}
                personality25={build.personality25}
                selectedIds={build.playstyleIds}
                onToggle={togglePlaystyle}
              />
            </section>

            <section className={PANEL}>
              <h2 className={HEADING}>Specialist perk</h2>
              <SpecialistPicker
                archetype={archetype}
                attributes={build.attributes}
                specialistId={build.specialistId}
                onSelect={setSpecialist}
                onMeetRequirements={meetRequirements}
              />
            </section>
          </div>
        </div>

        <section>
          <h2 className={HEADING}>Summary</h2>
          <SummaryBox build={build} archetype={archetype} apBreakdown={apBreakdown} />
        </section>
      </div>

      <ExportView ref={exportRef} build={build} archetype={archetype} apBreakdown={apBreakdown} />
    </div>
  )
}

export default App
