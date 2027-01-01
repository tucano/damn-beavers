import { useCapacity } from '@/store/useCapacityStore';
import { useMessages } from '@/i18n';
import { Panel } from '@/components/common/Panel/Panel';
import { Survey } from '../Survey/Survey';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { useMudStore } from '@/store/useMudStore';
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
  const t = useMessages();
  const fields = useBerryFieldStore(state => state.berryFields);
  const mud = useMudStore(state => state.mud);
  const { workshop, buildWorkshop, protectedFields, protectField } = useProjectStore();
  const rate = useProjectStore(woodPerTick);
  const mudLimit = useCapacity('mud');
  const cost = protectionCost(protectedFields);
  const winter = useTimeStore(state => winterDay(state.ticks));
  const digging = Math.ceil(Math.max(0, cost - mud) / MUD_PER_TICK);
  const winterField = harvestPerTick(1, winter) * TICKS_PER_DAY;
  const winterGain = harvestPerTick(1, winter, 1) * TICKS_PER_DAY - winterField;
  const affordable = useWoodStore(state => state.wood >= WORKSHOP_COST);
  return (
    <Panel panelId="riverbank-projects" title={t.projects} icon={Hammer}>
      {workshop ? (
        <div className="grid gap-3">
          <p className="text-sm text-moss">{t.built(WORKSHOP_MULTIPLIER)}</p>
          <div className="flex flex-wrap justify-between gap-1 text-sm tabular-nums">
            <span className="text-bark">{t.mud} {t.formatBalance(mud)}</span>
            <span>{t.protected(protectedFields, fields)}</span>
          </div>
          {fields > 0 && (
            <VillageActionButton label={t.protect} icon={Shield} variant="field"
              subLabel={t.bankCost(cost)} onClick={protectField}
              disabled={fields <= protectedFields || mud < cost}
              benefit={t.bankBenefit(t.formatRate(winterGain))} />
          )}
          {fields > protectedFields && (
            <div className="space-y-1 rounded-lg bg-inset p-3 text-xs text-muted tabular-nums">
              <p>{t.plant(berryFieldCost(fields), t.formatRate(winterField))}</p>
              <p>{cost > mudLimit && mud < cost ? t.expandStorage(t.storageNames.mud) : digging > 0
                ? t.digTime(digging / TICKS_PER_DAY, (digging * rate).toFixed(2))
                : t.enoughMud}</p>
            </div>
          )}
          <p className="text-xs text-muted">{fields <= protectedFields
            ? t.moreFields
            : t.dig}</p>
          <Survey />
        </div>
      ) : (
        <div className="grid">
          <VillageActionButton label={t.workshop} icon={Hammer} variant="wood"
            subLabel={t.woodCost(WORKSHOP_COST)} disabled={!affordable} onClick={buildWorkshop}
            benefit={t.workshopBenefit(WORKSHOP_MULTIPLIER)} />
        </div>
      )}
    </Panel>
  );
}
