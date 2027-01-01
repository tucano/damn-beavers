import { useCapacity } from '@/store/useCapacityStore';
import { useMessages } from '@/i18n';
import { sawmillCost } from '@/utils/buildingCosts';
import { useLodgeStore } from '@/store/useLodgeStore';
import { Axe, Warehouse, Waves } from 'lucide-react';
import { SAWMILL_LEVELS, SAWMILL_MULTIPLIER, IRRIGATOR_FIELDS, IRRIGATION_PER_FIELD, RESEARCH_COST, STORE_CAPACITY, STORE_WOOD, TICKS_PER_DAY } from '@/config/game';
import { useProjectStore } from '@/store/useProjectStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useBerryStore } from '@/store/useBerryStore';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

export function Research() {
  const t = useMessages();
  const { sawmill, upgradeSawmill, science, research, irrigation, storage, stored, transfer } = useProjectStore();
  const lodges = useLodgeStore(state => state.lodges);
  const cost = sawmillCost(sawmill);
  const wood = useWoodStore(state => state.wood);
  const berries = useBerryStore(state => state.berries);
  const room = Math.max(0, useCapacity('berries') - berries);
  const action = 'rounded-lg bg-raised px-3 py-2 text-sm font-semibold disabled:opacity-50';
  return (
    <div className="grid gap-3 border-t border-line pt-3">
      <div className="flex flex-wrap justify-between gap-2 font-semibold text-river">
        <h3>{t.research}</h3>
        <span className="tabular-nums">{t.formatBalance(science)} {t.science}</span>
      </div>
      {(!irrigation || !storage || sawmill < SAWMILL_LEVELS) && (
        <p className="text-xs text-muted">{t.researchHint}</p>
      )}
      <p className="text-sm text-moss">{t.level(sawmill, SAWMILL_LEVELS)}</p>
      {sawmill < SAWMILL_LEVELS && (
        <VillageActionButton label={sawmill ? t.upgrade : t.sawmill} icon={Axe} variant="wood"
          subLabel={t.projectCost(cost.science, cost.wood)}
          benefit={t.sawmillBenefit(cost.lodges, SAWMILL_MULTIPLIER)}
          disabled={lodges < cost.lodges || science < cost.science || wood < cost.wood} onClick={upgradeSawmill} />
      )}
      {irrigation ? (
        <p className="text-sm text-moss">{t.irrigated}</p>
      ) : (
        <VillageActionButton label={t.irrigation} icon={Waves} variant="field"
          subLabel={t.scienceCost(RESEARCH_COST)}
          benefit={t.irrigationBenefit(IRRIGATOR_FIELDS, (IRRIGATION_PER_FIELD * TICKS_PER_DAY).toFixed(2))}
          disabled={science < RESEARCH_COST} onClick={() => research('irrigation')} />
      )}
      {storage ? (
        <div className="space-y-2 rounded-lg bg-inset p-3">
          <h3 className="text-sm font-bold text-moss">{t.foodStore} · {t.formatBalance(stored)} / {STORE_CAPACITY}</h3>
          <p className="text-xs text-muted">{t.storeHint}</p>
          <div className="flex flex-wrap gap-2">
            <button className={action} disabled={berries <= 0 || stored >= STORE_CAPACITY}
              onClick={() => transfer(true)}>{t.store(t.formatBalance(Math.min(berries, STORE_CAPACITY - stored)))}</button>
            <button className={action} disabled={!stored || !room} onClick={() => transfer(false)}>
              {room < stored ? t.withdrawSome(t.formatBalance(room)) : t.withdraw}
            </button>
          </div>
        </div>
      ) : (
        <VillageActionButton label={t.buildStore} icon={Warehouse} variant="wood"
          subLabel={t.projectCost(RESEARCH_COST, STORE_WOOD)}
          benefit={t.storeBenefit(STORE_CAPACITY)}
          disabled={science < RESEARCH_COST || wood < STORE_WOOD} onClick={() => research('storage')} />
      )}
    </div>
  );
}
