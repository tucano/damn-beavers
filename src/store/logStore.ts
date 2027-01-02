import { saveStorage } from '@/saves/saveStorage';
import { formatActivity, retainActivity } from '@/utils/activityLog';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ActivityEvent, LogEntry, LogType } from '../types/log';
import { useTimeStore } from './timeStore';

interface LogState {
    logs: LogEntry[];
    addLog: (message: string, type?: LogType, activity?: { tick: number; event: ActivityEvent }) => void;
    reset: () => void;
}

export const useLogStore = create<LogState>()(
    persist(
        (set) => ({
            logs: [],
            addLog: (message, type = 'info', activity) =>
                set((state) => ({
                    logs: retainActivity([
                        {
                            ...activity,
                            id: crypto.randomUUID(),
                            message,
                            type,
                            timestamp: Date.now(),
                        },
                        ...state.logs,
                    ]),
                })),
            reset: () => set({ logs: [] }),
        }),
        {
            name: 'log-storage',
            storage: saveStorage<LogState>(),
        }
    )
);

export function logActivity(event: ActivityEvent, type: LogType = 'success', tick = useTimeStore.getState().ticks) {
    useLogStore.getState().addLog(formatActivity(event), type, { event, tick });
}
