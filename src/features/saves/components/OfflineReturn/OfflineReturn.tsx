import { useMessages } from '@/i18n';
import { Panel } from '@/components/common/Panel/Panel';
import { Clock } from 'lucide-react';
import { OFFLINE_MAX_DAYS, DAYS_IN_YEAR, WINTER_YIELD } from '@/config/game';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useBerryStore } from '@/store/useBerryStore';
import { useTimeStore } from '@/store/useTimeStore';
import { formatGameTime } from '@/utils/gameTimeHelper';

export function OfflineReturn() {
  const t = useMessages();
  const { days, offlineDays, resolveAbsence } = useTimeStore();
  const residents = useBeaverStore(state => state.beavers.length);
  const stored = useProjectStore(state => state.stored);
  const berries = useBerryStore(state => state.berries);
  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Panel panelId="welcome-back" title={t.welcome} icon={Clock} heading="h1">
        <div className="space-y-4">
          <p className="text-sm text-muted">{formatGameTime(days, t)} · {t.offlineFood(residents, t.formatBalance(berries + stored))}</p>
          <p>{t.advanceTo(formatGameTime(days + offlineDays, t))}
            {offlineDays === OFFLINE_MAX_DAYS && t.limit}</p>
          <p className="rounded-lg bg-inset p-3 text-sm text-gold">
            {days + offlineDays >= DAYS_IN_YEAR && t.harsher(WINTER_YIELD * 100)}
            {t.offlineHint}
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="rounded-lg bg-gold px-4 py-2 font-semibold text-gold-ink"
              onClick={() => resolveAbsence(true)}>{t.advance(offlineDays)}</button>
            <button className="rounded-lg border border-line bg-raised px-4 py-2 font-semibold"
              onClick={() => resolveAbsence(false)}>{t.skip}</button>
          </div>
        </div>
      </Panel>
    </main>
  );
}
