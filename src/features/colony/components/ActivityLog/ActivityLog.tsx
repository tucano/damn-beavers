import { useMessages } from '@/i18n';
import { Panel } from '@/components/common/Panel/Panel';
import { ScrollText } from 'lucide-react';
import { useLogStore } from '@/store/useLogStore';
import { getLogTypeColor } from '@/utils/logHelper';

export function ActivityLog() {
    const t = useMessages();
    const logs = useLogStore(state => state.logs);

    return (
        <Panel panelId="activity-log" title={t.activity} icon={ScrollText}>
            <div role="region" aria-label={t.messages} tabIndex={0} className="max-h-[28rem] space-y-2 overflow-y-auto rounded-lg bg-inset p-3 text-sm">
                {logs.length === 0 ? (
                    <p className="text-muted italic">{t.noActivity}</p>
                ) : (
                    logs.map((log) => (
                        <p key={log.id} className="grid gap-0.5 border-b border-line/60 pb-2 last:border-0 last:pb-0">
                            <span className="text-xs text-muted tabular-nums">
                                [{new Date(log.timestamp).toLocaleTimeString(t.locale)}]
                            </span>
                            <span className={getLogTypeColor(log.type)}>{t.log(log.message)}</span>
                        </p>
                    ))
                )}
            </div>
        </Panel>
    );
}
