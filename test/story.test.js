// People, places, pens, voices, and the /open-reelmaker command.
import './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { styles, voices, languages } from '../src/pieces.js';
import { places } from '../src/draw/places.js';
import { people, FEELINGS, ACTIONS, between } from '../src/draw/people.js';
import { things } from '../src/draw/things.js';
import { readPerson } from '../scenes/shot.js';
import { prepare, drawFrame } from '../src/draw/stage.js';
import { buildTimeline } from '../src/timeline.js';
import { quickLines, voiceFor } from '../src/voice/speak.js';
import { shape } from '../src/voice/tone.js';
import { checkScript } from '../src/write/script.js';
import { buildPrompt } from '../src/write/prompt.js';
import { understand, shortName } from '../src/find.js';
import { commands, written } from '../src/commands.js';

const pixels = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
const different = (a, b) => {
  let n = 0;
  for (let i = 0; i < a.length; i += 4 * 97) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) > 24) n++;
  return n;
};
const film = (style, scenes) => {
  const reel = { id: 't', title: 'x', style, scenes, captions: false };
  return prepare(reel, buildTimeline(scenes, quickLines(reel)));
};
const shot = (show, say = 'Something small happens and then it changes everything.') => ({ type: 'shot', say, show });

for (const name of Object.keys(places))
  test(`place: ${name}`, async () => {
    assert.ok(places[name].about && places[name].spots.length === 3);
    for (const time of ['day', 'night']) {
      const s = { place: name, who: ['boy calm stands'], time, weather: 'rain', frame: 'wide' };
      const p = film('kwento', [shot(s)]),
        a = pixels(drawFrame(p, 12)),
        b = pixels(drawFrame(p, 50));
      assert.ok(different(a, new Uint8ClampedArray(a.length).fill(a[0])) > 400, 'nearly empty');
      assert.ok(different(a, b) > 40, 'nothing in it moves');
      await new Promise((r) => setImmediate(r));
    }
  });
for (const s of Object.values(styles).filter((q) => q.story))
  test(`story look: ${s.name} tells people apart and shows them change`, async () => {
    const say = 'He waited there for a long time, and then somebody finally came home.',
      base = { place: 'kitchen', who: ['lola sad sits'], frame: 'medium', when: 'somebody' };
    const stay = film(s.name, [shot(base, say)]),
      change = film(s.name, [shot({ ...base, then: ['lola laughing stands waves'] }, say)]),
      word = change.timeline.scenes[0].words.find((w) => w.text === 'somebody').start;
    const f = (t) => Math.round(t * 30);
    assert.ok(
      different(pixels(drawFrame(stay, f(word - 0.4))), pixels(drawFrame(change, f(word - 0.4)))) < 8,
      'they change too early',
    );
    assert.ok(
      different(pixels(drawFrame(stay, f(word + 0.9))), pixels(drawFrame(change, f(word + 0.9)))) > 60,
      "they don't change on the word",
    );
    await new Promise((r) => setImmediate(r));
  });
