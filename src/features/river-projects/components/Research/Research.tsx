import { sawmillCost } from '@/utils/buildingCosts';
import { useLodgeStore } from '@/store/useLodgeStore';
import { Axe, Warehouse, Waves } from 'lucide-react';
import { SAWMILL_LEVELS, SAWMILL_MULTIPLIER, IRRIGATOR_FIELDS, IRRIGATION_PER_FIELD, RESEARCH_COST, STORE_CAPACITY, STORE_WOOD, TICKS_PER_DAY } from '@/config/game';
import { useProjectStore } from '@/store/useProjectStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useBerryStore } from '@/store/useBerryStore';
import { formatBalance } from '@/utils/numberHelper';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

export function Research() {
  const { sawmill, upgradeSawmill, science, research, irrigation, storage, stored, transfer } = useProjectStore();
  const lodges = useLodgeStore(state => state.lodges);
  const cost = sawmillCost(sawmill);
  const wood = useWoodStore(state => state.wood);
  const berries = useBerryStore(state => state.berries);
  const action = 'rounded-lg bg-raised px-3 py-2 text-sm font-semibold disabled:opacity-50';
  return (
    <div className="grid gap-3 border-t border-line pt-3">
      <div className="flex flex-wrap justify-between gap-2 font-semibold text-river">
        <h3>Research</h3>
        <span className="tabular-nums">{formatBalance(science)} Science</span>
      </div>
      {(!irrigation || !storage || sawmill < SAWMILL_LEVELS) && (
        <p className="text-xs text-muted">Assign Researchers to earn Science. Choose food security or faster wood production.</p>
      )}
      <p className="text-sm text-moss">River Sawmill · Level {sawmill}/{SAWMILL_LEVELS}</p>
      {sawmill < SAWMILL_LEVELS && (
        <VillageActionButton label={sawmill ? 'Upgrade Sawmill' : 'Build Sawmill'} icon={Axe} variant="wood"
          subLabel={`Cost: ${cost.science} Science · ${cost.wood} Wood`}
          benefit={`Requires ${cost.lodges} lodges · ${SAWMILL_MULTIPLIER}× Wood Gnawer production`}
          disabled={lodges < cost.lodges || science < cost.science || wood < cost.wood} onClick={upgradeSawmill} />
      )}
      {irrigation ? (
        <p className="text-sm text-moss">Irrigation ready · Assign Irrigators on the Job Board.</p>
      ) : (
        <VillageActionButton label="Research Irrigation" icon={Waves} variant="field"
          subLabel={`Cost: ${RESEARCH_COST} Science`}
          benefit={`One Irrigator tends up to ${IRRIGATOR_FIELDS} fields · +${(IRRIGATION_PER_FIELD * TICKS_PER_DAY).toFixed(2)} berries per field daily`}
          disabled={science < RESEARCH_COST} onClick={() => research('irrigation')} />
      )}
      {storage ? (
        <div className="space-y-2 rounded-lg bg-inset p-3">
          <h3 className="text-sm font-bold text-moss">Food Store · {formatBalance(stored)} / {STORE_CAPACITY}</h3>
          <p className="text-xs text-muted">Stored berries feed residents automatically. Purchases and conversions use only loose berries.</p>
          <div className="flex flex-wrap gap-2">
            <button className={action} disabled={berries <= 0 || stored >= STORE_CAPACITY}
              onClick={() => transfer(true)}>Store up to {formatBalance(Math.min(berries, STORE_CAPACITY - stored))}</button>
            <button className={action} disabled={!stored} onClick={() => transfer(false)}>Withdraw all</button>
          </div>
        </div>
      ) : (
        <VillageActionButton label="Build Food Store" icon={Warehouse} variant="wood"
          subLabel={`Cost: ${RESEARCH_COST} Science · ${STORE_WOOD} Wood`}
          benefit={`Set aside up to ${STORE_CAPACITY} berries for meals`}
          disabled={science < RESEARCH_COST || wood < STORE_WOOD} onClick={() => research('storage')} />
      )}
    </div>
  );
}
