import { useRef, useState } from 'react'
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

const PANEL = 'rounded border border-neutral-800 bg-neutral-900 p-4'
const HEADING = 'mb-2 text-lg font-semibold text-neutral-100'

const TABS = [
  { id: 'attributes', label: 'Attributes' },
  { id: 'playstyles', label: 'PlayStyles' },
  { id: 'specializations', label: 'Specializations' },
  { id: 'body', label: 'Body' },
]

const RESET_MESSAGE =
  'Reset this build to its starting values? This clears all spent AP and every selection.'

function App() {
  const {
    build,
    archetype,
    setArchetype,
    resetBuild,
    setAttribute,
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

  const [activeTab, setActiveTab] = useState('attributes')
  const exportRef = useRef(null)

  function handleReset() {
    if (window.confirm(RESET_MESSAGE)) resetBuild()
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-900/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-6">
            <h1 className="text-base font-bold text-white">
              FC 26 <span className="font-normal text-neutral-400">Player Career</span>
            </h1>
            <nav className="flex gap-1" aria-label="Sections">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                  className={`rounded px-3 py-1.5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${
                    activeTab === tab.id
                      ? 'bg-neutral-800 text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <ArchetypeSelect archetypeId={build.archetypeId} onChange={setArchetype} />
            <button
              type="button"
              onClick={handleReset}
              className="rounded border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-sm font-medium text-neutral-200 hover:bg-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              Reset
            </button>
            <ExportButton targetRef={exportRef} archetypeId={build.archetypeId} />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-3 sm:px-6">
          <ApSummary apBreakdown={apBreakdown} />
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        {activeTab === 'attributes' && (
          <section className={PANEL}>
            <TierLegend />
            <div className="mt-3">
              <AttributeList
                archetype={archetype}
                values={build.attributes}
                heightIn={build.heightIn}
                weightLb={build.weightLb}
                onChange={setAttribute}
              />
            </div>
            <div className="mt-6 border-t border-neutral-800 pt-4">
              <h2 className={HEADING}>Skill moves &amp; weak foot</h2>
              <SkillWeakFootPanel
                archetype={archetype}
                skillMoves={build.skillMoves}
                weakFoot={build.weakFoot}
                onAdjustSkillMoves={adjustSkillMoves}
                onAdjustWeakFoot={adjustWeakFoot}
              />
            </div>
          </section>
        )}

        {activeTab === 'playstyles' && (
          <section className={PANEL}>
            <h2 className={HEADING}>Personality &amp; playstyles</h2>
            <div className="mb-4">
              <PersonalityPicker
                archetype={archetype}
                personality50={build.personality50}
                personality25={build.personality25}
                onChange={setPersonality}
              />
            </div>
            <PlaystylePanel
              archetype={archetype}
              personality50={build.personality50}
              personality25={build.personality25}
              selectedIds={build.playstyleIds}
              onToggle={togglePlaystyle}
            />
          </section>
        )}

        {activeTab === 'specializations' && (
          <section className={PANEL}>
            <h2 className={HEADING}>Specializations</h2>
            <SpecialistPicker
              archetype={archetype}
              attributes={build.attributes}
              specialistId={build.specialistId}
              onSelect={setSpecialist}
              onMeetRequirements={meetRequirements}
            />
          </section>
        )}

        {activeTab === 'body' && (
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
        )}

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
