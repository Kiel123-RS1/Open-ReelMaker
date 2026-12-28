import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';

// Settings, the voice and the Instagram key live here, outside the project folder,
// so they can never be committed by accident.
export const HOME = process.env.OPEN_REELMAKER_HOME ?? path.join(os.homedir(), '.open-reelmaker');
export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const REELS = process.env.OPEN_REELMAKER_REELS ?? path.join(ROOT, 'reels');

export const readJson = (f, other = null) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return other;
  }
};
// Written to a side file and then swapped in, so a power cut never leaves half a file.
export function writeJson(f, v, mode = 0o644) {
  mkdirSync(path.dirname(f), { recursive: true });
  const t = `${f}.${process.pid}.tmp`;
  writeFileSync(t, JSON.stringify(v, null, 2) + '\n', { mode });
  renameSync(t, f);
}
