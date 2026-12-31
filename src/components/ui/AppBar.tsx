import { SaveWarning } from './SaveWarning';
import { Pause, Play } from 'lucide-react';
import { useBerryStore } from '../../store/useBerryStore';
import { useBeaverStore } from '@/store/useBeaverStore';
import { useWoodStore } from '@/store/useWoodStore';
import { useMudStore } from '@/store/useMudStore';
import { useTimeStore } from '@/store/useTimeStore';
import { formatGameTime } from '@/utils/gameTimeHelper';
import { formatBalance, formatResource } from '@/utils/numberHelper';

const logo = `${import.meta.env.BASE_URL}damn-beavers`;

export function AppBar() {
    const { berries } = useBerryStore();
    const { beavers } = useBeaverStore();
    const { wood } = useWoodStore();
    const { mud } = useMudStore();
    const { days, isPaused, togglePause } = useTimeStore();

    return (
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
            <SaveWarning />
            <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div>
                    <h1>
                        <img
                            src={`${logo}-192.webp`}
                            srcSet={`${logo}-192.webp 1x, ${logo}-384.webp 2x, ${logo}-576.webp 3x`}
                            alt="Damn Beavers"
                            width={192}
                            height={80}
                            className="h-auto w-36 sm:w-44"
                        />
                    </h1>
                    <div className="flex items-center gap-2">
                        <p className="hidden sm:block text-xs text-blue-400 font-medium">Build. Manage. Dominate.</p>
                        <span className="hidden sm:block text-gray-600">|</span>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-gray-400">{formatGameTime(days)}</span>
                            <button
                                onClick={togglePause}
                                className="p-1 hover:bg-gray-800 rounded-md transition-colors text-gray-400 hover:text-white"
                                title={isPaused ? "Resume" : "Pause"}
                            >
                                {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
                            </button>
                        </div>
                    </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:gap-6">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Beavers</span>
                        <span data-testid="beaver-count-header" className="text-lg font-mono font-bold text-yellow-500">{beavers.length}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Wood</span>
                        <span data-testid="wood-count-header" className="text-lg font-mono font-bold text-orange-400">{formatBalance(wood)}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Mud</span>
                        <span data-testid="mud-count-header" className="text-lg font-mono font-bold text-brown-500">{formatResource(mud)}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Berries</span>
                        <span data-testid="berry-count-header" className="text-lg font-mono font-bold text-green-500">{formatBalance(berries)}</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
