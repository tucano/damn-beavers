import { useCapacity, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useMessages } from '@/i18n';
import { Panel } from '@/components/common/Panel/Panel';
import { Survey } from '../Survey/Survey';
import { useBerryBushStore } from '@/store/berryBushStore';
import { Hammer, Shield } from 'lucide-react';
import { useTimeStore } from '@/store/timeStore';
import { berryBushCost, protectionCost } from '@/utils/buildingCosts';
import { berryHarvestPerTick, winterWindow } from '@/utils/food';
import { DEFAULT_GAME_CONFIG, MUD_PER_TICK, TICKS_PER_DAY, WORKSHOP_COST, WORKSHOP_MULTIPLIER } from '@/config/game';
import { useProjectStore } from '@/store/projectStore';
import { woodPerTick } from '@/utils/economy';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';
import { constructionTicks } from '@/utils/construction';

export function RiverProjects() {
  const t = useMessages();
  const bushes = useBerryBushStore(state => state.berryBushes);
  const mud = useMudStore(state => state.mud);
  const { workshop, buildWorkshop, protectedBushes, protectBush, construction } = useProjectStore();
  const rate = useProjectStore(woodPerTick);
  const mudLimit = useCapacity('mud');
  const cost = protectionCost(protectedBushes);
  const winter = useTimeStore(state => winterWindow(state.ticks).startDay);
  const digging = Math.ceil(Math.max(0, cost - mud) / MUD_PER_TICK);
  const winterBushYield = berryHarvestPerTick({ berryBushes: 1, protectedBushes: 0 }, winter) * TICKS_PER_DAY;
  const winterGain = berryHarvestPerTick({ berryBushes: 1, protectedBushes: 1 }, winter) * TICKS_PER_DAY - winterBushYield;
  const affordable = useWoodStore(state => state.wood >= WORKSHOP_COST);
  return (
    <Panel panelId="riverbank-projects" title={t.projects} icon={Hammer}>
      {workshop ? (
        <div className="grid gap-3">
          <p className="text-sm text-moss">{t.built(WORKSHOP_MULTIPLIER)}</p>
          <div className="flex flex-wrap justify-between gap-1 text-sm tabular-nums">
            <span className="text-bark">{t.mud} {t.formatBalance(mud)}</span>
            <span>{t.protected(protectedBushes, bushes)}</span>
          </div>
          {bushes > 0 && (
            <VillageActionButton label={t.protect} icon={Shield} variant="bush"
              subLabel={construction.riverbank ? t.constructionRemaining(construction.riverbank / TICKS_PER_DAY)
                : t.bankCost(cost) + ' · ' + t.buildTime(constructionTicks('riverbank') / TICKS_PER_DAY)} onClick={protectBush}
              disabled={!!construction.riverbank || bushes <= protectedBushes || mud < cost}
              benefit={t.bankBenefit(t.formatRate(winterGain))} />
          )}
          {bushes > protectedBushes && !construction.riverbank && (
            <div className="space-y-1 rounded-lg bg-inset p-3 text-xs text-muted tabular-nums">
              <p>{t.plant(berryBushCost(bushes), t.formatRate(winterBushYield))}</p>
              <p>{cost > mudLimit && mud < cost ? t.expandStorage(t.storageNames.mud) : digging > 0
                ? t.digTime(digging / TICKS_PER_DAY, (digging * rate).toFixed(2),
                  t.formatRate(Math.max(0, cost - mud) / MUD_PER_TICK * DEFAULT_GAME_CONFIG.MUD_DIGGER_WOOD_PER_TICK))
                : t.enoughMud}</p>
            </div>
          )}
          <p className="text-xs text-muted">{bushes <= protectedBushes
            ? t.moreBushes
            : t.dig}</p>
          <Survey />
        </div>
      ) : (
        <div className="grid">
          <VillageActionButton label={t.workshop} icon={Hammer} variant="wood"
            subLabel={construction.workshop ? t.constructionRemaining(construction.workshop / TICKS_PER_DAY)
              : t.woodCost(WORKSHOP_COST) + ' · ' + t.buildTime(constructionTicks('workshop') / TICKS_PER_DAY)}
            disabled={!!construction.workshop || !affordable} onClick={buildWorkshop}
            benefit={t.workshopBenefit(WORKSHOP_MULTIPLIER)} />
        </div>
      )}
    </Panel>
  );
}
