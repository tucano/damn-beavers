import { Panel } from '@/components/common/Panel/Panel';
import { Survey } from '../Survey/Survey';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useMudStore } from '@/store/useMudStore';
import { formatBalance, formatRate } from '@/utils/numberHelper';
import { Hammer, Shield } from 'lucide-react';
import { useTimeStore } from '@/store/useTimeStore';
import { winterDay } from '@/utils/winter';
import { berryFieldCost, protectionCost } from '@/utils/buildingCosts';
import { harvestPerTick } from '@/utils/berryYield';
import { MUD_PER_TICK, TICKS_PER_DAY, WORKSHOP_COST, WORKSHOP_MULTIPLIER } from '@/config/game';
import { useProjectStore, woodPerTick } from '@/store/useProjectStore';
import { useWoodStore } from '@/store/useWoodStore';
import { VillageActionButton } from '@/components/common/VillageActionButton/VillageActionButton';

export function RiverProjects() {
  const fields = useBerryFieldStore(state => state.berryFields);
  const mud = useMudStore(state => state.mud);
  const { workshop, buildWorkshop, protectedFields, protectField } = useProjectStore();
  const rate = useProjectStore(woodPerTick);
  const cost = protectionCost(protectedFields);
  const winter = useTimeStore(state => winterDay(state.ticks));
  const digging = Math.ceil(Math.max(0, cost - mud) / MUD_PER_TICK);
  const winterField = harvestPerTick(1, winter) * TICKS_PER_DAY;
  const winterGain = harvestPerTick(1, winter, 1) * TICKS_PER_DAY - winterField;
  const affordable = useWoodStore(state => state.wood >= WORKSHOP_COST);
  return (
    <Panel panelId="riverbank-projects" title="Riverbank Projects" icon={Hammer}>
      {workshop ? (
        <div className="grid gap-3">
          <p className="text-sm text-moss">Workshop built · {WORKSHOP_MULTIPLIER}× Wood Gnawer production</p>
          <div className="flex flex-wrap justify-between gap-1 text-sm tabular-nums">
            <span className="text-bark">Mud {formatBalance(mud)}</span>
            <span>Protected fields {protectedFields}/{fields}</span>
          </div>
          {fields > 0 && (
            <VillageActionButton label="Protect Field" icon={Shield} variant="field"
              subLabel={`Cost: ${cost} Mud · Permanent`} onClick={protectField}
              disabled={fields <= protectedFields || mud < cost}
              benefit={`+${formatRate(winterGain)} berries per winter day`} />
          )}
          {fields > protectedFields && (
            <div className="space-y-1 rounded-lg bg-inset p-3 text-xs text-muted tabular-nums">
              <p>Plant for {berryFieldCost(fields)} berries · +{formatRate(winterField)}/day in winter and harvests all year.</p>
              <p>{digging > 0
                ? `Protect with one digger in ${digging / TICKS_PER_DAY} days. Switching a Wood Gnawer costs ${(digging * rate).toFixed(2)} wood in lost work.`
                : 'Enough mud to protect now. No digging needed.'}</p>
            </div>
          )}
          <p className="text-xs text-muted">{fields <= protectedFields
            ? 'Plant another field to protect more crops.'
            : 'Assign a Mud Digger on the Job Board to build earthen banks.'}</p>
          <Survey />
        </div>
      ) : (
        <div className="grid">
          <VillageActionButton label="Build Workshop" icon={Hammer} variant="wood"
            subLabel={`Cost: ${WORKSHOP_COST} Wood`} disabled={!affordable} onClick={buildWorkshop}
            benefit={`${WORKSHOP_MULTIPLIER}× wood from every Wood Gnawer · Unlocks Mud Diggers to protect fields in winter`} />
        </div>
      )}
    </Panel>
  );
}
