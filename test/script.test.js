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
test('the writer is told about every scene and look', () => {
  const p = buildPrompt({ count: 7, media: ['a.jpg'] });
  for (const k of Object.keys(scenes)) assert.ok(p.includes(`- "${k}"`), k);
  for (const k of Object.keys(styles)) assert.ok(p.includes(`- "${k}"`), k);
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
  assert.equal(s[0].captionStyle, 'videoke');
  assert.equal(s[3].captionStyle, 'drum');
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
