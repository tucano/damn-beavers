import { useMessages } from '@/i18n';
import { Panel } from '@/components/common/Panel/Panel';
import { ScrollText } from 'lucide-react';
import { useLogStore } from '@/store/logStore';
import { formatActivity } from '@/utils/activityLog';
import { dayAtTick, formatGameTime } from '@/utils/gameTime';
import { getLogTypeColor } from '@/utils/logColors';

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
                            <span className="flex flex-wrap gap-x-2 text-xs text-muted tabular-nums">
                                {log.tick !== undefined && <span>{formatGameTime(dayAtTick(log.tick), t)}</span>}
                                <time dateTime={new Date(log.timestamp).toISOString()}>
                                    {new Date(log.timestamp).toLocaleString(t.locale)}
                                </time>
                            </span>
                            <span className={getLogTypeColor(log.type)}>
                                {log.event ? formatActivity(log.event, t) : t.log(log.message)}
                            </span>
                        </p>
                    ))
                )}
            </div>
        </Panel>
    );
}
