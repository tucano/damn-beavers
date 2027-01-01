import { MAX_LOG_ENTRIES } from '@/config/runtime';
import { saveStorage } from '@/saves/saveStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LogEntry, LogType } from '../types/log';

interface LogState {
    logs: LogEntry[];
    addLog: (message: string, type?: LogType) => void;
    reset: () => void;
}

export const useLogStore = create<LogState>()(
    persist(
        (set) => ({
            logs: [],
            addLog: (message, type = 'info') =>
                set((state) => ({
                    logs: [
                        {
                            id: crypto.randomUUID(),
                            message,
                            type,
                            timestamp: Date.now(),
                        },
                        ...state.logs,
                    ].slice(0, MAX_LOG_ENTRIES),
                })),
            reset: () => set({ logs: [] }),
        }),
        {
            name: 'log-storage',
            storage: saveStorage<LogState>(),
        }
    )
);
