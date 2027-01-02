import { Warehouse } from 'lucide-react';
import { Panel } from '@/components/common/Panel/Panel';
import { BERRIES_PER_WOOD, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { useMessages } from '@/i18n';
import { useBerryBushStore } from '@/store/berryBushStore';
import {
  buildStorage, useBerryStore, useCapacityStore, useMudStore, useWoodStore,
} from '@/store/resourceStore';
import { useProjectStore } from '@/store/projectStore';
import { useProgressionStore } from '@/store/progressionStore';
import { resources, storageCapacity, storageCost } from '@/utils/storage';
import { constructionTicks } from '@/utils/construction';

export function StoragePanel() {
  const t = useMessages();
  const buildings = useCapacityStore(state => state.buildings);
  const construction = useCapacityStore(state => state.construction);
  const bushes = useBerryBushStore(state => state.berryBushes);
  const discovered = useProgressionStore(state => state.gnawWood);
  const wood = useWoodStore(state => state.wood);
  const berries = useBerryStore(state => state.berries);
  const mud = useMudStore(state => state.mud);
  const { science, survey, workshop } = useProjectStore();
  const woodLimit = storageCapacity('wood', buildings.wood);
  const woodMaxed = storageCost('wood', buildings.wood) > Math.max(woodLimit, wood);
  const balances = { wood, berries, mud, science };
  if (!bushes && !discovered && !wood && berries < BERRIES_PER_WOOD && !workshop && !Object.keys(construction).length) return null;
  return (
    <Panel panelId="resource-storage" title={t.storageTitle} icon={Warehouse}>
      <p className="mb-3 text-xs text-muted">{t.storageHint}</p>
      <div className="grid gap-3">
        {resources.map(key => {
          if (key === 'mud' && !workshop && !mud) return null;
          if (key === 'science' && survey !== SURVEY_WORK) return null;
          const amount = balances[key];
          const max = storageCapacity(key, buildings[key]);
          const cost = storageCost(key, buildings[key]);
          const full = amount >= max;
          const remaining = construction[key];
          return (
            <div key={key} className="rounded-lg bg-inset p-3 tabular-nums">
              <div className="flex flex-wrap justify-between gap-1 text-sm font-semibold">
                <span>{t[key]}</span>
                <span className={full ? 'text-gold' : 'text-moss'}>
                  {full && t.fullStorage + ' · '}{t.formatBalance(amount)} / {max}
                </span>
              </div>
              <div className="my-2 h-1.5 overflow-hidden rounded-full bg-line">
                <div className={full ? 'h-full bg-gold' : 'h-full bg-moss'}
                  style={{ width: Math.min(100, amount / max * 100) + '%' }} />
              </div>
              <button type="button" className="flex min-h-10 w-full flex-wrap items-center justify-between gap-1 rounded-lg bg-raised px-3 py-2 text-sm font-semibold enabled:hover:bg-line disabled:opacity-60"
                disabled={!!remaining || wood < cost} onClick={() => buildStorage(key)}>
                <span>{t.storageNames[key]} · +{storageCapacity(key, 0)}</span>
                <span className="text-xs text-bark">{remaining ? t.constructionRemaining(remaining / TICKS_PER_DAY)
                  : t.woodCost(cost) + ' · ' + t.buildTime(constructionTicks(key) / TICKS_PER_DAY)}</span>
              </button>
              {!remaining && cost > Math.max(woodLimit, wood) && (
                <p className="mt-1 text-xs text-gold">{woodMaxed ? t.woodLimitReached : t.expandStorage(t.storageNames.wood)}</p>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
