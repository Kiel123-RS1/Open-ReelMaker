// What a script looks like, and the checks every script goes through before anything is made.
import { scenes, styles, languages, captions, drawings, voices, music } from '../pieces.js';

// Reads JSON out of an answer that may have words or a code fence around it.
export function readJson(text) {
  const s = String(text),
    a = s.search(/[[{]/);
  if (a < 0) throw new Error("There's no script in that answer.");
  let depth = 0,
    str = false;
  for (let i = a; i < s.length; i++) {
    const c = s[i];
    if (str) {
      if (c === '\\') i++;
      else if (c === '"') str = false;
    } else if (c === '"') str = true;
    else if ('[{'.includes(c)) depth++;
    else if (']}'.includes(c) && --depth === 0) return JSON.parse(s.slice(a, i + 1));
  }
  throw new Error('The answer was cut off before the script ended. Try again.');
}
const text = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f]+/g, ' ')
    .replace(/\s*[\u2014\u2013]\s*/g, ', ')
    .trim()
    .slice(0, max);
const plain = (s) => s.replace(/\*/g, '');
const amount = (s) => {
  const m = String(s)
    .replace(/,/g, '')
    .match(/-?\d+(\.\d+)?/);
  return m ? +m[0] : null;
};

// How one line is read: { speed, stress: ['words'], hold: ['words'] }. Only words that are really in the line count.
const bare = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
export function readingOf(r, say) {
  if (!r || typeof r !== 'object' || !say) return null;
  const said = say.split(/\s+/).map(bare),
    words = (l, n) =>
      [...new Set((Array.isArray(l) ? l : []).map((w) => bare(String(w))))].filter((w) => w && said.includes(w)).slice(0, n),
    speed = Math.min(1.15, Math.max(0.85, Number(r.speed) || 1)),
    out = { ...(speed !== 1 ? { speed: +speed.toFixed(2) } : {}) },
    stress = words(r.stress, 3),
    hold = words(r.hold, 2);
  if (stress.length) out.stress = stress;
  if (hold.length) out.hold = hold;
  return Object.keys(out).length ? out : null;
}
// Words the voice would get wrong, spelled the way they sound: { "Quiapo": "kee ah po" }
export const sayAsOf = (o) =>
  Object.fromEntries(
    Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {})
      .filter(([k, v]) => /^[\p{L}\p{N}'’.-]{1,40}$/u.test(k) && typeof v === 'string' && /^[\p{L}' -]{1,60}$/u.test(v))
      .slice(0, 20),
  );

