export { chromeProfile } from './chrome.js';
export { firefoxProfile } from './firefox.js';
export { safariProfile } from './safari.js';

import { chromeProfile } from './chrome.js';
import { firefoxProfile } from './firefox.js';
import { safariProfile } from './safari.js';
import type { BrowserProfile, BrowserName } from '../types.js';

const profiles: Record<BrowserName, BrowserProfile> = {
  chrome: chromeProfile,
  firefox: firefoxProfile,
  safari: safariProfile,
};

const profileList: BrowserProfile[] = [chromeProfile, firefoxProfile, safariProfile];

export function getProfile(name: BrowserName): BrowserProfile {
  return profiles[name];
}

export function getRandomProfile(): BrowserProfile {
  return profileList[Math.floor(Math.random() * profileList.length)];
}

export function pickUserAgent(profile: BrowserProfile): string {
  return profile.userAgents[Math.floor(Math.random() * profile.userAgents.length)];
}
