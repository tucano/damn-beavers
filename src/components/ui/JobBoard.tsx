import { useProjectStore, woodPerTick } from '@/store/useProjectStore';
import { Briefcase } from 'lucide-react';
import { useBeaverStore } from '@/store/useBeaverStore';
import { irrigationBonus } from '@/utils/berryYield';
import { useBerryFieldStore } from '@/store/useBerryFieldStore';
import { SCIENCE_PER_TICK, SURVEY_WORK, MUD_PER_TICK, TICKS_PER_DAY } from '@/config/game';


interface JobButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant: 'assign' | 'unassign';
}

function JobButton({ variant, className, children, ...props }: JobButtonProps) {
    const baseClasses = "flex-1 whitespace-nowrap min-h-8 px-2 text-xs font-semibold rounded-md disabled:opacity-60 disabled:cursor-not-allowed";
    const variantClasses = variant === 'assign'
        ? "bg-moss/10 text-moss enabled:hover:bg-moss/20"
        : "bg-danger/10 text-danger enabled:hover:bg-danger/20";

    return (
        <button className={`${baseClasses} ${variantClasses} ${className || ''}`} {...props}>
            {children}
        </button>
    );
}

export function JobBoard() {
    const rate = useProjectStore(woodPerTick);
    const beavers = useBeaverStore((state) => state.beavers);
    const assignJob = useBeaverStore((state) => state.assignJob);
    const unassignJob = useBeaverStore((state) => state.unassignJob);

    const workshop = useProjectStore(state => state.workshop);
    const unemployed = beavers.filter(b => !b.job).length;
    const surveying = useProjectStore(state => state.survey !== null && state.survey < SURVEY_WORK);
    const surveyed = useProjectStore(state => state.survey === SURVEY_WORK);
    const irrigation = useProjectStore(state => state.irrigation);
    const fields = useBerryFieldStore(state => state.berryFields);
    const jobs = [
        { id: 'woodGnawer', label: 'Wood Gnawer', resource: 'Wood', production: rate },
        { id: 'mudDigger', label: 'Mud Digger', resource: 'Mud', production: MUD_PER_TICK, locked: !workshop },
        { id: 'surveyor', label: 'Surveyor', resource: '% survey', production: 100 / SURVEY_WORK, locked: !surveying },
        { id: 'researcher', label: 'Researcher', resource: 'Science', production: SCIENCE_PER_TICK, locked: !surveyed },
        { id: 'irrigator', label: 'Irrigator', resource: 'Berries', production: 0, locked: !irrigation },
    ];

    return (
        <section className="game-panel">
            <div className="panel-heading">
                <Briefcase size={19} aria-hidden="true" />
                <h2>Job Board</h2>
            </div>
            <div className="flex justify-between items-center mb-4 text-sm text-muted">
                <span>Unemployed Beavers:</span>
                <span className="text-ink font-bold">{unemployed}</span>
            </div>
            <div className="space-y-4">
                {jobs.map(({ id, label, resource, production, locked }) => {
                    const workers = beavers.filter(b => b.job === id).length;
                    // Allow a stranded worker to leave a job if its unlock record was damaged.
                    if (locked && !workers) return null;
                    const output = id === 'irrigator' ? irrigationBonus(fields, workers) : workers * production;
                    return (
                        <div key={id} role="group" aria-label={label} className="bg-raised rounded-lg p-4 border border-line">
                            <div className="flex justify-between items-center mb-2">
                                <div>
                                    <span className="font-bold text-ink block">{label}</span>
                                    <span className="text-xs text-muted">
                                        +{(locked ? 0 : output * TICKS_PER_DAY).toFixed(2)} {resource} / day
                                    </span>
                                </div>
                                <span className="text-xl tabular-nums text-ink">{workers}</span>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-3">
                                {(['unassign', 'assign'] as const).map(variant => {
                                    const adding = variant === 'assign';
                                    const available = adding ? unemployed : workers;
                                    const change = adding ? assignJob : unassignJob;
                                    const verb = adding ? 'Assign' : 'Unassign';
                                    return (
                                        <div key={variant} className="flex flex-auto gap-1">
                                            {(adding ? [1, 5, 'all'] : ['all', 5, 1]).map(count => {
                                                const amount = count === 'all' ? available : Number(count);
                                                return (
                                                    <JobButton key={count} variant={variant}
                                                        aria-label={`${verb} ${count} ${label}${count === 1 ? '' : 's'}`}
                                                        onClick={() => change(id, amount)}
                                                        disabled={(adding && locked) || !amount || amount > available}
                                                        title={count === 'all' ? verb + ' All' : undefined}>
                                                        {adding ? '+' : '-'}{count === 1 ? '' : count === 'all' ? 'All' : count}
                                                    </JobButton>
                                                );
                                            })}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
