import type { PhantomOptions, PhantomResponse, BrowserName } from './types.js';
import { getProfile, getRandomProfile, pickUserAgent } from './profiles/index.js';
import { buildHeaders } from './headers.js';
import { enforceHostnameGap, humanDelay, backoffDelay } from './timing.js';

export type { PhantomOptions, PhantomResponse, BrowserProfile, BrowserName } from './types.js';
export { chromeProfile, firefoxProfile, safariProfile } from './profiles/index.js';

/**
 * Makes a fetch request disguised as a real browser.
 *
 * @param url - The URL to request
 * @param options - PhantomOptions extending standard RequestInit
 * @returns A PhantomResponse (extends native Response)
 *
 * @example
 * ```ts
 * const res = await phantom('https://example.com');
 * const html = await res.text();
 * ```
 */
export async function phantom(
  url: string | URL,
  options: PhantomOptions = {},
): Promise<PhantomResponse> {
  const {
    profile: profileName = 'random',
    timing = true,
    retryOn429 = true,
    maxRetries = 3,
    headers: userHeaders,
    method = 'GET',
    ...restOptions
  } = options;

  // Resolve profile
  const profile =
    profileName === 'random'
      ? getRandomProfile()
      : getProfile(profileName as BrowserName);

  const userAgent = pickUserAgent(profile);
  const urlObj = new URL(url.toString());

  // Human timing: enforce minimum gap between requests to the same host
  if (timing) {
    await enforceHostnameGap(urlObj.hostname);
  }

  // Build browser-like headers
  const headers = buildHeaders(profile, userAgent, method, urlObj.toString(), userHeaders);

  // Execute request with retry logic
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        ...restOptions,
        method,
        headers,
      });

      if (response.status === 429 && retryOn429 && attempt < maxRetries) {
        const retryAfter = response.headers.get('retry-after');
        const delay = retryAfter
          ? parseFloat(retryAfter) * 1000
          : backoffDelay(attempt);
        await humanDelay(delay, delay + 500);
        continue;
      }

      return response as PhantomResponse;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await humanDelay(backoffDelay(attempt), backoffDelay(attempt) + 500);
      }
    }
  }

  throw lastError;
}

/**
 * Creates a phantom fetch instance with preset default options.
 *
 * @param defaultOptions - Default PhantomOptions applied to every request
 * @returns A configured phantom function
 *
 * @example
 * ```ts
 * const client = createPhantom({ profile: 'chrome', timing: true });
 * const res = await client('https://example.com');
 * ```
 */
export function createPhantom(defaultOptions: PhantomOptions = {}) {
  return function (url: string | URL, options: PhantomOptions = {}): Promise<PhantomResponse> {
    return phantom(url, { ...defaultOptions, ...options });
  };
}
