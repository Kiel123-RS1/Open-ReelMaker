// Finds every scene, style and language in its folder. Dropping a file in is all it takes to add one.
import { readdirSync } from 'node:fs';
const gather = async (dir) => {
  const url = new URL(`../${dir}/`, import.meta.url),
    out = {};
  for (const f of readdirSync(url)
    .filter((f) => f.endsWith('.js') && !f.startsWith('_'))
    .sort()) {
    const m = (await import(new URL(f, url))).default;
    out[dir === 'captions' ? f.slice(0, -3) : m.name] = m;
  }
  return out;
};
export const [scenes, styles, languages, characters, captions, music, drawings, voices] = await Promise.all(
  ['scenes', 'styles', 'languages', 'characters', 'captions', 'music', 'drawings', 'voices'].map(gather),
);
