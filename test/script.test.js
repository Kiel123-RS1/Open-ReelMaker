import './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkScript, readJson, fullCaption } from '../src/write/script.js';
import { buildPrompt } from '../src/write/prompt.js';
import { writeScripts } from '../src/write/writers.js';
import { buildTimeline, captionChunks, whenSaid, timeBlocks } from '../src/timeline.js';
import { quickLines, guessWords } from '../src/voice/speak.js';
import { nextSlots, lastDue, weeklyDue } from '../src/times.js';
import { giveLooks } from '../src/week.js';
import { scenes, styles } from '../src/pieces.js';

const ok = {
  title: 'T',
  style: 'toon',
  scenes: [
    { type: 'hook', say: 'One thing.', show: { text: 'One *thing*' } },
    { type: 'end', say: 'Done.', show: { text: 'Done' } },
  ],
  caption: 'c',
  hashtags: ['a b', '#x'],
  facts: [],
};
test('a good script passes', () => {
  const c = checkScript(ok);
  assert.deepEqual(c.problems, []);
  assert.equal(c.script.style, 'toon');
  assert.deepEqual(c.script.hashtags, ['#ab', '#x']);
  assert.equal(fullCaption(c.script), 'c\n\n#ab #x');
});
test("sums that don't add up are caught", () => {
  const s = (rows, total) =>
    checkScript({ title: 'x', scenes: [{ type: 'sum', say: 'Maths.', show: { rows, total } }] }, { needHook: false }).problems
      .length;
  assert.equal(
    s(
      [
        ['1 coffee', '₱150'],
        ['Days', 'x 22'],
      ],
      ['Month', '₱3,300'],
    ),
    0,
  );
  assert.equal(
    s(
      [
        ['1 coffee', '₱150'],
        ['Days', 'x 22'],
      ],
      ['Month', '₱3,000'],
    ),
    1,
  );
  assert.equal(
    s(
      [
        ['Pay', '₱500'],
        ['Fee', '- ₱50'],
      ],
      ['Left', '₱450'],
    ),
    0,
  );
});
test('answers with words or code fences around them can be read', () => {
  assert.deepEqual(readJson('Sure!\n```json\n{"a":"}","b":[1]}\n```\nBye {'), { a: '}', b: [1] });
  assert.throws(() => readJson('{"a":'), /cut off/);
  assert.throws(() => readJson('no'), /no script/i);
});
test('the writer is told about every scene, and the looks that suit the subject', () => {
  const p = buildPrompt({ count: 7, media: ['a.jpg'], idea: 'home cooking on a budget' });
  for (const k of Object.keys(scenes)) assert.ok(p.includes(`- "${k}"`), k);
  const offered = Object.keys(styles).filter((k) => p.includes(`- "${k}"`));
  assert.ok(offered.length >= 21 && offered.length < 40);
  for (const k of ['recipe', 'jam-jar', 'cook-along']) assert.ok(offered.includes(k), k);
  assert.ok(!buildPrompt({}).includes('- "footage"'));
});
test('a script with mistakes is sent back once', async () => {
  const asked = [];
  const bad = { ...ok, scenes: [{ type: 'hook', say: 'Hi.', show: { text: 'x'.repeat(80) } }] };
  const [r] = await writeScripts({}, {}, async (p) => {
    asked.push(p);
    return JSON.stringify(asked.length === 1 ? bad : ok);
  });
  assert.equal(asked.length, 2);
  assert.match(asked[1], /80 letters/);
  assert.deepEqual(r.problems, []);
});
test('scenes touch each other and every word stays inside its scene', () => {
  const tl = buildTimeline(ok.scenes, quickLines(ok));
  tl.scenes.forEach((s, i) => {
    if (i) assert.equal(s.start, tl.scenes[i - 1].end);
    for (const w of s.words) assert.ok(w.start >= 0 && w.end <= s.d);
    assert.ok(s.d - s.line.spokenEnd >= 0.1);
  });
  assert.ok(tl.scenes.at(-1).d - tl.scenes.at(-1).line.spokenEnd > 1.2);
});
test('captions keep every word, in order', () => {
  const say = 'This is a rather long sentence, with a comma, and it goes on until the very end.',
    [s] = buildTimeline([{ type: 'line', say, show: {} }], quickLines({ scenes: [{ say }] })).scenes;
  assert.equal(
    captionChunks(s)
      .flatMap((c) => c.words.map((w) => w.text))
      .join(' '),
    say,
  );
});
test('things land on the word that names them', () => {
  const words = 'Write down the deadline, the number of revisions, and the price.'
    .split(' ')
    .map((text, i) => ({ text, start: i, end: i + 1 }));
  assert.equal(whenSaid('Revisions', words).i, 7);
  assert.equal(whenSaid('*Price*', words).i, 10);
});
test('recordings get their words timed around the pauses', () => {
  const rate = 1000,
    a = new Float32Array(3000);
  a.fill(0.2, 200, 900);
  a.fill(0.2, 2000, 2800);
  const w = guessWords('one two three four', a, rate);
  assert.equal(w.length, 4);
  assert.ok(w[0].start < 0.3);
  assert.ok(w[3].end > 2.6);
  assert.ok(w.every((q, i) => !i || q.start >= w[i - 1].start));
});
test('posting times skip empty days and taken times', () => {
  const mon = new Date(2027, 0, 4, 12).getTime(),
    t = ['', '18:00', '18:00', '', '18:00', '18:00', '18:00'],
    s = nextSlots(t, 4, mon);
  assert.deepEqual(
    s.map((q) => new Date(q).getDay()),
    [1, 2, 4, 5],
  );
  assert.equal(nextSlots(t, 1, mon, [s[0]])[0], s[1]);
  assert.deepEqual(nextSlots(Array(7).fill(''), 3, mon), []);
});
test('a weekly run that was missed is caught up once', () => {
  const wed = new Date(2027, 0, 6, 12).getTime(),
    w = { on: true, day: 0, time: '09:00', last: 0 };
  assert.equal(new Date(lastDue(w, wed)).getDay(), 0);
  assert.ok(weeklyDue(w, wed));
  assert.ok(!weeklyDue({ ...w, last: wed }, wed));
  assert.ok(!weeklyDue({ ...w, on: false }, wed));
});
test('seven reels get seven looks', () => {
  const s = giveLooks(
    Array.from({ length: 7 }, () => ({ style: 'toon' })),
    { styles: [], captionStyles: ['videoke', 'drum'] },
  );
  assert.equal(new Set(s.map((q) => q.style)).size, 7);
  // the two that were ticked share the week, apart from looks that have captions of their own
  const caps = s.filter((q) => !styles[q.style].ownCaptions).map((q) => q.captionStyle),
    drums = caps.filter((c) => c === 'drum').length;
  assert.ok(caps.every((c) => ['videoke', 'drum'].includes(c)) && Math.abs(drums * 2 - caps.length) <= 1);
});

