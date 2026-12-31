import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useMudStore } from '@/store/useMudStore';
import { formatBalance } from '@/utils/numberHelper';
import { Hammer, Shield } from 'lucide-react';
import { FIELD_PROTECTION_COST, WORKSHOP_COST, WORKSHOP_MULTIPLIER } from '@/config/game';
import { useProjectStore } from '@/store/useProjectStore';
import { useWoodStore } from '@/store/useWoodStore';
import { VillageActionButton } from './VillageActionButton';

export function RiverProjects() {
  const fields = useBerryFieldStore(state => state.berryFields);
  const mud = useMudStore(state => state.mud);
  const { workshop, buildWorkshop, protectedFields, protectField } = useProjectStore();
  const affordable = useWoodStore(state => state.wood >= WORKSHOP_COST);
  return (
    <section className="game-panel space-y-3">
      <div className="panel-heading">
        <Hammer size={19} aria-hidden="true" />
        <h2>Riverbank Projects</h2>
      </div>
      {workshop ? (
        <div className="grid gap-3">
          <p className="text-sm text-moss">Workshop built · {WORKSHOP_MULTIPLIER}× Wood Gnawer production</p>
          <div className="flex flex-wrap justify-between gap-1 text-sm tabular-nums">
            <span className="text-bark">Mud {formatBalance(mud)}</span>
            <span>Protected fields {protectedFields}/{fields}</span>
          </div>
          <VillageActionButton label="Protect Field" icon={Shield} variant="field"
            subLabel={`Cost: ${FIELD_PROTECTION_COST} Mud · Permanent`} onClick={protectField}
            disabled={fields <= protectedFields || mud < FIELD_PROTECTION_COST}
            benefit="One field keeps its full summer yield in winter" />
          <p className="text-xs text-muted">{fields <= protectedFields
            ? 'Plant another field to protect more crops.'
            : 'Assign a Mud Digger on the Job Board to build earthen banks.'}</p>
        </div>
      ) : (
        <div className="grid">
          <VillageActionButton label="Build Workshop" icon={Hammer} variant="wood"
            subLabel={`Cost: ${WORKSHOP_COST} Wood`} disabled={!affordable} onClick={buildWorkshop}
            benefit={`${WORKSHOP_MULTIPLIER}× wood from every Wood Gnawer · Unlocks Mud Diggers to protect fields in winter`} />
        </div>
      )}
    </section>
  );
}
