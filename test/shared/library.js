// What the library tests share. A hundred looks take a while to draw, so they're split over a few files that run side by side.
import '../setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scenes, styles, captions, music, voices } from '../../src/pieces.js';
import { effects } from '../../src/sound/effects.js';
import { prepare, drawFrame } from '../../src/draw/stage.js';
import { buildTimeline } from '../../src/timeline.js';
import { quickLines } from '../../src/voice/speak.js';

export const LONG = 'Nakakapagpabagabag';
export const reel = {
  id: 't',
  title: 'A title',
  handle: '@someone',
  scenes: [
    ...Object.values(scenes)
      .filter((s) => s.name !== 'photo' && s.name !== 'end')
      .map((s) => ({ type: s.name, ...s.example })),
    { type: 'line', say: `${LONG} talaga itong mahabang salita ngayon.`, show: { text: `*${LONG}* talaga`, picture: '🧾' } },
    { type: 'end', ...scenes.end.example },
  ],
};
export const pixels = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
export const different = (a, b) => {
  let n = 0;
  for (let i = 0; i < a.length; i += 4 * 97) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) > 24) n++;
  return n;
};

export function testLooks(part, of) {
  for (const [name, s] of Object.entries(styles).filter((_, i) => i % of === part))
    test(`look: ${name}`, async () => {
      assert.equal(s.name, name);
      assert.ok(s.title && s.about && s.goodFor?.length, 'needs a title, an about line and goodFor');
      assert.ok(s.music === 'none' || music[s.music], `there's no music called ${s.music}`);
      assert.ok(!s.voiceStyle || voices[s.voiceStyle], `there's no voice called ${s.voiceStyle}`);
      for (const e of Object.values(s.sounds ?? {})) assert.ok(effects[e], `there's no sound called ${e}`);
      const p = prepare({ ...reel, style: name }, buildTimeline(reel.scenes, quickLines(reel)));
      for (const sc of p.timeline.scenes) {
        const early = pixels(drawFrame(p, Math.round((sc.start + 0.04) * 30))),
          late = pixels(drawFrame(p, Math.round((sc.end - 0.1) * 30)));
        const blank = new Uint8ClampedArray(late.length).fill(late[0]);
        assert.ok(different(late, blank) > 200, `scene "${sc.type}" is empty`);
        if (sc.type === 'list') assert.ok(different(early, late) > 60, 'the list never lands');
        await new Promise((r) => setImmediate(r));
      }
      // the same frame always comes out the same, or a video would flicker
      const f = Math.round((p.timeline.scenes[1].start + 0.5) * 30),
        a = pixels(drawFrame(p, f));
      drawFrame(p, f + 20);
      assert.equal(different(a, pixels(drawFrame(p, f))), 0, 'the same frame came out different the second time');
    });
}
// the same frames with no caption on them, drawn once for all hundred
let plainReel;
const kept = new Map(),
  bare = (f) => {
    plainReel ??= prepare({ ...reel, style: 'cartolina', captions: false }, buildTimeline(reel.scenes, quickLines(reel)));
    if (!kept.has(f)) kept.set(f, pixels(drawFrame(plainReel, f)));
    return kept.get(f);
  };
export function testCaptions(part, of) {
  for (const name of Object.keys(captions).filter((_, i) => i % of === part))
    test(`captions: ${name}`, async () => {
      const p = prepare({ ...reel, style: 'cartolina', captionStyle: name }, buildTimeline(reel.scenes, quickLines(reel)));
      for (const sc of p.timeline.scenes.filter((q) => !q.repeats)) {
        const f = Math.round((sc.start + sc.words.at(-1).start + 0.15) * 30);
        assert.ok(different(pixels(drawFrame(p, f)), bare(f)) > 15, `no caption on the last word of "${sc.say}"`);
        await new Promise((r) => setImmediate(r));
      }
    });
}
