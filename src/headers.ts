import type { BrowserProfile } from './types.js';

/**
 * Builds a final headers map for a request by merging profile headers with any
 * user-supplied headers. Profile headers establish ordering and realistic values;
 * user-supplied headers take precedence on conflicts and are appended at the end.
 */
export function buildHeaders(
  profile: BrowserProfile,
  userAgent: string,
  method: string,
  _url: string,
  userHeaders?: HeadersInit,
): Record<string, string> {
  // Normalize user-supplied headers to a plain map (lowercase keys)
  const userMap = normalizeHeaders(userHeaders);

  // Start with user-agent (always first in real browsers)
  const result: Record<string, string> = {};
  result['user-agent'] = userAgent;

  // Add profile headers in their prescribed order, skipping any the user overrides
  for (const [name, value] of profile.headers) {
    const lower = name.toLowerCase();
    if (!(lower in userMap)) {
      result[lower] = value;
    }
  }

  // Append user headers (they win over profile defaults)
  for (const [name, value] of Object.entries(userMap)) {
    const lower = name.toLowerCase();
    if (lower !== 'user-agent') {
      result[lower] = value;
    }
  }

  // For non-GET/HEAD requests, remove navigation-specific headers
  if (!['GET', 'HEAD'].includes(method.toUpperCase())) {
    delete result['sec-fetch-user'];
    delete result['upgrade-insecure-requests'];
  }

  return result;
}

function normalizeHeaders(init?: HeadersInit): Record<string, string> {
  const out: Record<string, string> = {};
  if (!init) return out;

  if (init instanceof Headers) {
    init.forEach((value, key) => {
      out[key.toLowerCase()] = value;
    });
  } else if (Array.isArray(init)) {
    for (const [key, value] of init) {
      out[key.toLowerCase()] = value;
    }
  } else {
    for (const [key, value] of Object.entries(init)) {
      out[key.toLowerCase()] = value;
    }
  }

  return out;
}
