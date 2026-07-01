/**
 * phantom-fetch examples
 *
 * Run with: npx ts-node --esm examples/basic.ts
 * Or compile first: npm run build && node dist/examples/basic.js
 */

import { phantom, createPhantom } from '../src/index.js';

async function main() {
  // --- Basic usage ---
  // Picks a random browser profile and adds human-like timing automatically
  console.log('--- Basic request ---');
  const res = await phantom('https://httpbin.org/headers');
  const data = await res.json() as { headers: Record<string, string> };
  console.log('Status:', res.status);
  console.log('Headers sent:');
  for (const [k, v] of Object.entries(data.headers)) {
    console.log(`  ${k}: ${v}`);
  }

  // --- Specific browser profile ---
  console.log('\n--- Chrome profile ---');
  const chromeRes = await phantom('https://httpbin.org/user-agent', { profile: 'chrome' });
  const ua = await chromeRes.json() as { 'user-agent': string };
  console.log('User-Agent:', ua['user-agent']);

  // --- Configured instance ---
  console.log('\n--- Configured instance ---');
  const firefoxClient = createPhantom({ profile: 'firefox', timing: true });
  const ffRes = await firefoxClient('https://httpbin.org/get');
  console.log('Firefox request status:', ffRes.status);

  // --- POST request ---
  console.log('\n--- POST request ---');
  const postRes = await phantom('https://httpbin.org/post', {
    method: 'POST',
    profile: 'safari',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ hello: 'world' }),
  });
  console.log('POST status:', postRes.status);
}

main().catch(console.error);
