import { Research } from '../Research/Research';
import { Map } from 'lucide-react';
import { SURVEY_MUD, SURVEY_WOOD, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { useProjectStore } from '@/store/useProjectStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useMudStore } from '@/store/useMudStore';
import { useWoodStore } from '@/store/useWoodStore';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

export function Survey() {
  const { survey, startSurvey } = useProjectStore();
  const wood = useWoodStore(state => state.wood);
  const mud = useMudStore(state => state.mud);
  const workers = useBeaverStore(state => state.beavers.filter(b => b.job === 'surveyor').length);
  if (survey === null) {
    return <VillageActionButton label="Survey Riverbank" icon={Map} variant="lodge"
      subLabel={`Cost: ${SURVEY_WOOD} Wood · ${SURVEY_MUD} Mud`}
      benefit={`Assign Surveyors after funding · ${SURVEY_WORK / TICKS_PER_DAY} worker-days · Unlocks research`}
      disabled={wood < SURVEY_WOOD || mud < SURVEY_MUD} onClick={startSurvey} />;
  }
  if (survey === SURVEY_WORK) return <><p className="text-sm text-moss">Riverbank surveyed</p><Research /></>;
  return (
    <div className="rounded-lg bg-inset p-3 text-sm">
      <div className="flex flex-wrap justify-between font-semibold">
        <span>Riverbank survey</span>
        <span>{Math.floor(survey / SURVEY_WORK * 100)}%</span>
      </div>
      <progress aria-label="Riverbank survey" className="w-full accent-river" value={survey} max={SURVEY_WORK} />
      <p className="text-xs text-muted">{workers
        ? `${Math.ceil((SURVEY_WORK - survey) / workers) / TICKS_PER_DAY} days remaining · Surveyors return to the Job Board when finished.`
        : 'Assign a Surveyor on the Job Board to continue.'}</p>
    </div>
  );
}
