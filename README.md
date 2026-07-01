# phantom-fetch

A drop-in `fetch` replacement that looks like a real browser.

---

Node.js HTTP clients are trivially fingerprinted. Their headers are wrong, out of order, or missing entirely. `phantom-fetch` fixes that — it wraps native `fetch` with accurate browser profiles, realistic header ordering, and human-like timing so your requests blend in.

## Install

```bash
npm install phantom-fetch
```

Requires Node.js 18 or later (native `fetch` must be available).

## Usage

### Basic

```ts
import { phantom } from 'phantom-fetch';

const res = await phantom('https://example.com');
const html = await res.text();
```

No configuration needed. By default it picks a random browser profile and adds timing jitter between requests to the same host.

### With a specific profile

```ts
const res = await phantom('https://example.com', {
  profile: 'chrome',
});
```

### With options

```ts
const res = await phantom('https://example.com', {
  profile: 'firefox',
  timing: true,       // human-like delay between requests (default: true)
  retryOn429: true,   // auto-retry with exponential backoff (default: true)
  maxRetries: 3,      // retry limit (default: 3)
});
```

### Configured instance

```ts
import { createPhantom } from 'phantom-fetch';

const client = createPhantom({
  profile: 'safari',
  timing: true,
});

const res = await client('https://example.com/api/data');
```

### POST and other methods

```ts
const res = await phantom('https://example.com/api', {
  method: 'POST',
  profile: 'chrome',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ key: 'value' }),
});
```

All `RequestInit` options pass through to native `fetch`.

---

## Browser Profiles

### Chrome

Mimics Chrome 124 on Windows or macOS. Includes the full `sec-ch-ua` client hint header family, navigation fetch metadata (`sec-fetch-*`), and the exact header ordering Chrome uses in real navigation requests.

### Firefox

Mimics Firefox 125. Firefox omits client hint headers entirely — `phantom-fetch` replicates this. The ordering follows Gecko's actual request serialization.

### Safari

Mimics Safari 17 on macOS and iOS. Minimal header set: Safari sends fewer headers than Chromium-based browsers and does not send `sec-ch-ua` or `te`.

---

## How It Works

- **Header ordering.** Real bot-detection systems check header order, not just presence. Each profile defines headers as an ordered array matching what that browser actually sends.

- **Accurate header values.** `accept`, `accept-encoding`, and `sec-ch-ua` values are sourced from real browser traffic — not approximations.

- **Human timing.** Requests to the same hostname are paced with a minimum 800ms gap plus ±20% jitter, matching natural browsing behavior.

- **Retry with backoff.** HTTP 429 responses trigger exponential backoff (1s, 2s, 4s) and honor `retry-after` headers when present.

---

## API

### `phantom(url, options?): Promise<PhantomResponse>`

Drop-in replacement for `fetch`. Accepts all standard `RequestInit` options plus:

| Option | Type | Default | Description |
|---|---|---|---|
| `profile` | `'chrome' \| 'firefox' \| 'safari' \| 'random'` | `'random'` | Browser profile to use |
| `timing` | `boolean` | `true` | Enable human-like request pacing |
| `retryOn429` | `boolean` | `true` | Retry on HTTP 429 |
| `maxRetries` | `number` | `3` | Maximum retry attempts |

### `createPhantom(defaults?): PhantomFunction`

Returns a `phantom` function with preset defaults applied to every call.

---

## License

MIT
