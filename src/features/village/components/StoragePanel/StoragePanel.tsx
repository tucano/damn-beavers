import { Warehouse } from 'lucide-react';
import { Panel } from '@/components/common/Panel/Panel';
import { BERRIES_PER_WOOD, SURVEY_WORK } from '@/config/game';
import { useMessages } from '@/i18n';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useCapacityStore } from '@/store/useCapacityStore';
import { useMudStore } from '@/store/useMudStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useProgressionStore } from '@/store/useProgressionStore';
import { buildStorage, useWoodStore } from '@/store/useWoodStore';
import { capacity, resources, storageCost, storageRules } from '@/utils/storage';

export function StoragePanel() {
  const t = useMessages();
  const buildings = useCapacityStore(state => state.buildings);
  const fields = useBerryFieldStore(state => state.berryFields);
  const discovered = useProgressionStore(state => state.gnawWood);
  const wood = useWoodStore(state => state.wood);
  const berries = useBerryStore(state => state.berries);
  const mud = useMudStore(state => state.mud);
  const { science, survey, workshop } = useProjectStore();
  const woodLimit = capacity('wood', buildings.wood);
  const woodMaxed = storageCost('wood', buildings.wood) > Math.max(woodLimit, wood);
  const balances = { wood, berries, mud, science };
  if (!fields && !discovered && !wood && berries < BERRIES_PER_WOOD && !workshop) return null;
  return (
    <Panel panelId="resource-storage" title={t.storageTitle} icon={Warehouse}>
      <p className="mb-3 text-xs text-muted">{t.storageHint}</p>
      <div className="grid gap-3">
        {resources.map(key => {
          if (key === 'mud' && !workshop && !mud) return null;
          if (key === 'science' && survey !== SURVEY_WORK) return null;
          const amount = balances[key];
          const max = capacity(key, buildings[key]);
          const cost = storageCost(key, buildings[key]);
          const full = amount >= max;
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
                disabled={wood < cost} onClick={() => buildStorage(key)}>
                <span>{t.storageNames[key]} · +{storageRules[key].capacity}</span>
                <span className="text-xs text-bark">{t.woodCost(cost)}</span>
              </button>
              {cost > Math.max(woodLimit, wood) && (
                <p className="mt-1 text-xs text-gold">{woodMaxed ? t.woodLimitReached : t.expandStorage(t.storageNames.wood)}</p>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
