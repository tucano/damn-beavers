import type { LogType } from "@/types/log";


export const getLogTypeColor = (type: LogType) => {
    switch (type) {
        case 'success':
            return 'text-moss';
        case 'warning':
            return 'text-gold';
        case 'error':
            return 'text-danger';
        case 'info':
        default:
            return 'text-river';
    }
};
