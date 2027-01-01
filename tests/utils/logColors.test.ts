import { describe, it, expect } from 'vitest';
import { getLogTypeColor } from '@/utils/logColors';

describe('logColors', () => {
    describe('getLogTypeColor', () => {
        it('returns moss for success', () => {
            expect(getLogTypeColor('success')).toBe('text-moss');
        });

        it('returns gold for warning', () => {
            expect(getLogTypeColor('warning')).toBe('text-gold');
        });

        it('returns danger color for error', () => {
            expect(getLogTypeColor('error')).toBe('text-danger');
        });

        it('returns river color for info', () => {
            expect(getLogTypeColor('info')).toBe('text-river');
        });

        it('returns river color for unknown type', () => {
            // @ts-expect-error - testing fallback for invalid types
            expect(getLogTypeColor('unknown')).toBe('text-river');
        });
    });
});
