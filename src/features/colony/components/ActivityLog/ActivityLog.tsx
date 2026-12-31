import { ScrollText } from 'lucide-react';
import { useLogStore } from '@/store/useLogStore';
import { getLogTypeColor } from '@/utils/logHelper';

export function ActivityLog() {
    const logs = useLogStore(state => state.logs);

    return (
        <section className="game-panel flex flex-col">
            <div className="panel-heading">
                <ScrollText size={19} aria-hidden="true" />
                <h2>Activity Log</h2>
            </div>
            <div className="flex-1 max-h-[28rem] space-y-2 overflow-y-auto rounded-lg bg-inset p-3 text-sm">
                {logs.length === 0 ? (
                    <p className="text-muted italic">No activity yet...</p>
                ) : (
                    logs.map((log) => (
                        <p key={log.id} className="grid gap-0.5 border-b border-line/60 pb-2 last:border-0 last:pb-0">
                            <span className="text-xs text-muted tabular-nums">
                                [{new Date(log.timestamp).toLocaleTimeString()}]
                            </span>
                            <span className={getLogTypeColor(log.type)}>{log.message}</span>
                        </p>
                    ))
                )}
            </div>
        </section>
    );
}
