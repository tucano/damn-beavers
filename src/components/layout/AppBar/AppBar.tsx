import { useBerryStore, useCapacity, useMudStore, useWoodStore } from '@/store/resourceStore';
import { useMessages } from '@/i18n';
import { useLodgeStore } from '@/store/lodgeStore';
import { SaveWarning } from '@/features/saves/components/SaveWarning/SaveWarning';
import { Home, Layers, Leaf, Pause, Play, TreePine, type LucideIcon } from 'lucide-react';
import { useBeaverStore } from '@/store/beaverStore';
import { useTimeStore } from '@/store/timeStore';
import { formatGameTime } from '@/utils/gameTime';
import { AppMenu } from './AppMenu';

const logo = `${import.meta.env.BASE_URL}damn-beavers`;

interface ResourceProps {
    id: string;
    label: string;
    limit?: number;
    value: number | string;
    color: string;
    icon: LucideIcon;
}

function Resource({ id, label, value, color, limit, icon: Icon }: ResourceProps) {
    return (
        <div className="min-w-0 rounded-lg border border-line bg-panel px-1 py-1.5 min-[380px]:px-2 sm:px-3">
            <dt className="flex items-center gap-1 text-[11px] font-semibold text-muted">
                <Icon size={13} className={`hidden shrink-0 min-[360px]:block ${color}`} aria-hidden="true" />
                {label}
            </dt>
            <dd className={`break-words text-xs min-[380px]:text-sm font-bold tabular-nums sm:text-lg ${color}`}>
                <span data-testid={`${id}-count-header`}>{value}</span>
                {limit && <span className="block text-[11px] font-medium leading-tight text-muted sm:inline"> / {limit}</span>}
            </dd>
        </div>
    );
}

export function AppBar() {
    const t = useMessages();
    const berryLimit = useCapacity('berries');
    const woodLimit = useCapacity('wood');
    const mudLimit = useCapacity('mud');
    const lodges = useLodgeStore(state => state.lodges);
    const berries = useBerryStore(state => state.berries);
    const population = useBeaverStore(state => state.beavers.length);
    const mud = useMudStore(state => state.mud);
    const wood = useWoodStore(state => state.wood);
    const days = useTimeStore(state => state.days);
    const isPaused = useTimeStore(state => state.isPaused);
    const togglePause = useTimeStore(state => state.togglePause);
    const clockAction = isPaused ? t.resume : t.pause;

    return (
        <header className="sticky top-0 z-10 border-b border-line bg-inset/95 backdrop-blur">
            <SaveWarning />
            <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-2 px-3 py-2 sm:gap-x-3 sm:px-6 lg:grid-cols-[auto_auto_minmax(0,1fr)_auto] lg:gap-6 lg:py-3">
                <h1>
                    <img
                        src={`${logo}-192.webp`}
                        srcSet={`${logo}-192.webp 1x, ${logo}-384.webp 2x, ${logo}-576.webp 3x`}
                        alt="Damn Beavers"
                        width={192}
                        height={80}
                        className="h-auto w-36 max-w-full sm:w-44"
                    />
                </h1>
                <div className="flex items-center gap-2 rounded-lg border border-line bg-panel py-1 pl-2 pr-1 sm:gap-3 sm:pl-3">
                    <span className="max-w-24 text-xs font-medium text-muted tabular-nums sm:max-w-none">{formatGameTime(days, t)}</span>
                    <button
                        type="button"
                        onClick={togglePause}
                        className="grid size-8 shrink-0 place-items-center rounded-md bg-raised text-gold hover:bg-gold hover:text-gold-ink sm:size-9"
                        title={clockAction}
                        aria-label={clockAction}
                    >
                        {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
                    </button>
                </div>
                <dl className="col-span-3 row-start-2 grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-1.5 sm:gap-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
                    {(lodges > 0 || population > 0) && <Resource id="beaver" label={t.beavers} value={population} color="text-gold" icon={Home} />}
                    {wood > 0 && <Resource id="wood" limit={woodLimit} label={t.wood} value={t.formatBalance(wood)} color="text-bark" icon={TreePine} />}
                    {mud > 0 && <Resource id="mud" limit={mudLimit} label={t.mud} value={t.formatBalance(mud)} color="text-river" icon={Layers} />}
                    <Resource id="berry" limit={berryLimit} label={t.berries} value={t.formatBalance(berries)} color="text-moss" icon={Leaf} />
                </dl>
                <AppMenu />
            </div>
        </header>
    );
}
