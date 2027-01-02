import { useMessages } from '@/i18n';
import { Panel } from '@/components/common/Panel/Panel';
import { useProjectStore } from '@/store/projectStore';
import { woodPerTick } from '@/utils/economy';
import { Briefcase } from 'lucide-react';
import { useBeaverStore } from '@/store/beaverStore';
import { jobIds, type JobId } from '@/types/beaver';
import { irrigationBonusPerTick } from '@/utils/food';
import { useBerryBushStore } from '@/store/berryBushStore';
import { DEFAULT_GAME_CONFIG, SCIENCE_PER_TICK, SURVEY_WORK, TICKS_PER_DAY } from '@/config/game';
import { canWork } from '@/utils/beaverHealth';
import { useCapacity, useMudStore, useWoodStore } from '@/store/resourceStore';
import { irrigationCapacity, irrigationConstruction, mudDigging } from '@/utils/jobResources';

const { MUD_DIGGER_WOOD_PER_DAY, IRRIGATION_WOOD_PER_BUSH, IRRIGATION_MUD_PER_BUSH } = DEFAULT_GAME_CONFIG;

interface JobButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant: 'assign' | 'unassign';
}

function JobButton({ variant, ...props }: JobButtonProps) {
    const baseClasses = "flex-1 whitespace-nowrap min-h-8 px-2 text-xs font-semibold rounded-md disabled:opacity-60 disabled:cursor-not-allowed";
    const variantClasses = variant === 'assign'
        ? "bg-moss/10 text-moss enabled:hover:bg-moss/20"
        : "bg-danger/10 text-danger enabled:hover:bg-danger/20";

    return (
        <button type="button" className={`${baseClasses} ${variantClasses}`} {...props} />
    );
}

export function JobBoard() {
    const t = useMessages();
    const rate = useProjectStore(woodPerTick);
    const beavers = useBeaverStore((state) => state.beavers);
    const assignJob = useBeaverStore((state) => state.assignJob);
    const unassignJob = useBeaverStore((state) => state.unassignJob);

    const workshop = useProjectStore(state => state.workshop);
    const surveying = useProjectStore(state => state.survey !== null && state.survey < SURVEY_WORK);
    const surveyed = useProjectStore(state => state.survey === SURVEY_WORK);
    const irrigation = useProjectStore(state => state.irrigation);
    const installed = useProjectStore(state => state.irrigatedBushes);
    const bushes = useBerryBushStore(state => state.berryBushes);
    const wood = useWoodStore(state => state.wood);
    const mud = useMudStore(state => state.mud);
    const mudSpace = useCapacity('mud') - mud;
    const assignedByJob: Record<JobId, number> = {
        woodGnawer: 0, mudDigger: 0, surveyor: 0, researcher: 0, irrigator: 0,
    };
    const workingByJob = { ...assignedByJob };
    let availableBeavers = 0;
    let resting = 0;
    for (const beaver of beavers) {
        const { job } = beaver;
        if (job) assignedByJob[job]++;
        if (!canWork(beaver)) resting++;
        else if (job) workingByJob[job]++;
        else availableBeavers++;
    }

    const availableWood = wood + workingByJob.woodGnawer * rate;
    const digging = mudDigging(workshop ? workingByJob.mudDigger : 0, availableWood, mudSpace);
    const irrigationTarget = irrigationCapacity(bushes, workingByJob.irrigator);
    const pending = Math.max(0, irrigationTarget - installed);
    const canBuild = irrigationConstruction(pending, availableWood - digging.wood, mud + digging.mud);
    const jobs = {
        woodGnawer: { resource: t.wood, production: rate, locked: false },
        mudDigger: { resource: t.mud, production: 0, locked: !workshop },
        surveyor: { resource: t.surveyPercent, production: 100 / SURVEY_WORK, locked: !surveying },
        researcher: { resource: t.science, production: SCIENCE_PER_TICK, locked: !surveyed },
        irrigator: { resource: t.berries, production: 0, locked: !irrigation },
    } satisfies Record<JobId, { resource: string; production: number; locked: boolean }>;

    return (
        <Panel panelId="job-board" title={t.jobs} icon={Briefcase}>
            <div className="flex justify-between items-center mb-4 text-sm text-muted">
                <span>{t.idle}</span>
                <span className="text-ink font-bold">{availableBeavers}</span>
            </div>
            {resting > 0 && <p className="mb-4 text-xs text-muted">{t.beaversResting(resting)}</p>}
            <div className="space-y-4">
                {jobIds.map(id => {
                    const { resource, production, locked } = jobs[id];
                    const label = t.jobsById[id][0];
                    const assigned = assignedByJob[id];
                    const workers = workingByJob[id];
                    // Allow a stranded worker to leave a job if its unlock record was damaged.
                    if (locked && !assigned) return null;
                    const output = id === 'irrigator'
                        ? irrigationBonusPerTick(bushes, Math.min(installed, irrigationTarget))
                        : id === 'mudDigger' ? digging.mud : workers * production;
                    return (
                        <div key={id} role="group" aria-label={label} className="bg-raised rounded-lg p-4 border border-line">
                            <div className="flex justify-between items-center mb-2">
                                <div>
                                    <span className="font-bold text-ink block">{label}</span>
                                    <span className="text-xs text-muted">
                                        +{t.formatRate(locked ? 0 : output * TICKS_PER_DAY)} {resource} / {t.day}
                                    </span>
                                </div>
                                <span className="text-xl tabular-nums text-ink">{assigned}</span>
                            </div>
                            {id === 'mudDigger' && !locked && (
                                <div className="text-xs text-muted">
                                    <p>{t.diggingCost(t.formatRate(MUD_DIGGER_WOOD_PER_DAY))}</p>
                                    {workers > 0 && digging.mud === 0 && (
                                        <p>{mudSpace <= 0 ? t.fullStorage : t.diggingNeedsWood}</p>
                                    )}
                                </div>
                            )}
                            {id === 'irrigator' && !locked && (
                                <div className="text-xs text-muted">
                                    <p>{t.irrigationInstalled(Math.min(installed, bushes), bushes)}</p>
                                    <p>{t.irrigationBuildCost(IRRIGATION_WOOD_PER_BUSH, IRRIGATION_MUD_PER_BUSH)}</p>
                                    {pending > 0 && <p>{canBuild ? t.irrigationBuilding(pending) : t.irrigationNeedsMaterials}</p>}
                                </div>
                            )}
                            <div className="flex flex-wrap gap-2 mt-3">
                                {(['unassign', 'assign'] as const).map(variant => {
                                    const adding = variant === 'assign';
                                    const available = adding ? availableBeavers : assigned;
                                    const change = adding ? assignJob : unassignJob;
                                    const verb = adding ? t.assign : t.unassign;
                                    return (
                                        <div key={variant} className="flex flex-auto gap-1">
                                            {(adding ? [1, 5, 'all'] as const : ['all', 5, 1] as const).map(count => {
                                                const amount = count === 'all' ? available : count;
                                                return (
                                                    <JobButton key={count} variant={variant}
                                                        aria-label={t.jobAction(verb, count, t.jobsById[id][count === 1 ? 0 : 1])}
                                                        onClick={() => change(id, amount)}
                                                        disabled={(adding && locked) || !amount || amount > available}
                                                        title={count === 'all' ? verb + ' ' + t.all : undefined}>
                                                        {adding ? '+' : '-'}{count === 1 ? '' : count === 'all' ? t.all : count}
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
        </Panel>
    );
}
