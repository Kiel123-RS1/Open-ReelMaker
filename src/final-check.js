// The last look: the checker sees frames from the finished file and the script, and lists mistakes.
// What it can correct with words is corrected and the reel is made once more. The rest is left for a person,
// and autopilot never posts a reel with something left.
import { createCanvas } from '@napi-rs/canvas';
import path from 'node:path';
import { ffmpeg } from './ffmpeg.js';
import { FPS } from './timeline.js';
import { asker, checkPrompt, applyFixes } from './write/team.js';
import { readJson, checkScript } from './write/script.js';

const W = 340,
  H = 604,
  ACROSS = 6,
  PER = 12;
// Three frames a scene, taken from the video file itself: just after the cut, the middle, just before the next one.
export async function frameSheets(file, cuts) {
  const want = cuts.flatMap(([a, b], i) =>
      [a + Math.min(0.3, (b - a) * 0.2), (a + b) / 2, b - 0.1].map((t) => ({ scene: i + 1, t, f: Math.round(t * FPS) })),
    ),
    pick = [...new Set(want.map((w) => w.f))].sort((a, b) => a - b),
    { out } = await ffmpeg(
      [
        '-i',
        file,
        '-vf',
        `select='${pick.map((f) => `eq(n,${f})`).join('+')}',scale=${W}:${H}`,
        '-fps_mode',
        'passthrough',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgba',
        '-',
      ],
      { binary: true },
    ),
    size = W * H * 4,
    sheets = [];
  for (let i = 0; i < want.length; i += PER) {
    const part = want.slice(i, i + PER),
      rows = Math.ceil(part.length / ACROSS),
      c = createCanvas(ACROSS * (W + 8), rows * (H + 34)),
      x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#000';
    x.font = '20px sans-serif';
    part.forEach((w, k) => {
      const px = (k % ACROSS) * (W + 8),
        py = Math.floor(k / ACROSS) * (H + 34),
        at = pick.indexOf(w.f) * size;
      x.fillText(`scene ${w.scene}, ${w.t.toFixed(1)} s`, px + 4, py + 23);
      if (at + size > out.length) return;
      const d = x.createImageData(W, H);
      d.data.set(out.subarray(at, at + size));
      x.putImageData(d, px, py + 30);
    });
    sheets.push(c.toBuffer('image/jpeg', 85));
  }
  return sheets;
}

const note = (text) => ({ level: 'look', text, by: 'checker' });
async function look(reel, made, dir, ask) {
  const sheets = await frameSheets(path.join(dir, 'reel.mp4'), made.cuts);
  return readJson(await ask('checker', checkPrompt(reel, { times: made.cuts, sheets: sheets.length }), sheets));
}
/* Returns { reel, made }: the reel as it should be saved, and the finished video that goes with it.
   make(reel) makes the video again. A reel someone changed by hand is only reported on, never rewritten. */
export async function finalCheck(reel, made, dir, { settings, ask = asker(settings), make, onStep = () => {} }) {
  let log = { ...reel.team, fixed: [], left: [], checked: Date.now() };
  const finish = (r, m, left) => ({
    reel: { ...r, team: { ...log, left } },
    made: { ...m, checks: [...m.checks, ...left.map((t) => note(`The checker says: ${t}`))] },
  });
  onStep('review', 0);
  let found;
  try {
    found = await look(reel, made, dir, ask);
  } catch (e) {
    return finish(reel, made, [`it couldn't look at this one, so please watch it closely. (${e.message})`]);
  }
  const a = applyFixes(reel, found);
  if (reel.team?.byHand) return finish(reel, made, [...a.fixed, ...a.left]);
  const facts = a.facts.map((f) => note(`Check this is true: ${f}`));
  if (!a.fixed.length) return finish(a.next, { ...made, checks: [...made.checks, ...facts] }, a.left);
  // the corrections have to pass the same rules as any script
  const c = checkScript(a.next),
    next = { ...a.next, ...c.script, team: reel.team };
  if (c.problems.length) return finish(reel, made, [...a.fixed, ...a.left]);
  const redo = JSON.stringify(next.scenes) !== JSON.stringify(reel.scenes),
    again = redo ? await make(next) : { ...made, checks: [...made.checks, ...facts] };
  log = { ...log, fixed: a.fixed };
  if (!redo) return finish(next, again, a.left);
  onStep('review', 0.5);
  try {
    const b = applyFixes(next, await look(next, again, dir, ask));
    return finish(next, again, [...b.fixed, ...b.left]);
  } catch (e) {
    return finish(next, again, [...a.left, `it corrected something but couldn't look at the result. (${e.message})`]);
  }
}
