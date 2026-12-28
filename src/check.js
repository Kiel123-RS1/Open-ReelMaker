// Looks over a finished reel before anyone is asked to approve it.
// "stop" means it can't be posted like this. "look" means a person should look before posting.
import { statSync } from 'node:fs';
import { ffmpeg } from './ffmpeg.js';
import { drawFrame } from './draw/stage.js';
import { fullCaption } from './write/script.js';
import { FPS } from './timeline.js';

const loud = (a, from, to) => {
  let e = 0;
  const i0 = Math.max(0, Math.round(from)),
    i1 = Math.min(a.length, Math.round(to));
  for (let i = i0; i < i1; i++) e += a[i] * a[i];
  return Math.sqrt(e / Math.max(1, i1 - i0));
};
const flat = (c) => {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let min = 255,
    max = 0;
  for (let i = 0; i < d.length; i += 4 * 977) {
    const v = (d[i] + d[i + 1] + d[i + 2]) / 3;
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  return max - min < 12;
};

export async function checkReel(reel, p, sound, file) {
  const out = [],
    tl = p.timeline,
    add = (level, text, scene) => out.push({ level, text, ...(scene != null ? { scene } : {}) });
  // 1. No line is cut off: the voice has to finish, and be quiet, before each cut.
  for (const s of tl.scenes)
    if (s.line) {
      const spare = s.d - s.line.spokenEnd,
        tail = loud(sound.voice, (s.end - 0.03) * sound.rate, s.end * sound.rate),
        last = s.words.at(-1);
      if (spare < 0.05 || tail > 0.012) add('stop', `Scene ${s.i + 1}: the line "${s.say.slice(-30)}" runs into the cut.`, s.i);
      if (last && last.start >= s.d - 0.05) add('stop', `Scene ${s.i + 1}: the last word is outside the scene.`, s.i);
      if (s.words.length !== s.say.split(/\s+/).filter(Boolean).length)
        add('stop', `Scene ${s.i + 1}: a word is missing from the captions.`, s.i);
    }
  const end = tl.scenes.at(-1);
  if (end.line && end.d - end.line.spokenEnd < 0.8) add('stop', 'The ending is too sudden.', end.i);
  if (end.say && !/[.!?…]["”)]?$/.test(end.say)) add('look', "The last line doesn't end like a finished sentence.", end.i);
  // 2. Something is on screen in every scene, right after the cut and right before the next one.
  for (const s of tl.scenes)
    for (const t of [s.start + 0.2, s.end - 0.07]) {
      await Promise.all(Object.values(p.media).map((m) => m.ready(t - s.start)));
      if (flat(drawFrame(p, Math.round(t * FPS)))) {
        add('stop', `Scene ${s.i + 1} has an empty picture.`, s.i);
        break;
      }
    }
  // 3. Instagram's own limits for a reel sent through its API.
  const size = statSync(file).size / 1e6;
  if (tl.duration < 3) add('stop', 'Instagram needs at least 3 seconds.');
  if (tl.duration > 900) add('stop', 'Instagram takes 15 minutes at most.');
  if (size > 300) add('stop', `The file is ${Math.round(size)} MB. Instagram takes 300 MB at most.`);
  if (tl.duration > 90)
    add('look', `It runs ${Math.round(tl.duration)} seconds. Reels over 90 seconds usually reach fewer new people.`);
  const cap = fullCaption(reel);
  if ((cap.match(/#/g) ?? []).length > 30) add('stop', 'Instagram takes 30 hashtags at most.');
  if ((cap.match(/(^|\s)@/g) ?? []).length > 20) add('stop', 'Instagram takes 20 mentions at most.');
  if (!cap) add('look', 'There is no post caption yet.');
  // 4. The file itself plays from start to end, at the right length.
  try {
    const { err } = await ffmpeg(['-i', file, '-f', 'null', '-']),
      m = [...err.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].at(-1),
      played = m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
    if (/(Invalid data|Error while decoding|corrupt)/i.test(err)) add('stop', 'The video file is damaged. Make it again.');
    else if (m && Math.abs(played - tl.duration) > 0.25)
      add('stop', `The file is ${played.toFixed(1)} seconds long but should be ${tl.duration.toFixed(1)}.`);
  } catch {
    add('stop', "The video file won't play. Make it again.");
  }
  for (const f of reel.facts ?? []) add('look', `Check this is true: ${f}`);
  return out;
}
export const canPost = (checks = []) => !checks.some((c) => c.level === 'stop');
