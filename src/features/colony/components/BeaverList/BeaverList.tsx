import { useMessages } from '@/i18n';
import { Panel } from '@/components/common/Panel/Panel';
import { Users } from 'lucide-react';
import { useBeaverStore } from '@/store/beaverStore';
import { formatBeaverAge } from '@/utils/gameTime';
import { beaverStamina, canWork } from '@/utils/beaverHealth';

export function BeaverList() {
    const t = useMessages();
    const { beavers } = useBeaverStore();

    return (
        <Panel panelId="your-beavers" title={t.colony} icon={Users}>
            <div className="max-h-[25rem] space-y-2 overflow-y-auto">
                {beavers.length === 0 ? (
                    <p className="text-muted text-sm italic">{t.emptyColony}</p>
                ) : (
                    beavers.map((beaver, index) => (
                        <div
                            key={`${beaver.name}-${index}`}
                            data-testid={`beaver-item-${index}`}
                            className="bg-inset rounded-lg p-3 border border-line"
                        >
                            <div className="flex flex-wrap gap-x-2 justify-between items-center">
                                <span className="font-bold text-ink">{beaver.name}</span>
                                <span className="text-xs text-muted">{t.age(formatBeaverAge(beaver.age, t))}</span>
                            </div>
                            <p className="text-xs text-muted mb-2">
                                {beaver.job ? t.jobsById[beaver.job][0] : t.unemployed}
                                {!canWork(beaver) && <> · {t.resting}</>}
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
                                <span className="text-[10px] text-muted uppercase font-bold">{t.health}</span>
                                <span className="text-[10px] text-muted tabular-nums">{t.formatPercent(beaver.health)}</span>
                            </div>
                            <p className="mt-1 text-[10px] text-muted">{t.stamina(beaverStamina(beaver))}</p>
                        </div>
                    ))
                )}
            </div>
        </Panel>
    );
}
