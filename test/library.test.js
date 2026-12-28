// Runs over every piece in the library, so a new file is tested without writing a test for it.
import './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { scenes, styles, captions, voices, music, characters, languages, drawings } from '../src/pieces.js';
import { musicTrack } from '../src/sound/mix.js';
import { prepare, drawFrame } from '../src/draw/stage.js';
import { buildTimeline } from '../src/timeline.js';
import { quickLines } from '../src/voice/speak.js';
import * as K from '../src/draw/kit.js';
import { checkScript } from '../src/write/script.js';
import { reel, pixels } from './shared/library.js';

test('there are a hundred looks, a hundred caption styles and a hundred voices', () => {
  for (const [what, set] of Object.entries({ looks: styles, captions, voices })) {
    assert.ok(Object.keys(set).length >= 100, what);
    for (const k of ['title', 'about']) {
      const all = Object.values(set).map((p) => p[k] ?? p.name);
      assert.equal(new Set(all).size, all.length, `two ${what} have the same ${k}`);
    }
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
