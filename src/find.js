// Turns what someone typed after /open-reelmaker: into a look, a voice and a topic.
//   "cartoon why cats knock things over"  ->  { look: 'toon', topic: 'why cats knock things over' }
import { styles, voices } from './pieces.js';

const clean = (s) =>
  ` ${String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `;
const names = (set) =>
  Object.values(set)
    .flatMap((v) => [v.name, v.title, ...(v.aka ?? [])].map((n) => [clean(n).trim(), v.name]))
    .sort((a, b) => b[0].length - a[0].length); // longest first, so "chalkboard" wins over "chalk"
// The short name people type. It is also the name of the command: /open-reelmaker:cartoon
export const shortName = (s) => (s.aka?.[0] ?? s.name).replace(/ /g, '-');
export const lookList = () =>
  Object.values(styles).map((s) => ({ type: shortName(s), title: s.title, about: s.about, name: s.name }));

export function understand(typed) {
  let left = String(typed ?? '').replace(/^[\s:[\]]+|[\s\]]+$/g, '');
  const take = (set, first) => {
    const words = clean(left);
    for (const [n, name] of names(set)) {
      const at = words.indexOf(` ${n} `);
      // a look has to come first ("news about a comic shop" is news), a voice has to be called a voice
      if (first ? at !== 0 : !new RegExp(` ${n} voice `).test(words)) continue;
      const parts = n.split(' ').map((w) => w.replace(/[^a-z0-9]/g, '')),
        gap = '[^\\p{L}\\p{N}]+';
      left = left
        .replace(
          new RegExp(
            `(^|[^\\p{L}\\p{N}])(?:(?:in|with)${gap}(?:an?|the)${gap})?${parts.join(gap)}${first ? `(?:${gap}(?:style|look))?` : `${gap}voice`}(?=$|[^\\p{L}\\p{N}])`,
            'iu',
          ),
          '$1',
        )
        .replace(/^[\s:,.\-]+|[\s:,\-]+$/g, '')
        .replace(/^(?:reel |video )?(?:about|on|for)\s+/i, '');
      return name;
    }
    return null;
  };
  // "clay, why ice floats, whisper": a voice on its own after the last comma counts too
  const tail = left.match(/^(.*),\s*([^,]+)$/s),
    last = tail && names(voices).find(([n]) => n === clean(tail[2]).trim())?.[1];
  if (last) left = tail[1];
  const voice = last ?? take(voices, false),
    look = take(styles, true);
  if (look) return { look, ...(voice ? { voice } : {}), topic: left };
  // nobody's name: does the first word say what kind of video it is?
  const word = clean(left).trim().split(' ')[0] ?? '',
    near = word
      ? Object.values(styles)
          .filter((s) => s.goodFor.some((g) => clean(g).trim() === word))
          .map(shortName)
      : [];
  return { look: null, ...(voice ? { voice } : {}), topic: left, near };
}
