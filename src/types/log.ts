import type { Resource } from '../utils/storage.ts';

export type LogType = 'info' | 'success' | 'warning' | 'error';

export type PurchaseItem = Resource | 'berryBush' | 'lodge' | 'workshop' | 'riverbank'
    | 'irrigation' | 'foodStore' | 'sawmill' | 'survey';

export type ActivityEvent =
    | { kind: 'purchase'; item: PurchaseItem; count: number }
    | { kind: 'arrival'; name: string; population: number }
    | { kind: 'starvation'; name: string }
    | { kind: 'surveyCompleted'; surveyors: number }
    | { kind: 'surveyFailed'; name: string; injury: number }
    | { kind: 'colonyFounded' }
    | { kind: 'calendarReset'; previousTick: number }
    | { kind: 'speedChanged'; previous: number; current: number };

export interface LogEntry {
    id: string;
    message: string;
    type: LogType;
    timestamp: number;
    tick?: number;
    event?: ActivityEvent;
}
