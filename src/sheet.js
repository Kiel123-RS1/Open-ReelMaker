// One picture that shows a look with every kind of scene. Handy while drawing a new one.
import { readFileSync } from 'node:fs';
import { prepare, drawFrame } from './draw/stage.js';
import { buildTimeline } from './timeline.js';
import { quickLines } from './voice/speak.js';
import { styles, captions } from './pieces.js';
import * as K from './draw/kit.js';

export async function sheet(name, { captions: cap } = {}) {
  if (!styles[name] && !captions[name])
    throw new Error(`There is no look called "${name}". Try: ${Object.keys(styles).join(', ')}`);
  const sample = JSON.parse(readFileSync(new URL('./web/sheet.json', import.meta.url), 'utf8')),
    reel = { ...sample, ...(styles[name] ? { style: name, captionStyle: cap } : { style: 'cartolina', captionStyle: name }) };
  const p = prepare(reel, buildTimeline(reel.scenes, quickLines(reel))),
    scenes = p.timeline.scenes,
    w = 270,
    h = 480,
    at = [0.04, 0.45, 0.94],
    out = K.make(scenes.length * w, at.length * h),
    x = out.getContext('2d');
  scenes.forEach((s, i) =>
    at.forEach((f, j) => x.drawImage(drawFrame(p, Math.round((s.start + s.d * f) * 30)), i * w, j * h, w, h)),
  );
  return out.encode('png');
}
