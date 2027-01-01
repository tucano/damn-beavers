import { DEBUG_BERRIES, DEBUG_SPEED, DEBUG_WOOD } from '@/config/runtime';
import { useCapacityStore } from '@/store/useCapacityStore';
import { useMessages } from '@/i18n';
import { useProgressionStore } from '@/store/useProgressionStore';
import { Statistics } from '@/features/dev-tools/components/Statistics/Statistics';
import { resetPanelPreferences } from '@/store/panelPreferences';
import { Panel } from '@/components/common/Panel/Panel';
import { useProjectStore } from '@/store/useProjectStore';
import { Settings2 } from 'lucide-react';
import { useBerryStore } from '@/store/useBerryStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useMudStore } from '@/store/useMudStore';
import { useLogStore } from '@/store/useLogStore';
import { useTimeStore } from '@/store/useTimeStore';
import { useLodgeStore } from '@/store/useLodgeStore';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { DEFAULT_GAME_CONFIG } from '@/config/game';

export function DebugPanel() {
    const t = useMessages();
    const addBeavers = useBeaverStore(state => state.addBeavers);
    const increaseBerries = useBerryStore(state => state.increaseBerries);
    const increaseWood = useWoodStore(state => state.increaseWood);
    const addLog = useLogStore(state => state.addLog);
    const timeMultiplier = useTimeStore(state => state.timeMultiplier);
    const setTimeMultiplier = useTimeStore(state => state.setTimeMultiplier);

    const resetCalendar = () => {
        if (!window.confirm(t.confirmTime)) return;
        const colony = useBeaverStore.getState();
        colony.setBeavers(colony.beavers.map(beaver => ({ ...beaver, birthday: 0 })));
        useTimeStore.setState({ ticks: 0, days: 0 });
        addLog('Calendar reset to the first day of winter.', 'info');
    };

    const resetColony = () => {
        if (!window.confirm(t.confirmAll)) return;
        resetPanelPreferences();
        useBerryStore.getState().reset();
        useBeaverStore.getState().reset();
        useWoodStore.getState().reset();
        useMudStore.getState().reset();
        useProjectStore.getState().reset();
        useCapacityStore.getState().reset();
        useLogStore.getState().reset();
        useTimeStore.getState().reset();
        useLodgeStore.getState().reset();
        useBerryFieldStore.getState().reset();
        useProgressionStore.getState().reset();
        addLog('Welcome to your new colony, Overseer.', 'info');
        addLog('System initialized.', 'info');
    };

    const toggleSpeed = () => {
        const newMultiplier = timeMultiplier === DEBUG_SPEED ? 1 : DEBUG_SPEED;
        setTimeMultiplier(newMultiplier);
        addLog(`Time speed set to ${newMultiplier}x`, 'info');
    };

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
                            onClick={() => increaseBerries(DEBUG_BERRIES)}
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            {t.addBerries}
                        </button>
                        <button
                            onClick={() => increaseWood(DEBUG_WOOD)}
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            {t.addWood}
                        </button>
                        <button
                            onClick={toggleSpeed}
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
                            onClick={resetCalendar}
                            className="flex-auto py-2 px-3 rounded-lg border border-gold/60 text-sm font-semibold text-gold hover:bg-gold/10"
                        >
                            {t.resetTime}
                        </button>
                        <button
                            onClick={resetColony}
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
