export type BrowserName = 'chrome' | 'firefox' | 'safari';

export interface BrowserProfile {
  name: BrowserName;
  userAgents: string[];
  headers: [string, string][];
  http2Settings?: Record<string, number>;
  tlsFingerprint?: string;
}

export interface PhantomOptions extends RequestInit {
  /** Browser profile to use. Defaults to random. */
  profile?: BrowserName | 'random';
  /** Enable human-like timing delays between requests. Default true. */
  timing?: boolean;
  /** Automatically retry on HTTP 429. Default true. */
  retryOn429?: boolean;
  /** Maximum number of retries on 429. Default 3. */
  maxRetries?: number;
}

export interface PhantomResponse extends Response {}
