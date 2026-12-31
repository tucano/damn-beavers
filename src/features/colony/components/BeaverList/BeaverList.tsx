import { isJob, jobNames } from '@/types/beaver';
import { formatPercent } from '@/utils/numberHelper';
import { Users } from 'lucide-react';
import { useBeaverStore } from '@/store/useBeaverStore';
import { formatBeaverAge } from '@/utils/gameTimeHelper';

export function BeaverList() {
    const { beavers } = useBeaverStore();

    return (
        <section className="game-panel">
            <div className="panel-heading">
                <Users size={19} aria-hidden="true" />
                <h2>Your Beavers</h2>
            </div>
            <div className="max-h-[25rem] space-y-2 overflow-y-auto">
                {beavers.length === 0 ? (
                    <p className="text-muted text-sm italic">No beavers in your colony yet.</p>
                ) : (
                    beavers.map((beaver, index) => (
                        <div
                            key={`${beaver.name}-${index}`}
                            data-testid={`beaver-item-${index}`}
                            className="bg-inset rounded-lg p-3 border border-line"
                        >
                            <div className="flex flex-wrap gap-x-2 justify-between items-center">
                                <span className="font-bold text-ink">{beaver.name}</span>
                                <span className="text-xs text-muted">Age: {formatBeaverAge(beaver.age)}</span>
                            </div>
                            <p className="text-xs text-muted mb-2">
                                {isJob(beaver.job) ? jobNames[beaver.job] : 'Unemployed'}
                            </p>
                            <div className="w-full bg-line rounded-full h-1.5 overflow-hidden">
                                <div
                                    data-testid={`beaver-health-bar-${index}`}
                                    className={`h-full transition-all duration-500 ${beaver.health > 50 ? 'bg-moss' : beaver.health > 20 ? 'bg-gold' : 'bg-danger'
                                        }`}
                                    style={{ width: `${beaver.health}%` }}
                                />
                            </div>
                            <div className="flex justify-between mt-1">
                                <span className="text-[10px] text-muted uppercase font-bold">Health</span>
                                <span className="text-[10px] text-muted tabular-nums">{formatPercent(beaver.health)}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
}
