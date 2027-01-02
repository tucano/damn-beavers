import { useMessages } from '@/i18n';
import { Research } from '../Research/Research';
import { Map } from 'lucide-react';
import { DEFAULT_GAME_CONFIG, SURVEY_MUD, SURVEY_WOOD, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { useProjectStore } from '@/store/projectStore';
import { useBeaverStore } from '@/store/beaverStore';
import { useMudStore, useWoodStore } from '@/store/resourceStore';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';
import { countWorkers } from '@/utils/beaverHealth';

export function Survey() {
  const t = useMessages();
  const { survey, surveyFailed, startSurvey } = useProjectStore();
  const wood = useWoodStore(state => state.wood);
  const mud = useMudStore(state => state.mud);
  const workers = useBeaverStore(state => countWorkers(state.beavers, 'surveyor'));
  const risk = t.surveyRisk(t.formatPercent(DEFAULT_GAME_CONFIG.SURVEY_FAILURE_CHANCE * 100), DEFAULT_GAME_CONFIG.SURVEY_INJURY_HEALTH);
  if (survey === null) {
    return <VillageActionButton label={t.survey} icon={Map} variant="lodge"
      subLabel={t.surveyCost(SURVEY_WOOD, SURVEY_MUD)}
      benefit={t.surveyBenefit(SURVEY_WORK / TICKS_PER_DAY)}
      tooltip={risk}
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
      {surveyFailed && <p className="text-xs text-gold" role="status">{t.surveyRetry}</p>}
      {workers > 0
        ? <p className="text-xs text-muted">{t.remaining(Math.ceil((SURVEY_WORK - survey) / workers) / TICKS_PER_DAY)}</p>
        : !surveyFailed && <p className="text-xs text-muted">{t.needSurveyor}</p>}
      <p className="text-xs text-muted">{risk}</p>
    </div>
  );
}
