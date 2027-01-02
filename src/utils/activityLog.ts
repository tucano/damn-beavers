import { MAX_LOG_ENTRIES } from '@/config/runtime';
import { en } from '@/i18n/en';
import type { ActivityEvent, LogEntry } from '@/types/log';
import { dayAtTick, formatGameTime } from './gameTime';

export function formatActivity(event: ActivityEvent, t = en): string {
    switch (event.kind) {
        case 'purchase': return t.purchases[event.item](event.count);
        case 'arrival': return t.arrivalLog(event.name, event.population);
        case 'starvation': return t.starvationLog(event.name);
        case 'surveyCompleted': return t.surveyLog(event.surveyors);
        case 'surveyFailed': return t.surveyFailedLog(event.name, event.injury);
        case 'colonyFounded': return t.colonyFoundedLog;
        case 'calendarReset': return t.calendarResetLog(formatGameTime(dayAtTick(event.previousTick), t));
        case 'speedChanged': return t.speedLog(event.previous, event.current);
    }
}

export function retainActivity(logs: LogEntry[]): LogEntry[] {
    // Keep the full purchase history alongside the most recent colony events.
    let recent = 0;
    return logs.filter(log => log.event?.kind === 'purchase' || recent++ < MAX_LOG_ENTRIES);
}
