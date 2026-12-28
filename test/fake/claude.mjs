#!/usr/bin/env node
// Stands in for Claude Code in the tests: answers each job the way the real one is asked to, and writes down how it was called.
import { appendFileSync, readFileSync } from 'node:fs';
const args = process.argv.slice(2),
  flag = (n) => args[args.indexOf(n) + 1],
  raw = readFileSync(0, 'utf8'),
  stream = args.includes('stream-json'),
  content = stream ? JSON.parse(raw).message.content : [{ type: 'text', text: raw }],
  prompt = content.find((c) => c.type === 'text').text,
  pictures = content.filter((c) => c.type === 'image').length;
const role = /^You plan/.test(prompt)
  ? 'planner'
  : /^You are the editor/.test(prompt)
    ? 'editor'
    : /^You direct/.test(prompt)
      ? 'voice'
      : /^You are the last person/.test(prompt)
        ? 'checker'
        : 'writer';
appendFileSync(
  process.env.FAKE_CLAUDE_LOG,
  JSON.stringify({ role, model: flag('--model'), effort: flag('--effort'), pictures }) + '\n',
);
const script = (n, say = 'Nobody tells you this about rice.') => ({
  title: `Rice ${n}`,
  scenes: [
    { type: 'hook', say, show: { text: 'About *rice*' } },
    { type: 'line', say: 'It keeps cooking after the heat is off.', show: { text: 'It keeps *cooking*' } },
    { type: 'end', say: 'So leave the lid on.', show: { text: 'Leave the *lid* on' } },
  ],
  caption: 'Leave the lid on.',
  hashtags: ['rice'],
  facts: [],
});
const count = Number(prompt.match(/Plan (\d+) reels/)?.[1] ?? 1),
  title = prompt.match(/Working title: (.*)/)?.[1] ?? '1',
  seen = prompt.includes('Rice keeps cooking.'); // the corrected line, so this is the second look
const answer = {
  planner: () => ({
    plans: Array.from({ length: count }, (_, i) => ({
      title: `Plan ${i + 1}`,
      idea: `Point ${i + 1}`,
      style: 'toon',
      captionStyle: 'drum',
      voiceStyle: 'calm',
      beats: ['a', 'b'],
    })),
  }),
  writer: () => script(title),
  editor: () => ({
    script: { ...JSON.parse(prompt.match(/THE SCRIPT\n(.*)/)[1]), caption: 'Edited.' },
    changed: ['A better post caption'],
  }),
  voice: () => ({
    lines: [
      { line: 2, speed: 0.9, stress: ['cooking'], hold: ['keeps'] },
      { line: 9, speed: 1 },
    ],
    sayAs: { rice: 'rice', bad: 5 },
  }),
  checker: () =>
    seen
      ? { fine: true, mistakes: [] }
      : {
          fine: false,
          mistakes: [{ scene: 2, what: 'The line is clumsy', fix: { say: 'Rice keeps cooking.' } }],
          facts: ['Rice cooks off the heat'],
        },
}[role]();
if (process.env.FAKE_CLAUDE_FAIL === role)
  console.log(JSON.stringify({ type: 'result', is_error: true, result: 'usage limit reached' }));
else console.log(JSON.stringify({ type: 'result', is_error: false, result: '```json\n' + JSON.stringify(answer) + '\n```' }));
