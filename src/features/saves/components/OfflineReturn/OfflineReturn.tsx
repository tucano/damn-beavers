import { Panel } from '@/components/common/Panel/Panel';
import { Clock } from 'lucide-react';
import { OFFLINE_MAX_DAYS, DAYS_IN_YEAR, WINTER_YIELD } from '@/config/game';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useTimeStore } from '@/store/useTimeStore';
import { formatGameTime } from '@/utils/gameTimeHelper';
import { formatBalance } from '@/utils/numberHelper';

export function OfflineReturn() {
  const { days, offlineDays, resolveAbsence } = useTimeStore();
  const residents = useBeaverStore(state => state.beavers.length);
  const stored = useProjectStore(state => state.stored);
  const berries = useBerryStore(state => state.berries);
  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Panel panelId="welcome-back" title="Welcome back" icon={Clock} heading="h1">
        <div className="space-y-4">
          <p className="text-sm text-muted">{formatGameTime(days)} · {residents} beavers · {formatBalance(berries + stored)} berries</p>
          <p>Advance to {formatGameTime(days + offlineDays)} or keep your last save.
            {offlineDays === OFFLINE_MAX_DAYS && ' Catch-up is limited to one year.'}</p>
          <p className="rounded-lg bg-inset p-3 text-sm text-gold">
            {days + offlineDays >= DAYS_IN_YEAR && `From Year 2, unprotected fields yield ${WINTER_YIELD * 100}% in winter. Skip to prepare first. `}
            Crops grow and workers produce resources. New arrivals eat too. Food shortages can kill beavers.
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-lg bg-gold px-4 py-2 font-semibold text-gold-ink"
              onClick={() => resolveAbsence(true)}>Advance {offlineDays} days</button>
            <button className="rounded-lg border border-line bg-raised px-4 py-2 font-semibold"
              onClick={() => resolveAbsence(false)}>Skip elapsed time</button>
          </div>
        </div>
      </Panel>
    </main>
  );
}
