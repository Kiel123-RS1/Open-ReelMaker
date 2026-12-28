// The weekly run: writes and makes a week of reels for one channel, one per posting day.
import { channel as getChannel, saveChannel, reels, reel as getReel, newReel, saveReel, settings, reelDir } from './store.js';
import { writeScripts } from './write/writers.js';
import { teamOn, teamScripts } from './write/team.js';
import { choose, settled } from './write/pick.js';
import { finalCheck } from './final-check.js';
import { makeReel } from './make.js';
import { nextSlots, HOUR } from './times.js';
import { autopilot } from './approve.js';
import { listMedia } from './media.js';

const BUSY = ['ready', 'scheduled', 'making', 'draft', 'posting', 'unsure', 'posted'];
export const takenSlots = (channelId) =>
  reels()
    .filter((r) => r.channel === channelId && r.slot && BUSY.includes(r.state))
    .map((r) => r.slot);

// Settles how each reel looks and sounds. What the person chose wins, then what the writer picked for it, and no two in a run look the same.
export const giveLooks = (scripts, ch, recent = [], want = {}, idea = '') =>
  choose(scripts, { channel: ch, media: listMedia(), recent, fixed: settled(ch, want, idea) }).map((s, i) =>
    // the team's voice director has already set the pace for the voice it chose
    scripts[i].team && scripts[i].voiceStyle ? { ...s, voiceStyle: scripts[i].voiceStyle } : s,
  );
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

export async function writeFor(ch, { count = 1, idea = '', ...want } = {}, ask, onStep) {
  const mine = reels().filter((r) => r.channel === ch.id),
    past = mine.map((r) => r.title),
    request = {
      count,
      idea,
      channel: ch,
      ...want, // style, captionStyle, voiceStyle, music: whatever the person chose for this one
      recent: mine.map((r) => r.style),
      past,
      ideas: idea ? [] : ch.ideas.slice(0, count),
      media: listMedia(),
    };
  const own = settings(),
    got = !ask && teamOn(own) ? await teamScripts(request, own, { onStep }) : await writeScripts(request, own, ask);
  return { got, used: request.ideas, recent: request.recent };
}
const unique = (list) => [...new Map(list.map((g) => [g.script.title.toLowerCase(), g])).values()];
export async function makeOne(id, onStep = () => {}) {
  let r = saveReel({ ...getReel(id), state: 'making', error: null, approval: null, waits: null });
  try {
    const dir = reelDir(id),
      own = settings();
    let made = await makeReel(r, dir, onStep);
    // a reel the team wrote is looked over by the team's checker before a person sees it
    if (r.team && teamOn(own)) {
      saveReel({ ...getReel(id), made });
      const c = await finalCheck(r, made, dir, { settings: own, make: (next) => makeReel(next, dir, onStep), onStep });
      made = c.made;
      const { scenes, caption, hashtags, facts, team, sayAs } = c.reel;
      saveReel({ ...getReel(id), scenes, caption, hashtags, facts, team, ...(sayAs ? { sayAs } : {}) });
    }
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
  let { got, used, recent } = await writeFor(ch, { count }, ask, onStep),
    good = unique(got.filter((g) => !g.problems.length)),
    bad = got.filter((g) => g.problems.length);
  // Ask again for whatever is missing, once.
  if (good.length < count) {
    const more = await writeFor(
      { ...ch, ideas: ch.ideas.filter((i) => !used.includes(i)) },
      { count: count - good.length },
      ask,
      onStep,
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
