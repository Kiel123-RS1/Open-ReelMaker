// Runs over every piece in the library, so a new file is tested without writing a test for it.
import './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { scenes, styles, captions, music, characters, languages, drawings } from '../src/pieces.js';
import { effects } from '../src/sound/effects.js';
import { musicTrack } from '../src/sound/mix.js';
import { prepare, drawFrame } from '../src/draw/stage.js';
import { buildTimeline } from '../src/timeline.js';
import { quickLines } from '../src/voice/speak.js';
import * as K from '../src/draw/kit.js';
import { checkScript } from '../src/write/script.js';

const LONG = 'Nakakapagpabagabag';
const reel = {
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
const pixels = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
const different = (a, b) => {
  let n = 0;
  for (let i = 0; i < a.length; i += 4 * 97) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) > 24) n++;
  return n;
};

for (const [name, s] of Object.entries(styles))
  test(`look: ${name}`, async () => {
    assert.equal(s.name, name);
    assert.ok(s.title && s.about && s.goodFor?.length, 'needs a title, an about line and goodFor');
    assert.ok(s.music === 'none' || music[s.music], `there's no music called ${s.music}`);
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
for (const name of Object.keys(captions))
  test(`captions: ${name}`, async () => {
    const p = prepare({ ...reel, style: 'cartolina', captionStyle: name }, buildTimeline(reel.scenes, quickLines(reel))),
      without = prepare({ ...reel, style: 'cartolina', captions: false }, buildTimeline(reel.scenes, quickLines(reel)));
    for (const sc of p.timeline.scenes.filter((q) => !q.repeats)) {
      const f = Math.round((sc.start + sc.words.at(-1).start + 0.15) * 30);
      assert.ok(
        different(pixels(drawFrame(p, f)), pixels(drawFrame(without, f))) > 15,
        `no caption on the last word of "${sc.say}"`,
      );
      await new Promise((r) => setImmediate(r));
    }
  });
for (const [name, m] of Object.entries(music))
  test(`music: ${name}`, () => {
    assert.equal(m.name, name);
    const t = musicTrack(name, 4);
    let top = 0,
      bad = 0;
    for (const v of t.L) {
      top = Math.max(top, Math.abs(v));
      if (!Number.isFinite(v)) bad++;
    }
    assert.equal(bad, 0);
    assert.ok(top > 0.01, 'it is silent');
  });
for (const [name, s] of Object.entries(scenes))
  test(`scene: ${name}`, () => {
    const { problems } = checkScript({ title: 'x', scenes: [{ type: name, ...s.example }] }, { needHook: false });
    assert.deepEqual(problems, []);
    assert.ok(s.blocks(s.example.show).filter(Boolean).length);
  });
for (const [name, l] of Object.entries(languages))
  test(`language: ${name}`, () => {
    assert.ok(l.voices[l.defaultVoice]);
    const w = 'Hello, 3 cats cost ₱1,250.50!'.split(' ').filter(Boolean),
      out = l.sounds(w);
    assert.equal(out.length, w.length);
    assert.ok(out.every((q) => q.length));
  });
test('every character can be shown and talk', () => {
  for (const c of Object.values(characters)) {
    assert.ok(c.title && c.about);
    const p = prepare({ ...reel, style: 'toon', cast: [c.name] }, buildTimeline(reel.scenes, quickLines(reel)));
    drawFrame(p, 30);
  }
});
test('every font has its licence', () => {
  const all = readFileSync('fonts/OFL.txt', 'utf8') + readFileSync('fonts/APACHE-2.0.txt', 'utf8');
  for (const f of readdirSync('fonts').filter((q) => q.endsWith('.ttf')))
    assert.ok(all.includes(`(${f})`), `${f} isn't in fonts/OFL.txt or fonts/APACHE-2.0.txt`);
});

for (const [name, d] of Object.entries(drawings))
  test(`drawing: ${name}`, () => {
    assert.equal(d.name, name);
    assert.ok(d.title && d.about);
    K.loadFonts();
    const px = pixels(K.pictogram(name, 400));
    let ink = 0,
      edge = 0;
    for (let i = 3; i < px.length; i += 4) {
      if (px[i] > 40) ink++;
      const n = (i - 3) / 4;
      if (px[i] > 40 && (n % 400 < 3 || n % 400 > 396 || n < 1200 || n > 400 * 397)) edge++;
    }
    assert.ok(ink > 8000, 'there is hardly anything there');
    assert.equal(edge, 0, 'it touches the edge, so it will look cut off');
    assert.equal(
      checkScript({ title: 'x', scenes: [{ type: 'hook', say: 'Hi.', show: { text: 'Hi', picture: name } }] }).script.scenes[0]
        .show.picture,
      name,
    );
  });
test('every sample script is fine', () => {
  for (const f of readdirSync('samples').filter((q) => q.endsWith('.json')))
    assert.deepEqual(checkScript(JSON.parse(readFileSync(`samples/${f}`, 'utf8'))).problems, [], f);
});
