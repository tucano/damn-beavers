import { useMessages } from '@/i18n';
import { Research } from '../Research/Research';
import { Map } from 'lucide-react';
import { SURVEY_MUD, SURVEY_WOOD, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { useProjectStore } from '@/store/useProjectStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useMudStore } from '@/store/useMudStore';
import { useWoodStore } from '@/store/useWoodStore';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

export function Survey() {
  const t = useMessages();
  const { survey, startSurvey } = useProjectStore();
  const wood = useWoodStore(state => state.wood);
  const mud = useMudStore(state => state.mud);
  const workers = useBeaverStore(state => state.beavers.filter(b => b.job === 'surveyor').length);
  if (survey === null) {
    return <VillageActionButton label={t.survey} icon={Map} variant="lodge"
      subLabel={t.surveyCost(SURVEY_WOOD, SURVEY_MUD)}
      benefit={t.surveyBenefit(SURVEY_WORK / TICKS_PER_DAY)}
      disabled={wood < SURVEY_WOOD || mud < SURVEY_MUD} onClick={startSurvey} />;
  }
  if (survey === SURVEY_WORK) return <><p className="text-sm text-moss">{t.surveyDone}</p><Research /></>;
  return (
    <div className="rounded-lg bg-inset p-3 text-sm">
      <div className="flex flex-wrap justify-between font-semibold">
        <span>{t.surveyProgress}</span>
        <span>{Math.floor(survey / SURVEY_WORK * 100)}%</span>
      </div>
      <progress aria-label={t.surveyProgress} className="w-full accent-river" value={survey} max={SURVEY_WORK} />
      <p className="text-xs text-muted">{workers
        ? t.remaining(Math.ceil((SURVEY_WORK - survey) / workers) / TICKS_PER_DAY)
        : t.needSurveyor}</p>
    </div>
  );
}
