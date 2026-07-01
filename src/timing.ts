/**
 * Human-like timing utilities.
 * Real browsers don't fire requests instantly back-to-back — there's always
 * a perceptible gap from rendering, JS execution, and actual user behavior.
 */

/** Minimum milliseconds between requests to the same hostname */
const MIN_INTERVAL_MS = 800;

/** Tracks the timestamp of the last request per hostname */
const lastRequestTime = new Map<string, number>();

/**
 * Returns a promise that resolves after a random delay between min and max ms.
 */
export function humanDelay(min: number, max: number): Promise<void> {
  const delay = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, Math.round(delay)));
}

/**
 * Adds ±20% random jitter to a base value.
 */
export function jitter(base: number): number {
  const factor = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
  return Math.round(base * factor);
}

/**
 * Enforces a minimum gap between requests to the same hostname.
 * If the last request was too recent, waits out the difference.
 */
export async function enforceHostnameGap(hostname: string): Promise<void> {
  const last = lastRequestTime.get(hostname);
  if (last !== undefined) {
    const elapsed = Date.now() - last;
    if (elapsed < MIN_INTERVAL_MS) {
      const wait = jitter(MIN_INTERVAL_MS - elapsed);
      await humanDelay(wait, wait + 200);
    }
  }
  lastRequestTime.set(hostname, Date.now());
}

/**
 * Returns the number of milliseconds for exponential backoff.
 * attempt is 0-indexed: 0 → 1s, 1 → 2s, 2 → 4s, etc.
 */
export function backoffDelay(attempt: number): number {
  return jitter(1000 * Math.pow(2, attempt));
}
