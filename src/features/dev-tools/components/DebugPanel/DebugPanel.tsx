import { DEBUG_BERRIES, DEBUG_SPEED, DEBUG_WOOD } from '@/config/runtime';
import { useBerryStore, useWoodStore } from '@/store/resourceStore';
import { useMessages } from '@/i18n';
import { Statistics } from '@/features/dev-tools/components/Statistics/Statistics';
import { Panel } from '@/components/common/Panel/Panel';
import { Settings2 } from 'lucide-react';
import { useBeaverStore } from '@/store/beaverStore';
import { useTimeStore } from '@/store/timeStore';
import { DEFAULT_GAME_CONFIG } from '@/config/game';
import { resetCalendar, resetColony, toggleDebugSpeed } from '@/features/dev-tools/debugCommands';

export function DebugPanel() {
    const t = useMessages();
    const addBeavers = useBeaverStore(state => state.addBeavers);
    const adjustBerries = useBerryStore(state => state.adjustBalance);
    const adjustWood = useWoodStore(state => state.adjustBalance);
    const timeMultiplier = useTimeStore(state => state.timeMultiplier);

    return (
        <Panel panelId="debug-panel" title={t.debug} icon={Settings2}>
            <div className="space-y-4">
                <Statistics />
                <div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => addBeavers(1)}
                            aria-describedby="housing-bypass"
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            {t.addBeaver}
                        </button>
                        <button
                            onClick={() => adjustBerries(DEBUG_BERRIES)}
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            {t.addBerries}
                        </button>
                        <button
                            onClick={() => adjustWood(DEBUG_WOOD)}
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            {t.addWood}
                        </button>
                        <button
                            onClick={toggleDebugSpeed}
                            className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-all border ${timeMultiplier === DEBUG_SPEED
                                ? 'bg-gold/10 text-gold border-gold/50 hover:bg-gold/20'
                                : 'bg-raised hover:bg-line text-ink border-line'
                                }`}
                        >
                            {timeMultiplier === DEBUG_SPEED ? t.normal : t.fast}
                        </button>
                    </div>
                    <p id="housing-bypass" className="mt-2 text-xs text-muted">
                        {t.ignoreHousing}
                    </p>
                </div>

                <fieldset className="border-t border-line pt-2">
                    <legend className="pr-2 text-xs font-bold uppercase tracking-widest text-muted">
                        {t.reset}
                    </legend>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => {
                                if (window.confirm(t.confirmTime)) resetCalendar();
                            }}
                            className="flex-auto py-2 px-3 rounded-lg border border-gold/60 text-sm font-semibold text-gold hover:bg-gold/10"
                        >
                            {t.resetTime}
                        </button>
                        <button
                            onClick={() => {
                                if (window.confirm(t.confirmAll)) resetColony();
                            }}
                            className="flex-auto py-2 px-3 rounded-lg border border-danger/60 text-sm font-semibold text-danger bg-danger/10 hover:bg-danger/20"
                        >
                            {t.resetAll}
                        </button>
                    </div>
                    <p className="mt-2 text-xs text-muted">
                        {t.resetHint}
                    </p>
                </fieldset>

                <details>
                    <summary className="cursor-pointer rounded-lg py-2 text-sm font-semibold text-muted">{t.constants}</summary>
                    <div className="max-h-64 overflow-auto rounded-lg border border-line" role="region" aria-label={t.constants} tabIndex={0}>
                        <table className="w-full text-left text-xs text-muted" aria-label={t.constants}>
                            <thead className="sticky top-0 bg-raised uppercase text-muted">
                                <tr>
                                    <th className="px-3 py-2">{t.name}</th>
                                    <th className="px-3 py-2">{t.value}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {Object.entries(DEFAULT_GAME_CONFIG).map(([key, value]) => (
                                    <tr key={key} className="hover:bg-inset">
                                        <td className="px-3 py-1 tabular-nums">{key}</td>
                                        <td className="px-3 py-1 tabular-nums text-muted">{t.decimal(value)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </details>
            </div>
        </Panel>
    );
}
