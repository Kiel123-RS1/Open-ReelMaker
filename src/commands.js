// Writes one small command file per look, so Claude Code lists them all after "/open-reelmaker:".
//   node src/commands.js        (npm test says so if you forget)
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { styles } from './pieces.js';
import { shortName } from './find.js';

export const DIR = fileURLToPath(new URL('../.claude/commands/open-reelmaker/', import.meta.url));
export const commands = () =>
  Object.fromEntries(
    Object.values(styles).map((s) => [
      `${shortName(s)}.md`,
      `---
description: ${JSON.stringify(`${s.title}. ${s.about.split('. ')[0].replace(/\.$/, '')}.`)}
argument-hint: "[what it's about]"
disable-model-invocation: true
---
The person typed \`/open-reelmaker: ${shortName(s).replace(/-/g, ' ')} $ARGUMENTS\`

Read \`.claude/skills/open-reelmaker/SKILL.md\` and follow it, using those words where it says $ARGUMENTS.
`.replace('where it says $ARGUMENTS', 'as what they typed'),
    ]),
  );
export const written = () =>
  Object.fromEntries(
    readdirSync(DIR)
      .filter((f) => f.endsWith('.md'))
      .map((f) => [f, readFileSync(path.join(DIR, f), 'utf8').replace(/\r\n/g, '\n')]),
  );
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  rmSync(DIR, { recursive: true, force: true });
  mkdirSync(DIR, { recursive: true });
  const all = commands();
  for (const [f, t] of Object.entries(all)) writeFileSync(path.join(DIR, f), t);
  console.log(`${Object.keys(all).length} commands`);
}
