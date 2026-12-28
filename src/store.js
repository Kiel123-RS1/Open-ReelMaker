// Everything the app remembers. Reels sit in the reels folder, one folder each.
// Channels and settings sit in the home folder, and Instagram keys in a file only this user can read.
import { existsSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { HOME, REELS, readJson, writeJson } from './home.js';

const at = (n) => path.join(HOME, n);
const newId = () => randomBytes(4).toString('hex');

export const DEFAULT_SETTINGS = { writer: 'claude', stopped: false };
export const settings = () => ({ ...DEFAULT_SETTINGS, ...readJson(at('settings.json'), {}) });
export const saveSettings = (change) => {
  const s = { ...settings(), ...change };
  writeJson(at('settings.json'), s, 0o600);
  return s;
};

// A channel is one Instagram account and how its reels should be: who for, which looks, when.
export const NEW_CHANNEL = {
  name: '',
  handle: '',
  about: '',
  audience: '',
  voiceNotes: '',
  language: 'en',
  voiceStyle: '', // how it's read: a file in voices/. Empty lets each look use the voice that suits it
  voice: '',
  second: '',
  cast: [],
  styles: [],
  captionStyles: [],
  music: '',
  ideas: [],
  perRun: 7, // reels made in one weekly run
  times: ['18:00', '18:00', '18:00', '18:00', '18:00', '18:00', '18:00'], // Sunday first; '' means no post that day
  weekly: { on: false, day: 0, time: '09:00', last: 0 },
  autopilot: { on: false, hold: 12, since: 0 },
  aiLabel: true, // tells Instagram the reel was made with AI
  account: null, // { id, username } once connected; without it the channel only practises
};
export const channels = () =>
  Object.values(readJson(at('channels.json'), {})).map((c) => ({ ...structuredClone(NEW_CHANNEL), ...c }));
export const channel = (id) => channels().find((c) => c.id === id) ?? null;
export function saveChannel(change) {
  const all = readJson(at('channels.json'), {}),
    id = change.id && all[change.id] ? change.id : newId();
  all[id] = { ...structuredClone(NEW_CHANNEL), ...all[id], ...change, id };
  writeJson(at('channels.json'), all, 0o600);
  return all[id];
}
export function removeChannel(id) {
  const all = readJson(at('channels.json'), {});
  delete all[id];
  writeJson(at('channels.json'), all, 0o600);
  saveKey(id, null);
}

// Instagram keys. Nothing outside src/post reads these, and they are never sent to the page in the browser.
export const key = (id) => readJson(at('keys.json'), {})[id] ?? null;
export function saveKey(id, k) {
  const all = readJson(at('keys.json'), {});
  if (k) all[id] = k;
  else delete all[id];
  writeJson(at('keys.json'), all, 0o600);
}

const okId = (id) => /^[a-z0-9-]{4,60}$/.test(String(id));
export const reelDir = (id) => {
  if (!okId(id)) throw new Error('There is no reel with that name.');
  return path.join(REELS, id);
};
export const reel = (id) => (okId(id) ? readJson(path.join(reelDir(id), 'reel.json')) : null);
export const reels = () =>
  existsSync(REELS)
    ? readdirSync(REELS)
        .map(reel)
        .filter(Boolean)
        .sort((a, b) => (a.slot ?? a.created) - (b.slot ?? b.created))
    : [];
export function saveReel(r) {
  mkdirSync(reelDir(r.id), { recursive: true });
  writeJson(path.join(reelDir(r.id), 'reel.json'), r);
  return r;
}
export const changeReel = (id, change) => {
  const r = reel(id);
  if (!r) throw new Error('That reel is gone.');
  return saveReel({ ...r, ...change });
};
export function newReel(parts) {
  const slug = String(parts.title ?? 'reel')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
    .replace(/-$/, '');
  return saveReel({ state: 'draft', created: Date.now(), ...parts, id: `${slug || 'reel'}-${newId()}` });
}
export const removeReel = (id) => rmSync(reelDir(id), { recursive: true, force: true });
