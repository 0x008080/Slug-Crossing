// Small wrappers around localStorage. Storage can be unavailable (some private modes,
// sandboxed iframes), so reads fall back to a default and failed writes are ignored.

const PREFIX = 'slug-crossing.';

export function loadNumber(key: string, fallback = 0): number {
    try {
        const value = Number(localStorage.getItem(PREFIX + key));
        return Number.isFinite(value) ? value : fallback;
    } catch {
        return fallback;
    }
}

export function saveNumber(key: string, value: number) {
    try {
        localStorage.setItem(PREFIX + key, String(value));
    } catch {
        // Not saved: the value still applies for this visit.
    }
}

/** Records a finished run's score. Returns the best score and whether this run set it. */
export function recordScore(score: number) {
    const previous = loadNumber('best');
    const isNewBest = score > previous;
    if (isNewBest) saveNumber('best', score);
    return { best: Math.max(score, previous), isNewBest };
}

export function bestScore() {
    return loadNumber('best');
}
