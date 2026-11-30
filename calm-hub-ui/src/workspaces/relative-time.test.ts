import { describe, expect, it } from 'vitest';
import { relativeTime } from './relative-time.js';

const now = Date.parse('2026-11-30T12:00:00Z');

describe('relativeTime', () => {
    it.each([
        ['2026-11-30T11:59:30Z', 'just now'],
        ['2026-11-30T11:55:00Z', '5 minutes ago'],
        ['2026-11-30T10:00:00Z', '2 hours ago'],
        ['2026-11-29T12:00:00Z', 'yesterday'],
        ['2026-11-20T12:00:00Z', '10 days ago'],
    ])('formats %s as %s', (iso, expected) => {
        expect(relativeTime(iso, now)).toBe(expected);
    });

    it('gives an empty string for an invalid time', () => {
        expect(relativeTime('not a time', now)).toBe('');
    });
});