test('a picture lands on its own word, even when the line on screen is said later', () => {
  const words = 'At midnight with five percent battery every street looks the same.'
      .split(' ')
      .map((text, i) => ({ text, start: i, end: i + 0.9 })),
    [text, picture] = timeBlocks(
      [
        { kind: 'big', text: 'Every street looks the same' },
        { kind: 'picture', cue: 'five' },
      ],
      { words, d: 12, line: { spokenEnd: 11 } },
    );
  assert.equal(text.at, 0);
  assert.ok(Math.abs(picture.at - 2.93) < 0.01);
});

test('looks made for clips get one of the person’s clips in every scene', async () => {
  const { giveClips } = await import('../src/media.js'),
    files = ['a.mp4', 'b.mp4', 'c.mp4'],
    scenes = [
      { show: {} },
      { show: {}, clip: 'b.mp4' },
      { show: {}, clip: 'gone.mp4' },
      { show: { file: 'c.mp4' } },
      { show: {} },
    ];
  const got = giveClips({ title: 'Trip', scenes }, files).scenes.map((s) => s.clip ?? s.show.file);
  assert.equal(got[1], 'b.mp4'); // what the script asks for
  assert.equal(got[3], 'c.mp4');
  assert.ok(got.every((c) => files.includes(c)));
  assert.equal(got[0], 'a.mp4'); // the one nobody asked for comes before repeats
  assert.deepEqual(
    giveClips({ title: 'Trip', media: ['c.mp4', 'a.mp4'], scenes: [{ show: {} }, { show: {} }, { show: {} }] }, files).scenes.map(
      (s) => s.clip,
    ),
    ['c.mp4', 'a.mp4', 'c.mp4'],
  );
  assert.ok(giveClips({ title: 'Trip', scenes }, []).scenes.every((s) => !s.clip));
  const { script } = checkScript({
    title: 'T',
    scenes: [{ type: 'line', say: 'Hi there.', clip: '../../x/a.mp4', show: { text: 'Hi' } }],
  });
  assert.equal(script.scenes[0].clip, 'a.mp4');
  assert.match(buildPrompt({ count: 1, media: ['a.mp4'], idea: 'a trip' }), /THEIR CLIPS/);
  assert.doesNotMatch(buildPrompt({ count: 1, idea: 'a trip' }), /THEIR CLIPS/);
});
