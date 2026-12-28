// Picks the look, the captions, the voice and the music for each reel. Whoever writes the reel suggests what
// suits it; this file makes sure a suggestion exists, that a week has range, and that anything a person
// asked for by name always wins.
import { styles, captions, voices, music } from '../pieces.js';

export const OWN = 'own'; // "the look's own captions", "the look's own music"
const words = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2)
    .map((w) => w.replace(/(?:ies|y)$/, 'i').replace(/(?:ing|es|s)$/, ''));
// How well something suits a subject: its uses count most, then its name, then its description.
export function suits(piece, about) {
  const has = new Set(words(about));
  let n = 0;
  for (const [list, worth] of [
    [piece.goodFor ?? [], 3],
    [[piece.name, piece.title, ...(piece.aka ?? [])], 3],
    [[piece.about], 1],
  ])
    for (const t of list) for (const w of new Set(words(t))) if (has.has(w)) n += worth;
  return n;
}
const steady = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); // the same shuffle for the same text
// The n that suit a subject best. Ties are broken by what hasn't been used for longest, then by a shuffle that depends on the subject.
export function shortlist(set, about, n, recent = []) {
  return Object.entries(set)
    .map(([name, p]) => ({ name, fit: suits({ ...p, name }, about), last: recent.lastIndexOf(name), mix: steady(about + name) }))
    .sort((a, b) => b.fit - a.fit || a.last - b.last || a.mix - b.mix)
    .slice(0, n)
    .map((q) => q.name);
}

// Things named in the idea itself: "why ice floats, clay style, whisper voice, neon captions, funk music".
const spots = [
  ['style', styles, '(?:style|look)'],
  ['captionStyle', captions, '(?:captions?|subtitles?)(?: style)?'],
  ['voiceStyle', voices, 'voice(?: style)?'],
  ['music', music, '(?:music|song|beat)'],
];
// Only counts when it's said as an instruction: "in clay style", or on its own between commas. "Why chalk looks white" names nothing.
const flat = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[,.;:!?()\n]+/g, ' | ')
    .replace(/[^a-z0-9|]+/g, ' ')
    .trim();
export function named(text) {
  const t = `| ${flat(text)} |`,
    out = {},
    lead = '(?:in|with|use|using)(?: an?| the)?';
  for (const [kind, set, after] of spots) {
    const all = Object.entries(set)
      .flatMap(([name, p]) =>
        [name, p.name, p.title, ...(p.aka ?? [])].filter(Boolean).map((n) => [
          flat(n)
            .replace(/ ?\| ?/g, ' ')
            .trim(),
          name,
        ]),
      )
      .sort((a, b) => b[0].length - a[0].length);
    const hit = all.find(([n]) =>
      new RegExp(`(?: ${lead} ${n} ${after}| ${n} ${after} (?:\\||and|with)) `.replace(/ $/, '')).test(t),
    );
    if (hit) out[kind] = hit[1];
  }
  if (/ (?:no|without) (?:any )?(?:music|song) /.test(t)) out.music = 'none';
  return out;
}
// What a person has settled, in the order that counts: this reel, then the idea's own words, then the channel.
export function settled(ch = {}, want = {}, idea = '') {
  const said = named(idea),
    out = {};
  for (const [kind, set] of spots) {
    const v = [want[kind], said[kind], ch[kind]].find((q) => q && (set[q] || (kind === 'music' && q === 'none') || q === OWN));
    if (v) out[kind] = v;
  }
  return out;
}
export const allowedLooks = (ch = {}, media = []) => {
  const ok = Object.values(styles).filter((s) => !s.needsMedia || media.length),
    mine = ok.filter((s) => ch.styles?.includes(s.name));
  return mine.length ? mine : ok;
};
export const allowedCaptions = (ch = {}) => (ch.captionStyles ?? []).filter((c) => captions[c]);

/* Settles every reel of a run. Each one comes with what its writer suggested (style, captionStyle, voiceStyle, music).
   fixed: what settled() returned. recent: looks used before, oldest first. */
export function choose(list, { channel = {}, media = [], recent = [], fixed = {} } = {}) {
  const looks = Object.fromEntries(allowedLooks(channel, media).map((s) => [s.name, s])),
    caps = allowedCaptions(channel),
    used = { style: new Map(), captionStyle: new Map(), voiceStyle: new Map(), music: new Map() },
    times = (k, v) => used[k].get(v) ?? 0,
    take = (k, v) => (used[k].set(v, times(k, v) + 1), v);
  const subject = (r) => [r.title, r.idea, r.format, r.caption, ...(r.scenes ?? []).map((s) => s.say)].filter(Boolean).join(' ');
  // whatever suits best among the ones used least
  const best = (k, set, about, old = []) => {
    const least = Math.min(...Object.keys(set).map((n) => times(k, n)));
    return shortlist(Object.fromEntries(Object.entries(set).filter(([n]) => times(k, n) === least)), about, 1, old)[0];
  };
  return list.map((r) => {
    const about = subject(r),
      { style: s0, captionStyle: c0, voiceStyle: v0, music: m0, ...rest } = r;
    const style =
        styles[fixed.style] && (!styles[fixed.style].needsMedia || media.length)
          ? fixed.style
          : take('style', looks[s0] && !times('style', s0) ? s0 : best('style', looks, about, recent)),
      look = styles[style],
      out = { ...rest, style };
    let c = fixed.captionStyle;
    if (!c && caps.length)
      c =
        caps.includes(c0) && !times('captionStyle', c0)
          ? c0
          : best('captionStyle', Object.fromEntries(caps.map((q) => [q, captions[q]])), about);
    c ??= captions[c0] && !times('captionStyle', c0) ? c0 : OWN;
    if (captions[c] && !look.ownCaptions) out.captionStyle = take('captionStyle', c);
    if (fixed.voiceStyle) out.voiceStyle = fixed.voiceStyle;
    else if (!channel.voice) {
      // a voice picked by name for the whole channel stays as it is
      const v = [v0, look.voiceStyle].find((q) => voices[q] && !times('voiceStyle', q));
      out.voiceStyle = take('voiceStyle', v ?? best('voiceStyle', voices, about));
    }
    const m = fixed.music ?? ((music[m0] || m0 === 'none') && times('music', m0) < 2 ? m0 : OWN);
    if (m !== OWN) out.music = take('music', m);
    return out;
  });
}
// One line for each thing on offer.
export const menu = (set, names = Object.keys(set)) => names.map((n) => `- ${n}: ${set[n].about}`).join('\n');
