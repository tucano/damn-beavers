import { useWoodStore } from '@/store/resourceStore';
import { useMessages } from '@/i18n';
import { sawmillCost } from '@/utils/buildingCosts';
import { useLodgeStore } from '@/store/lodgeStore';
import { Axe, Waves } from 'lucide-react';
import { DEFAULT_GAME_CONFIG, SAWMILL_LEVELS, SAWMILL_MULTIPLIER, IRRIGATOR_BUSHES, IRRIGATION_PER_BUSH, RESEARCH_COST, TICKS_PER_DAY } from '@/config/game';
import { useProjectStore } from '@/store/projectStore';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';
import { constructionTicks } from '@/utils/construction';

export function Research() {
  const t = useMessages();
  const { sawmill, upgradeSawmill, science, researchIrrigation, irrigation, construction } = useProjectStore();
  const lodges = useLodgeStore(state => state.lodges);
  const cost = sawmillCost(sawmill);
  const wood = useWoodStore(state => state.wood);
  return (
    <div className="grid gap-3 border-t border-line pt-3">
      <div className="flex flex-wrap justify-between gap-2 font-semibold text-river">
        <h3>{t.research}</h3>
        <span className="tabular-nums">{t.formatBalance(science)} {t.science}</span>
      </div>
      {(!irrigation || sawmill < SAWMILL_LEVELS) && (
        <p className="text-xs text-muted">{t.researchHint}</p>
      )}
      <p className="text-sm text-moss">{t.level(sawmill, SAWMILL_LEVELS)}</p>
      {sawmill < SAWMILL_LEVELS && (
        <VillageActionButton label={sawmill ? t.upgrade : t.sawmill} icon={Axe} variant="wood"
          subLabel={construction.sawmill ? t.constructionRemaining(construction.sawmill / TICKS_PER_DAY)
            : t.projectCost(cost.science, cost.wood) + ' · ' + t.buildTime(constructionTicks('sawmill') / TICKS_PER_DAY)}
          benefit={t.sawmillBenefit(cost.lodges, SAWMILL_MULTIPLIER)}
          disabled={!!construction.sawmill || lodges < cost.lodges || science < cost.science || wood < cost.wood} onClick={upgradeSawmill} />
      )}
      {irrigation ? (
        <p className="text-sm text-moss">{t.irrigated}</p>
      ) : (
        <VillageActionButton label={t.irrigation} icon={Waves} variant="bush"
          subLabel={t.scienceCost(RESEARCH_COST)}
          benefit={t.irrigationBenefit(IRRIGATOR_BUSHES, (IRRIGATION_PER_BUSH * TICKS_PER_DAY).toFixed(2))}
          tooltip={t.irrigationBuildCost(DEFAULT_GAME_CONFIG.IRRIGATION_WOOD_PER_BUSH, DEFAULT_GAME_CONFIG.IRRIGATION_MUD_PER_BUSH)}
          disabled={science < RESEARCH_COST} onClick={researchIrrigation} />
      )}
    </div>
  );
}
