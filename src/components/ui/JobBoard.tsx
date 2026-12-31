import { useMemo } from 'react';
import { Briefcase } from 'lucide-react';
import { useBeaverStore } from '@/store/useBeaverStore';
import { WOOD_GNAWER_PRODUCTION_PER_TICK, TICKS_PER_DAY } from '@/config/game';


interface JobButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant: 'assign' | 'unassign';
}

function JobButton({ variant, className, children, ...props }: JobButtonProps) {
    const baseClasses = "flex-1 whitespace-nowrap px-2 py-1 text-xs rounded disabled:opacity-30 disabled:cursor-not-allowed";
    const variantClasses = variant === 'assign'
        ? "bg-green-900/40 text-green-200 hover:bg-green-800/60"
        : "bg-red-900/40 text-red-200 hover:bg-red-800/60";

    return (
        <button className={`${baseClasses} ${variantClasses} ${className || ''}`} {...props}>
            {children}
        </button>
    );
}

export function JobBoard() {
    const beavers = useBeaverStore((state) => state.beavers);
    const assignJob = useBeaverStore((state) => state.assignJob);
    const unassignJob = useBeaverStore((state) => state.unassignJob);

    const { unemployedCount, woodGnawerCount } = useMemo(() => {
        return beavers.reduce(
            (acc, b) => {
                if (!b.job) acc.unemployedCount++;
                else if (b.job === 'woodGnawer') acc.woodGnawerCount++;
                return acc;
            },
            { unemployedCount: 0, woodGnawerCount: 0 }
        );
    }, [beavers]);

    const handleAssign = (job: string, count: number) => {
        if (count === -1) { // All
            assignJob(job, unemployedCount);
        } else {
            assignJob(job, count);
        }
    };

    const handleUnassign = (job: string, count: number) => {
        if (count === -1) { // All
            unassignJob(job, woodGnawerCount);
        } else {
            unassignJob(job, count);
        }
    };

    return (
        <section className="bg-gray-900/60 border border-gray-700 rounded-xl p-6 shadow-md">
            <div className="flex items-center gap-2 mb-6 text-blue-400">
                <Briefcase size={20} />
                <h2 className="text-sm font-bold uppercase tracking-widest">Job Board</h2>
            </div>

            <div className="flex justify-between items-center mb-4 text-sm text-gray-400">
                <span>Unemployed Beavers:</span>
                <span className="text-white font-bold">{unemployedCount}</span>
            </div>

            <div className="space-y-4">
                {/* Wood Gnawer Row */}
                <div role="group" aria-label="Wood Gnawer" className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="flex justify-between items-center mb-2">
                        <div>
                            <span className="font-bold text-white block">Wood Gnawer</span>
                            <span className="text-xs text-gray-300">
                                +{(woodGnawerCount * WOOD_GNAWER_PRODUCTION_PER_TICK * TICKS_PER_DAY).toFixed(2)} Wood / day
                            </span>
                        </div>
                        <span className="text-xl font-mono text-white">{woodGnawerCount}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3">
                        <div className="flex flex-auto gap-1">
                            {[
                                { count: -1, label: '-All', disabled: woodGnawerCount === 0, title: 'Unassign All' },
                                { count: 5, label: '-5', disabled: woodGnawerCount < 5 },
                                { count: 1, label: '-', disabled: woodGnawerCount === 0 },
                            ].map(({ count, label, disabled, title }) => (
                                <JobButton
                                    key={`unassign-${count}`}
                                    variant="unassign"
                                    aria-label={`Unassign ${count === -1 ? 'all' : count} Wood Gnawer${count === 1 ? '' : 's'}`}
                                    onClick={() => handleUnassign('woodGnawer', count)}
                                    disabled={disabled}
                                    title={title}
                                >
                                    {label}
                                </JobButton>
                            ))}
                        </div>

                        <div className="flex flex-auto gap-1">
                            {[
                                { count: 1, label: '+', disabled: unemployedCount === 0 },
                                { count: 5, label: '+5', disabled: unemployedCount < 5 },
                                { count: -1, label: '+All', disabled: unemployedCount === 0, title: 'Assign All' },
                            ].map(({ count, label, disabled, title }) => (
                                <JobButton
                                    key={`assign-${count}`}
                                    variant="assign"
                                    aria-label={`Assign ${count === -1 ? 'all' : count} Wood Gnawer${count === 1 ? '' : 's'}`}
                                    onClick={() => handleAssign('woodGnawer', count)}
                                    disabled={disabled}
                                    title={title}
                                >
                                    {label}
                                </JobButton>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
