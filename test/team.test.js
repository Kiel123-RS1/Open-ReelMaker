import { tmp } from './setup.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkScript, readingOf, sayAsOf } from '../src/write/script.js';
import { crew, teamOn, planPrompt, tidyPlans, direct, applyFixes, teamScripts } from '../src/write/team.js';
import { lean, breaths } from '../src/voice/tone.js';
import { frameSheets, finalCheck } from '../src/final-check.js';
import { saveSettings, saveChannel, settings, reel as getReel } from '../src/store.js';
import { haveVoice } from '../src/voice/download.js';
import { styles, captions, voices, music } from '../src/pieces.js';
import { named, settled, choose } from '../src/write/pick.js';
import { buildPrompt } from '../src/write/prompt.js';

const fake = fileURLToPath(new URL('fake/claude.mjs', import.meta.url)),
  log = path.join(tmp, 'asked.jsonl'),
  win = process.platform === 'win32',
  cmd = win ? path.join(tmp, 'claude.cmd') : path.join(tmp, 'claude');
writeFileSync(cmd, win ? `@"${process.execPath}" "${fake}" %*\r\n` : `#!/bin/sh\nexec "${process.execPath}" "${fake}" "$@"\n`);
chmodSync(cmd, 0o755);
process.env.FAKE_CLAUDE_LOG = log;
const asked = () =>
  readFileSync(log, 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
const fresh = () => {
  rmSync(log, { force: true });
  delete process.env.FAKE_CLAUDE_FAIL;
  saveSettings({ writer: 'claude', claudeCommand: cmd, teamOn: true });
};
const script = checkScript({
  title: 'x',
  scenes: [
    { type: 'hook', say: 'One small thing.', show: { text: 'One' } },
    { type: 'end', say: 'That is all.', show: { text: 'All' } },
  ],
}).script;

test('each job goes to its own model, all on high', () => {
  const c = crew({});
  for (const k of ['planner', 'editor', 'checker']) assert.equal(c[k].model, 'claude-opus-5-6');
  for (const k of ['writer', 'voice']) assert.equal(c[k].model, 'claude-sonnet-5-6');
  assert.ok(Object.values(c).every((r) => r.effort === 'high'));
  assert.equal(crew({ team: { writer: { model: 'other', effort: 'low' } } }).writer.model, 'other');
  assert.ok(teamOn({ writer: 'claude' }) && !teamOn({ writer: 'local' }) && !teamOn({ writer: 'claude', teamOn: false }));
});
test('the planner is offered every look, caption style, voice and music bed', () => {
  const p = planPrompt({ count: 7 });
  for (const n of [
    ...Object.keys(styles).filter((s) => !styles[s].needsMedia),
    ...Object.keys(captions),
    ...Object.keys(voices),
    ...Object.keys(music),
  ])
    assert.ok(p.includes(`- ${n}: `), n);
});
test('a week never repeats a look, a caption style or a voice, whatever the planner says', () => {
  const same = Array.from({ length: 7 }, (_, i) => ({
      title: `${i}`,
      idea: 'x',
      style: 'toon',
      captionStyle: 'drum',
      voiceStyle: 'calm',
    })),
    p = tidyPlans({ plans: same }, { count: 7 });
  for (const k of ['style', 'voiceStyle']) assert.equal(new Set(p.map((q) => q[k])).size, 7, k);
  assert.equal(p.filter((q) => q.captionStyle === 'drum').length, 1); // the others use the captions of their own look
  const own = tidyPlans(same, { count: 7, channel: { styles: ['kwento'], voiceStyle: 'calm' }, captionStyle: 'videoke' });
  assert.ok(own.every((q) => q.style === 'kwento' && q.voiceStyle === 'calm' && q.captionStyle === 'videoke'));
});
test('what the writer suggests is used, and what the person names always wins', () => {
  const pick = { title: 'Rice', style: 'recipe', captionStyle: 'toast', voiceStyle: 'chef', music: 'cafe' },
    looks = ({ style, captionStyle, voiceStyle, music }) => [style, captionStyle, voiceStyle, music];
  assert.deepEqual(looks(choose([pick])[0]), ['recipe', 'toast', 'chef', 'cafe']);
  // said in the idea, picked on the page, or set for the channel, in that order of weight
  const idea = 'why ice floats, in clay style, whisper voice, neon captions, funk music';
  assert.deepEqual(looks(choose([pick], { fixed: settled({}, {}, idea) })[0]), ['clay', 'neon', 'whisper', 'funk']);
  assert.deepEqual(looks(choose([pick], { fixed: settled({ voiceStyle: 'calm', music: 'none' }, { style: 'toon' }, '') })[0]), [
    'toon',
    'toast',
    'calm',
    'none',
  ]);
  assert.equal(settled({ voiceStyle: 'calm' }, { voiceStyle: 'giant' }, 'x, whisper voice').voiceStyle, 'giant');
  for (const t of ['Why does chalk look white', 'the voice in your head', 'how to clean a neon sign'])
    assert.deepEqual(named(t), {}, t);
  // nothing suggested, or something that doesn't exist: the look's own captions and music, and its voice
  assert.deepEqual(looks(choose([{ title: 'x', style: 'toon', captionStyle: 'nope', voiceStyle: 'nope', music: 'nope' }])[0]), [
    'toon',
    undefined,
    styles.toon.voiceStyle,
    undefined,
  ]);
  // a channel that ticked a few only gets those
  const few = choose([pick, pick, pick], {
    channel: { styles: ['toon', 'clay', 'comic'], captionStyles: ['drum', 'neon', 'zip'] },
  });
  assert.deepEqual([new Set(few.map((r) => r.style)).size, new Set(few.map((r) => r.captionStyle)).size], [3, 3]);
  assert.equal(choose([pick], { channel: { voice: 'michael' } })[0].voiceStyle, undefined);
});
test('one writer working alone picks all four too, unless they are settled', () => {
  const free = buildPrompt({ idea: 'rice' });
  for (const w of ['VOICES', 'CAPTION STYLES', 'MUSIC', '"music": ']) assert.ok(free.includes(w), w);
  const set = buildPrompt({ idea: 'rice', style: 'clay', captionStyle: 'neon', voiceStyle: 'calm', music: 'none' });
  for (const w of ['VOICES', 'CAPTION STYLES', 'MUSIC', '- "toon"']) assert.ok(!set.includes(w), w);
  assert.ok(free.length < 24000, 'too long for a small model');
});
test('reading directions only count for words that are really in the line', () => {
  assert.deepEqual(readingOf({ speed: 3, stress: ['Small', 'big'], hold: ['thing.'] }, 'One small thing.'), {
    speed: 1.15,
    stress: ['small'],
    hold: ['thing'],
  });
  assert.equal(readingOf({ speed: 1, stress: ['big'] }, 'One small thing.'), null);
  assert.deepEqual(sayAsOf({ Quiapo: 'kee ah po', 'a b': 'x', y: '<b>' }), { Quiapo: 'kee ah po' });
  const d = direct(script, { voiceStyle: 'nope', lines: [{ line: 1, speed: 0.9 }], sayAs: { One: 'wun' } });
  assert.deepEqual(
    [d.scenes[0].read, d.scenes[1].read, d.sayAs, d.voiceStyle],
    [{ speed: 0.9 }, undefined, { One: 'wun' }, undefined],
  );
});
test('a stressed word gets louder and a held one is followed by a pause', () => {
  const rate = 24000,
    audio = new Float32Array(rate).map((_, i) => (i > 11000 && i < 13000 ? 0 : 0.2 * Math.sin(i / 9))),
    words = [
      { text: 'One', start: 0, end: 0.46 },
      { text: 'thing', start: 0.54, end: 1 },
    ];
  const l = lean({ audio, words }, rate, ['thing']);
  assert.ok(Math.max(...l.audio.slice(18000, 20000)) > 0.27 && Math.max(...l.audio.slice(2000, 9000)) < 0.21);
  const b = breaths({ audio, words }, rate, 0, ['one']);
  assert.ok(Math.abs(b.words[1].start - 0.74) < 0.001 && b.audio.length === rate * 1.2);
});
test("the checker's corrections go in, and what it can't fix is left for a person", () => {
  const { next, fixed, left, facts } = applyFixes(
    { ...script, caption: 'a', facts: [] },
    {
      mistakes: [
        { scene: 1, what: 'typo', fix: { show: { text: 'Won' } } },
        { scene: 2, what: 'odd picture' },
        { scene: 0, what: 'too long' },
        {},
      ],
      caption: 'b',
      facts: ['c'],
    },
  );
  assert.equal(next.scenes[0].show.text, 'Won');
  assert.deepEqual([fixed.length, left, next.caption, facts], [2, ['Scene 2: odd picture', 'too long'], 'b', ['c']]);
});
test('the team writes a week: planned once, then written, edited and directed one by one', async () => {
  fresh();
  const got = await teamScripts({ count: 3, channel: {}, recent: [] }, settings()),
    a = asked(),
    n = (r) => a.filter((q) => q.role === r).length;
  assert.deepEqual([n('planner'), n('writer'), n('editor'), n('voice')], [1, 3, 3, 3]);
  assert.ok(
    a.every(
      (q) => q.effort === 'high' && q.model === (['writer', 'voice'].includes(q.role) ? 'claude-sonnet-5-6' : 'claude-opus-5-6'),
    ),
  );
  for (const g of got) {
    assert.deepEqual(g.problems, []);
    assert.equal(g.script.caption, 'Edited.');
    assert.deepEqual(g.script.scenes[1].read, { speed: 0.9, stress: ['cooking'], hold: ['keeps'] });
    assert.deepEqual(g.script.team.edits, ['A better post caption']);
  }
  assert.equal(new Set(got.map((g) => g.script.style)).size, 3);
});
test('when a plan limit is hit it says so, and an editor who fails leaves the writer’s script', async () => {
  fresh();
  process.env.FAKE_CLAUDE_FAIL = 'planner';
  await assert.rejects(teamScripts({ count: 1 }, settings()), /usage limit/);
  process.env.FAKE_CLAUDE_FAIL = 'writer';
  await assert.rejects(teamScripts({ count: 2 }, settings()), /usage limit/);
  process.env.FAKE_CLAUDE_FAIL = 'editor';
  const [g] = await teamScripts({ count: 1 }, settings());
  assert.equal(g.problems.length, 0);
  assert.match(g.notes.join(), /editor didn't get to this one/);
  fresh();
});
test(
  'the finished video is looked at, corrected, made again and looked at once more',
  { skip: !haveVoice() && 'needs the voice' },
  async () => {
    fresh();
    const { writeFor, makeOne, fromChannel } = await import('../src/week.js'),
      { newReel, reelDir } = await import('../src/store.js'),
      c = saveChannel({ name: 'Team' }),
      { got } = await writeFor(c, { count: 1, idea: 'rice', style: 'cartolina' }),
      r = await makeOne(newReel({ ...fromChannel(c), ...got[0].script }).id);
    assert.equal(r.state, 'ready', r.error);
    assert.equal(r.scenes[1].say, 'Rice keeps cooking.');
    assert.deepEqual([r.team.fixed, r.team.left], [['Scene 2: The line is clumsy'], []]);
    assert.ok(r.made.checks.some((q) => q.text === 'Check this is true: Rice cooks off the heat'));
    assert.ok(!r.made.checks.some((q) => q.level === 'stop'));
    const looks = asked().filter((q) => q.role === 'checker');
    assert.equal(looks.length, 2);
    assert.ok(looks.every((q) => q.pictures === 1));
    assert.equal((await frameSheets(path.join(reelDir(r.id), 'reel.mp4'), [...r.made.cuts, ...r.made.cuts])).length, 2);

    // changed by hand: reported on, not rewritten. A checker that can't answer leaves a note, so autopilot waits
    const mine = { ...getReel(r.id), team: { byHand: true } };
    mine.scenes[1].say = 'My own words.';
    const seen = await finalCheck(mine, r.made, reelDir(r.id), { settings: settings(), make: () => assert.fail('made again') });
    assert.equal(seen.reel.scenes[1].say, 'My own words.');
    assert.ok(seen.made.checks.some((q) => q.by === 'checker' && q.level === 'look' && /clumsy/.test(q.text)));
    process.env.FAKE_CLAUDE_FAIL = 'checker';
    const none = await finalCheck(getReel(r.id), r.made, reelDir(r.id), {
      settings: settings(),
      make: () => assert.fail('made again'),
    });
    assert.ok(none.made.checks.some((q) => /couldn't look at this one/.test(q.text)));
    fresh();
  },
);