// Tidies a script and lists what is wrong with it in words a person can act on.
export function checkScript(raw, { needHook = true } = {}) {
  const problems = [],
    notes = [];
  const s = {
    title: text(raw.title, 80),
    scenes: [],
    caption: String(raw.caption ?? '')
      .replace(/\r/g, '')
      .slice(0, 2200)
      .trim(),
    hashtags: [],
    facts: (Array.isArray(raw.facts) ? raw.facts : []).map((f) => text(f, 240)).filter(Boolean),
  };
  if (!s.title) problems.push('It needs a title.');
  for (const [k, set] of [
    ['style', styles],
    ['captionStyle', captions],
    ['language', languages],
    ['voiceStyle', voices],
    ['music', music],
  ])
    if (raw[k] && set[raw[k]]) s[k] = raw[k];
  if (raw.music === 'none') s.music = 'none';
  if (Array.isArray(raw.media) && raw.media.length)
    s.media = raw.media.map((m) => String(m).replace(/^.*[\\/]/, '')).slice(0, 24);
  const say = sayAsOf(raw.sayAs);
  if (Object.keys(say).length) s.sayAs = say;
  s.hashtags = [
    ...new Set(
      (Array.isArray(raw.hashtags) ? raw.hashtags : String(raw.hashtags ?? '').split(/[\s,]+/))
        .map((h) => '#' + String(h).replace(/[^\p{L}\p{N}_]/gu, ''))
        .filter((h) => h.length > 1),
    ),
  ].slice(0, 30);
  if (!Array.isArray(raw.scenes) || !raw.scenes.length) {
    problems.push('It has no scenes.');
    return { script: s, problems, notes };
  }
  raw.scenes.slice(0, 24).forEach((r, i) => {
    const type = scenes[r?.type],
      name = `Scene ${i + 1}`;
    if (!type) {
      problems.push(`${name}: there is no scene type called "${r?.type}".`);
      return;
    }
    const sc = { type: r.type, say: text(r.say, 420), show: {} };
    if (r.recording) sc.recording = String(r.recording);
    if (typeof r.clip === 'string' && r.clip.trim()) sc.clip = r.clip.trim().replace(/^.*[\\/]/, ''); // which of the person's own clips plays behind it
    if (voices[r.voiceStyle]) sc.voiceStyle = r.voiceStyle; // one line in another voice: someone in the story speaking
    const read = readingOf(r.read, sc.say);
    if (read) sc.read = read;
    if (!sc.say) sc.seconds = Math.min(8, Math.max(1.2, Number(r.seconds) || 2.4));
    for (const [k, f] of Object.entries(type.fields)) {
      const v = r.show?.[k];
      const empty = v == null || v === '' || (Array.isArray(v) && !v.length);
      if (empty) {
        if (f.need) problems.push(`${name} (${type.title}): "${k}" is missing.`);
        continue;
      }
      const long = (t, m) => {
        if (plain(t).length > m) problems.push(`${name}: "${plain(t)}" is ${plain(t).length} letters long. Keep it to ${m}.`);
        return t;
      };
      if (f.check)
        for (const q of Array.isArray(v) ? v : [v]) {
          const no = f.check(String(q));
          if (no) problems.push(`${name} (${type.title}): ${no}.`);
        }
      if (f.options) {
        const w = text(v, 40).toLowerCase();
        if (f.options.includes(w)) sc.show[k] = w;
        else problems.push(`${name} (${type.title}): ${k} can't be "${v}". Pick one of: ${f.options.join(', ')}.`);
      } else if (f.kind === 'list') {
        const l = (Array.isArray(v) ? v : [v]).map((q) => text(q, 200)).filter(Boolean);
        if (l.length < (f.min ?? 1) || l.length > f.count) problems.push(`${name}: it needs ${f.min ?? 1} to ${f.count} items.`);
        sc.show[k] = l.slice(0, f.count).map((q) => long(q, f.max));
      } else if (f.kind === 'pairs') {
        const l = (Array.isArray(v) ? v : [])
          .filter((q) => Array.isArray(q) && q.length === 2)
          .map((q) => q.map((z) => text(z, 80)));
        if (!l.length) problems.push(`${name}: the rows need to be [what, amount].`);
        sc.show[k] = l.slice(0, f.count).map((q) => q.map((z) => long(z, f.max)));
      } else if (f.kind === 'pair') {
        if (!Array.isArray(v) || v.length !== 2) problems.push(`${name}: "${k}" needs to be [what, amount].`);
        else sc.show[k] = v.map((z) => long(text(z, 80), f.max));
      } else if (f.kind === 'emoji') {
        const e = drawings[v]
          ? v
          : [...new Intl.Segmenter().segment(String(v))].map((q) => q.segment).find((q) => /\p{Extended_Pictographic}/u.test(q));
        if (e) sc.show[k] = e;
      } else if (f.kind === 'file') sc.show[k] = String(v).replace(/^.*[\\/]/, '');
      else sc.show[k] = long(text(v, 300), f.max);
    }
    if (sc.type === 'sum' && sc.show.rows && sc.show.total) {
      // do the maths ourselves
      let t = null;
      for (const [, a] of sc.show.rows) {
        const n = amount(a);
        if (n == null) {
          t = null;
          break;
        }
        t =
          t == null
            ? n
            : /^\s*[x×*]/i.test(a)
              ? t * n
              : /^\s*[-−]/.test(a)
                ? t - Math.abs(n)
                : /^\s*[÷/]/.test(a)
                  ? t / n
                  : t + n;
      }
      const want = amount(sc.show.total[1]);
      if (t != null && want != null && Math.abs(t - want) > Math.abs(t) * 0.005)
        problems.push(`${name}: the rows come to ${Math.round(t * 100) / 100}, but the total says ${sc.show.total[1]}.`);
    }
    if (sc.say.split(/\s+/).length > 45) problems.push(`${name}: that's a lot for one scene. Split it in two.`);
    s.scenes.push(sc);
  });
  if (needHook && s.scenes[0] && !['hook', 'photo', 'shot'].includes(s.scenes[0].type))
    notes.push("It doesn't open with a hook.");
  const words = s.scenes.reduce((a, z) => a + z.say.split(/\s+/).filter(Boolean).length, 0);
  if (words > 230)
    notes.push(`It has ${words} words, which is about ${Math.round(words / 2.6)} seconds. Shorter usually holds people better.`);
  return { script: s, problems, notes };
}
// Everything that goes under the reel on Instagram, in one piece.
export const fullCaption = (r) => [r.caption, r.hashtags?.join(' ')].filter(Boolean).join('\n\n').slice(0, 2200);
