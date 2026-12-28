// The approve step. An approval is a seal over exactly what was looked at: this video file, this cover,
// this caption, this account and this time. Change any of them and the seal no longer fits,
// so nothing goes out that wasn't approved.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { reel as getReel, saveReel, channel as getChannel, reelDir } from './store.js';
import { fingerprint } from './make.js';
import { fullCaption } from './write/script.js';
import { canPost } from './check.js';
import { HOUR } from './times.js';

export const covers = (r, ch) => ({
  video: r.made?.fingerprint ?? null,
  cover: r.made?.coverAt ?? null,
  caption: fullCaption(r),
  account: ch.account?.id ?? 'practice',
  aiLabel: ch.aiLabel !== false,
  time: r.slot,
});
export const seal = (r, ch) =>
  createHash('sha256')
    .update(JSON.stringify(covers(r, ch)))
    .digest('hex');

export function approve(id, { by = 'you', time, saw } = {}) {
  const r = getReel(id),
    ch = r && getChannel(r.channel);
  if (!r) throw new Error('That reel is gone.');
  if (!ch) throw new Error('Pick a channel for this reel first.');
  if (!['ready', 'missed', 'failed', 'scheduled'].includes(r.state)) throw new Error("This reel isn't finished yet.");
  if (!canPost(r.made?.checks)) throw new Error('This reel has a problem that has to be fixed first.');
  if (fingerprint(path.join(reelDir(id), 'reel.mp4')) !== r.made.fingerprint)
    throw new Error('The video file was changed after it was made. Make it again, then look at it.');
  if (saw && saw !== r.made.fingerprint)
    throw new Error('This reel was made again while you were watching. Watch the new one first.');
  if (time != null) r.slot = Math.round(time);
  if (!(r.slot > Date.now() - 60000)) throw new Error("Pick a time that hasn't passed yet.");
  return saveReel({
    ...r,
    state: 'scheduled',
    error: null,
    post: null,
    approval: { by, at: Date.now(), seal: seal(r, ch), account: ch.account?.username ?? null },
  });
}
export function takeBack(id, state = 'ready', error = null) {
  const r = getReel(id);
  if (!r) throw new Error('That reel is gone.');
  if (['posting', 'posted', 'unsure'].includes(r.state)) throw new Error('This reel is already going out.');
  return saveReel({ ...r, state, error, approval: null });
}

// Is what's in the folder right now still exactly what was approved?
export function stillApproved(r, ch) {
  if (!r.approval) return 'It was never approved.';
  if (seal(r, ch) !== r.approval.seal) return 'Something changed after you approved it. Look at it again.';
  try {
    if (fingerprint(path.join(reelDir(r.id), 'reel.mp4')) !== r.made.fingerprint)
      return 'The video file changed after you approved it. Look at it again.';
  } catch {
    return 'The video file is missing. Make it again.';
  }
  return null;
}

// Autopilot approves for you, but only clean reels, and never sooner than the hold time,
// so there is always a window to look and stop one.
export function autopilotSays(r, ch) {
  if (!ch.autopilot?.on) return 'Autopilot is off.';
  const why =
    (r.made?.checks ?? []).find((c) => c.level === 'stop') ??
    (r.facts?.length ? { text: 'It has facts for you to check.' } : null) ??
    (r.made?.checks ?? []).find((c) => c.level === 'look');
  return why ? why.text : null;
}
export function autopilot(id, now = Date.now()) {
  const r = getReel(id),
    ch = getChannel(r.channel),
    no = autopilotSays(r, ch);
  if (no) return saveReel({ ...r, waits: no });
  const earliest = now + (ch.autopilot.hold ?? 12) * HOUR;
  return approve(id, { by: 'autopilot', time: Math.max(r.slot ?? 0, earliest) });
}
