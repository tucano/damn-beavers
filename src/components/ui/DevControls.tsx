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

export function DevControls() {
    const addBeavers = useBeaverStore(state => state.addBeavers);
    const increaseBerries = useBerryStore(state => state.increaseBerries);
    const increaseWood = useWoodStore(state => state.increaseWood);
    const increaseMud = useMudStore(state => state.increaseMud);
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
        useBerryStore.getState().reset();
        useBeaverStore.getState().reset();
        useWoodStore.getState().reset();
        useMudStore.getState().reset();
        useLogStore.getState().reset();
        useTimeStore.getState().reset();
        useLodgeStore.getState().reset();
        useBerryFieldStore.getState().reset();
        addLog('Welcome to your new colony, Overseer.', 'info');
        addLog('System initialized.', 'info');
    };

    const toggleSpeed = () => {
        const newMultiplier = timeMultiplier === 100 ? 1 : 100;
        setTimeMultiplier(newMultiplier);
        addLog(`Time speed set to ${newMultiplier}x`, 'info');
    };

    return (
        <section className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 shadow-sm space-y-4">
            <div>
                <div className="flex items-center gap-2 mb-4 text-gray-400">
                    <Settings2 size={18} />
                    <h2 className="text-sm font-bold uppercase tracking-widest">Dev Controls</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => addBeavers(1)}
                        aria-describedby="housing-bypass"
                        className="flex-1 py-2 px-4 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-semibold rounded-lg transition-all border border-gray-700"
                    >
                        + Beaver
                    </button>
                    <button
                        onClick={() => increaseBerries(1000)}
                        className="flex-1 py-2 px-4 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-semibold rounded-lg transition-all border border-gray-700"
                    >
                        +1000 Berries
                    </button>
                    <button
                        onClick={() => increaseWood(10)}
                        className="flex-1 py-2 px-4 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-semibold rounded-lg transition-all border border-gray-700"
                    >
                        +10 Wood
                    </button>
                    <button
                        onClick={() => increaseMud(10)}
                        className="flex-1 py-2 px-4 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-semibold rounded-lg transition-all border border-gray-700"
                    >
                        +10 Mud
                    </button>
                    <button
                        onClick={toggleSpeed}
                        className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-all border ${timeMultiplier === 100
                            ? 'bg-amber-900/40 text-amber-400 border-amber-900/50 hover:bg-amber-900/60'
                            : 'bg-gray-800 hover:bg-gray-700 text-gray-200 border-gray-700'
                            }`}
                    >
                        {timeMultiplier === 100 ? '1x Speed' : '100x Speed'}
                    </button>
                </div>
                <p id="housing-bypass" className="mt-2 text-xs text-gray-300">
                    + Beaver ignores housing capacity.
                </p>
            </div>

            <fieldset className="border-t border-gray-700 pt-2">
                <legend className="pr-2 text-xs font-bold uppercase tracking-widest text-gray-300">
                    Local save resets
                </legend>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={resetCalendar}
                        className="flex-auto py-2 px-3 rounded-lg border border-amber-700 text-sm font-semibold text-amber-200 hover:bg-amber-900/40"
                    >
                        Reset Time
                    </button>
                    <button
                        onClick={resetColony}
                        className="flex-auto py-2 px-3 rounded-lg border border-red-700 text-sm font-semibold text-red-200 bg-red-900/20 hover:bg-red-900/40"
                    >
                        Reset All
                    </button>
                </div>
                <p className="mt-2 text-xs text-gray-300">
                    Reset Time keeps the colony, speed and pause state. Reset All erases the colony.
                </p>
            </fieldset>

            <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Game Constants</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-gray-400">
                        <thead className="bg-gray-800/50 uppercase text-gray-500">
                            <tr>
                                <th className="px-3 py-2">Name</th>
                                <th className="px-3 py-2">Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                            {Object.entries(gameConstants).map(([key, value]) => (
                                <tr key={key} className="hover:bg-gray-800/30">
                                    <td className="px-3 py-1 font-mono">{key}</td>
                                    <td className="px-3 py-1 font-mono text-gray-300">{value.toString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
