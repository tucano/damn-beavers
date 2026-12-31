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
import * as gameConstants from '@/config/game';

export function DebugPanel() {
    const addBeavers = useBeaverStore(state => state.addBeavers);
    const increaseBerries = useBerryStore(state => state.increaseBerries);
    const increaseWood = useWoodStore(state => state.increaseWood);
    const addLog = useLogStore(state => state.addLog);
    const timeMultiplier = useTimeStore(state => state.timeMultiplier);
    const setTimeMultiplier = useTimeStore(state => state.setTimeMultiplier);

    const resetCalendar = () => {
        if (!window.confirm('Return to the first day of winter? Existing beavers keep their ages and their birthdays move to day one.')) return;
        const colony = useBeaverStore.getState();
        colony.setBeavers(colony.beavers.map(beaver => ({ ...beaver, birthday: 0 })));
        useTimeStore.setState({ ticks: 0, days: 0 });
        addLog('Calendar reset to the first day of winter.', 'info');
    };

    const resetColony = () => {
        if (!window.confirm('Erase this local colony, including all beavers, buildings, resources and logs? A new colony will start at 1× speed.')) return;
        resetPanelPreferences();
        useBerryStore.getState().reset();
        useBeaverStore.getState().reset();
        useWoodStore.getState().reset();
        useMudStore.getState().reset();
        useProjectStore.getState().reset();
        useLogStore.getState().reset();
        useTimeStore.getState().reset();
        useLodgeStore.getState().reset();
        useBerryFieldStore.getState().reset();
        useProgressionStore.getState().reset();
        addLog('Welcome to your new colony, Overseer.', 'info');
        addLog('System initialized.', 'info');
    };

    const toggleSpeed = () => {
        const newMultiplier = timeMultiplier === 100 ? 1 : 100;
        setTimeMultiplier(newMultiplier);
        addLog(`Time speed set to ${newMultiplier}x`, 'info');
    };

    return (
        <Panel panelId="debug-panel" title="Debug Panel" icon={Settings2}>
            <div className="space-y-4">
                <Statistics />
                <div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => addBeavers(1)}
                            aria-describedby="housing-bypass"
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            + Beaver
                        </button>
                        <button
                            onClick={() => increaseBerries(1000)}
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            +1000 Berries
                        </button>
                        <button
                            onClick={() => increaseWood(10)}
                            className="flex-1 py-2 px-4 bg-raised hover:bg-line text-ink text-sm font-semibold rounded-lg transition-all border border-line"
                        >
                            +10 Wood
                        </button>
                        <button
                            onClick={toggleSpeed}
                            className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-all border ${timeMultiplier === 100
                                ? 'bg-gold/10 text-gold border-gold/50 hover:bg-gold/20'
                                : 'bg-raised hover:bg-line text-ink border-line'
                                }`}
                        >
                            {timeMultiplier === 100 ? '1x Speed' : '100x Speed'}
                        </button>
                    </div>
                    <p id="housing-bypass" className="mt-2 text-xs text-muted">
                        + Beaver ignores housing capacity.
                    </p>
                </div>

                <fieldset className="border-t border-line pt-2">
                    <legend className="pr-2 text-xs font-bold uppercase tracking-widest text-muted">
                        Local save resets
                    </legend>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={resetCalendar}
                            className="flex-auto py-2 px-3 rounded-lg border border-gold/60 text-sm font-semibold text-gold hover:bg-gold/10"
                        >
                            Reset Time
                        </button>
                        <button
                            onClick={resetColony}
                            className="flex-auto py-2 px-3 rounded-lg border border-danger/60 text-sm font-semibold text-danger bg-danger/10 hover:bg-danger/20"
                        >
                            Reset All
                        </button>
                    </div>
                    <p className="mt-2 text-xs text-muted">
                        Reset Time keeps the colony, speed and pause state. Reset All erases the colony.
                    </p>
                </fieldset>

                <details>
                    <summary className="cursor-pointer rounded-lg py-2 text-sm font-semibold text-muted">Game Constants</summary>
                    <div className="max-h-64 overflow-auto rounded-lg border border-line" role="region" aria-label="Game Constants" tabIndex={0}>
                        <table className="w-full text-left text-xs text-muted" aria-label="Game Constants">
                            <thead className="sticky top-0 bg-raised uppercase text-muted">
                                <tr>
                                    <th className="px-3 py-2">Name</th>
                                    <th className="px-3 py-2">Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {Object.entries(gameConstants).map(([key, value]) => (
                                    <tr key={key} className="hover:bg-inset">
                                        <td className="px-3 py-1 tabular-nums">{key}</td>
                                        <td className="px-3 py-1 tabular-nums text-muted">{value.toString()}</td>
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
