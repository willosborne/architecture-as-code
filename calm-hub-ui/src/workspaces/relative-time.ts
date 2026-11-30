const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86_400_000],
    ['hour', 3_600_000],
    ['minute', 60_000],
];

/** "2 hours ago", "yesterday". An invalid time gives an empty string. */
export function relativeTime(iso: string, now: number = Date.now()): string {
    const time = Date.parse(iso);
    if (Number.isNaN(time)) {
        return '';
    }
    const elapsed = time - now;
    const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    for (const [unit, ms] of UNITS) {
        if (Math.abs(elapsed) >= ms) {
            return format.format(Math.round(elapsed / ms), unit);
        }
    }
    return 'just now';
}