test('a story shot works in a look that has no story drawing of its own', () => {
  for (const s of ['zine', 'chalk', 'toon', 'receipt'])
    assert.ok(
      different(
        pixels(drawFrame(film(s, [shot({ place: 'field', who: ['girl happy waves'] })]), 40)),
        new Uint8ClampedArray(1080 * 1920 * 4),
      ) > 400,
    );
});
test('every person, feeling, action and thing can be drawn', async () => {
  const P = Object.keys(people),
    F = Object.keys(FEELINGS),
    A = Object.keys(ACTIONS),
    T = Object.keys(things);
  for (let i = 0; i < Math.max(P.length, F.length, A.length, T.length); i++) {
    const line = `${P[i % P.length]} ${F[i % F.length]} ${A[i % A.length]} ${T[i % T.length]}`,
      who = readPerson(line);
    assert.equal(who.name, P[i % P.length], line);
    assert.equal(who.feeling, F[i % F.length], line);
    assert.ok(who.doing.includes(A[i % A.length]), line);
    assert.equal(who.thing, T[i % T.length], line);
    drawFrame(film('kwento', [shot({ place: 'street', who: [line] })]), 30);
    await new Promise((r) => setImmediate(r));
  }
});
test('moving from one pose to another starts and ends where it should', () => {
  const a = readPerson('boy sad sits'),
    b = readPerson('boy happy stands waves');
  assert.equal(between(a, b, -1).sit, 1);
  assert.ok(Math.abs(between(a, b, 3).sit) < 0.001);
  assert.ok(Math.abs(between(a, b, 3).R[0] - ACTIONS.waves.R[0]) < 1);
  for (let t = 0; t < 1; t += 0.02)
    assert.ok(
      Object.values(between(a, b, t))
        .flat()
        .every(Number.isFinite),
    );
});
test('a shot with something it cannot draw is sent back with the choices', () => {
  const bad = (show) => checkScript({ title: 'x', scenes: [shot(show)] }).problems.join(' ');
  assert.match(bad({ place: 'moon', who: ['boy'] }), /place can't be "moon".*jeep/);
  assert.match(bad({ place: 'jeep', who: ['a dragon'] }), /doesn't name anyone/);
  assert.equal(bad({ place: 'Jeep', who: ['Boy, sad, sits'] }), '');
});

for (const [name, v] of Object.entries(voices))
  test(`voice: ${name}`, () => {
    assert.equal(v.name, name);
    assert.ok(v.title && v.about && v.goodFor.length);
    for (const l of Object.keys(languages)) assert.ok(v.blend[l], `no voice for ${l}`);
    // a line keeps its words in order, inside the sound, whatever is done to it
    const rate = 24000,
      audio = new Float32Array(rate * 3),
      words = ['One,', 'two.', 'Three'].map((text, i) => ({ text, start: i + 0.1, end: i + 0.7 }));
    for (const w of words) for (let i = w.start * rate; i < w.end * rate; i++) audio[Math.floor(i)] = Math.sin(i * 0.05) * 0.4;
    const r = shape({ audio, words }, rate, v);
    let last = 0;
    for (const w of r.words) {
      assert.ok(w.start >= last && w.end > w.start && w.end <= r.audio.length / rate + 0.01);
      const mid = Math.floor(((w.start + w.end) / 2) * rate);
      assert.ok(
        r.audio.slice(mid - 200, mid + 200).some((q) => Math.abs(q) > 0.05),
        `"${w.text}" is not where it says it is`,
      );
      last = w.end;
    }
    assert.ok(r.audio.every((q) => Number.isFinite(q) && Math.abs(q) <= 1));
    if (v.pause)
      assert.ok(r.words[1].start * (v.pitch ?? 1) > words[1].start + v.pause * 0.5 * (v.pitch ?? 1), 'no breath after the comma');
  });
test('a picked voice wins over the one the look would use', () => {
  const look = styles.kwento;
  assert.equal(voiceFor({}, look, 0).way.name, look.voiceStyle);
  assert.equal(voiceFor({ voiceStyle: 'hyped' }, look, 0).way.name, 'hyped');
  assert.equal(voiceFor({ voice: 'michael' }, look, 0).way, null);
  assert.deepEqual(
    [
      voiceFor({ voiceStyle: 'hyped', voice: 'michael' }, look, 0).way.name,
      voiceFor({ voiceStyle: 'hyped', voice: 'michael' }, look, 0).voice,
    ],
    ['hyped', 'am_michael'],
  );
  for (const s of Object.values(styles)) if (s.voiceStyle) assert.ok(voices[s.voiceStyle], s.name);
});
test('the writer is told about voices, people and places', () => {
  const p = buildPrompt({ idea: 'a bedtime story', channel: { styles: ['kwento'] } });
  for (const w of ['bedtime', 'storyteller', ...Object.keys(places), ...Object.keys(people)]) assert.ok(p.includes(w), w);
  assert.ok(!buildPrompt({ channel: { voiceStyle: 'calm' } }).includes('VOICES'));
});

test('what people type after /open-reelmaker: is understood', () => {
  const is = (typed, look, topic = '', voice) =>
    assert.deepEqual(understand(typed), { look, ...(voice ? { voice } : {}), topic }, typed);
  is('clay, why ice floats, whisper', 'clay', 'why ice floats', 'whisper');
  is('cartoon', 'toon');
  is('[cartoon]', 'toon');
  is(' Cartoon ', 'toon');
  is('food how to cook rice', 'recipe', 'how to cook rice');
  is('podcast style about quitting your job', 'podcast', 'quitting your job');
  is('animation in the storyteller voice about a lost dog', 'kwento', 'a lost dog', 'storyteller');
  is('8-bit', 'pixel');
  is('home video: my first bike', 'vhs', 'my first bike');
  for (const t of ['', 'hologram', 'why my food is cold']) assert.equal(understand(t).look, null, t);
  assert.ok(understand('horror').near.includes('shadow-puppets'));
  for (const s of Object.values(styles)) {
    assert.equal(understand(shortName(s)).look, s.name);
    assert.match(shortName(s), /^[a-z0-9-]+$/);
  }
  const all = Object.values(styles).flatMap((s) => s.aka);
  assert.equal(new Set(all).size, all.length, 'two looks share a name');
});
test('the command files match the looks (run: node src/commands.js)', () => assert.deepEqual(written(), commands()));
test('the command is spelled with its colon, and never posts', () => {
  const t = readFileSync('.claude/skills/open-reelmaker/SKILL.md', 'utf8');
  assert.match(t, /^name: "open-reelmaker:"$/m);
  assert.match(t, /Never post, approve or schedule/);
});
