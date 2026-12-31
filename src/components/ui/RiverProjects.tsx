import { Hammer } from 'lucide-react';
import { WORKSHOP_COST, WORKSHOP_MULTIPLIER } from '@/config/game';
import { useProjectStore } from '@/store/useProjectStore';
import { useWoodStore } from '@/store/useWoodStore';
import { VillageActionButton } from './VillageActionButton';

export function RiverProjects() {
  const { workshop, buildWorkshop } = useProjectStore();
  const affordable = useWoodStore(state => state.wood >= WORKSHOP_COST);
  return (
    <section className="game-panel space-y-3">
      <div className="panel-heading">
        <Hammer size={19} aria-hidden="true" />
        <h2>Riverbank Projects</h2>
      </div>
      {workshop ? (
        <p className="text-sm text-moss">Workshop built · {WORKSHOP_MULTIPLIER}× Wood Gnawer production</p>
      ) : (
        <div className="grid">
          <VillageActionButton label="Build Workshop" icon={Hammer} variant="wood"
            subLabel={`Cost: ${WORKSHOP_COST} Wood`} disabled={!affordable} onClick={buildWorkshop}
            benefit={`${WORKSHOP_MULTIPLIER}× wood from every Wood Gnawer`} />
        </div>
      )}
    </section>
  );
}
