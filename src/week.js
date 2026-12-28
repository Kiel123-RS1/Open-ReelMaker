// The weekly run: writes and makes a week of reels for one channel, one per posting day.
import { channel as getChannel, saveChannel, reels, reel as getReel, newReel, saveReel, settings, reelDir } from './store.js';
import { styles, captions } from './pieces.js';
import { writeScripts } from './write/writers.js';
import { makeReel } from './make.js';
import { nextSlots, HOUR } from './times.js';
import { autopilot } from './approve.js';
import { listMedia } from './media.js';

const BUSY = ['ready', 'scheduled', 'making', 'draft', 'posting', 'unsure', 'posted'];
export const takenSlots = (channelId) =>
  reels()
    .filter((r) => r.channel === channelId && r.slot && BUSY.includes(r.state))
    .map((r) => r.slot);

// Spreads looks and captions over the week so no two reels in a run look the same.
export function giveLooks(scripts, ch, recent = []) {
  const media = listMedia(),
    pool = (ch.styles.length ? ch.styles.filter((s) => styles[s]) : Object.keys(styles)).filter(
      (s) => !styles[s].needsMedia || media.length,
    );
  const used = new Map(),
    last = new Map(recent.map((s, i) => [s, i + 1])); // looks not seen for longest come first
  const spare = () =>
    [...pool].sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0) || (last.get(a) ?? 0) - (last.get(b) ?? 0))[0];
  const caps = ch.captionStyles.filter((c) => captions[c]);
  return scripts.map((s, i) => {
    let style = pool.includes(s.style) && !used.has(s.style) ? s.style : spare();
    used.set(style, (used.get(style) ?? 0) + 1);
    return {
      ...s,
      style,
      ...(ch.voiceStyle ? { voiceStyle: ch.voiceStyle } : {}),
      ...(caps.length ? { captionStyle: caps[i % caps.length] } : {}),
    };
  });
}
export const fromChannel = (ch) => ({
  channel: ch.id,
  handle: ch.handle,
  language: ch.language,
  ...(ch.voice ? { voice: ch.voice } : {}),
  ...(ch.second ? { voice2: ch.second } : {}),
  ...(ch.voiceStyle ? { voiceStyle: ch.voiceStyle } : {}),
  ...(ch.cast.length ? { cast: ch.cast } : {}),
  ...(ch.music ? { music: ch.music } : {}),
});

export async function writeFor(ch, { count = 1, idea = '', style = '' } = {}, ask) {
  const mine = reels().filter((r) => r.channel === ch.id),
    past = mine.map((r) => r.title),
    request = {
      count,
      idea,
      channel: { ...ch, ...(style ? { styles: [style] } : {}) },
      past,
      ideas: idea ? [] : ch.ideas.slice(0, count),
      media: listMedia(),
    };
  const got = await writeScripts(request, settings(), ask);
  return { got, used: request.ideas, recent: mine.map((r) => r.style) };
}
const unique = (list) => [...new Map(list.map((g) => [g.script.title.toLowerCase(), g])).values()];
export async function makeOne(id, onStep = () => {}) {
  let r = saveReel({ ...getReel(id), state: 'making', error: null, approval: null, waits: null });
  try {
    const made = await makeReel(r, reelDir(id), onStep);
    r = saveReel({ ...getReel(id), made, state: 'ready' });
  } catch (e) {
    r = saveReel({ ...getReel(id), state: 'draft', error: e.message });
  }
  return r;
}
export async function runWeek(channelId, onStep = () => {}, ask) {
  let ch = getChannel(channelId);
  if (!ch) throw new Error('That channel is gone.');
  const count = Math.min(14, Math.max(1, ch.perRun)),
    batch = Date.now(),
    now = Date.now();
  onStep('writing', 0, count);
  let { got, used, recent } = await writeFor(ch, { count }, ask),
    good = unique(got.filter((g) => !g.problems.length)),
    bad = got.filter((g) => g.problems.length);
  // Ask again for whatever is missing, once.
  if (good.length < count) {
    const more = await writeFor(
      { ...ch, ideas: ch.ideas.filter((i) => !used.includes(i)) },
      { count: count - good.length },
      ask,
    ).catch(() => null);
    if (more) good = unique([...good, ...more.got.filter((g) => !g.problems.length)]);
  }
  const slots = nextSlots(ch.times, count, now + (ch.autopilot.on ? ch.autopilot.hold : 1) * HOUR, takenSlots(ch.id));
  const kept = giveLooks(
    good.slice(0, count).map((g) => g.script),
    ch,
    recent,
  ).map((s, i) => newReel({ ...fromChannel(ch), ...s, batch, ...(slots[i] ? { slot: slots[i] } : {}) }));
  if (kept.length < count)
    for (const b of bad.slice(0, count - kept.length)) newReel({ ...fromChannel(ch), ...b.script, batch, problems: b.problems }); // kept as drafts, so nothing is lost
  if (used.length) {
    ch = getChannel(channelId);
    saveChannel({ id: ch.id, ideas: ch.ideas.filter((i) => !used.includes(i)) });
  }
  const done = [];
  for (const [i, k] of kept.entries()) {
    onStep('making', i, kept.length, k.title);
    const r = await makeOne(k.id, (s, v) => onStep(s, i + v, kept.length, k.title));
    done.push(r.state === 'ready' && getChannel(channelId)?.autopilot.on ? autopilot(r.id) : r);
  }
  return { asked: count, made: done.filter((r) => r.made).length, reels: done.map((r) => r.id) };
}
