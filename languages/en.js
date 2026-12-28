// English: turns written words into the sounds the voice reads.
//
// The word lists and the rules for word endings are adapted from Misaki
// (https://github.com/hexgrad/misaki, Apache License 2.0). See CREDITS.md.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const load = (n) => JSON.parse(gunzipSync(readFileSync(new URL(`./data/${n}.json.gz`, import.meta.url))).toString('utf8'));
let main, more;
const ready = () => {
  main ??= new Map(Object.entries(load('en-main')));
  more ??= new Map(Object.entries(load('en-more')));
};

const VOWELS = 'AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻ',
  TAP = 'AIOWYiuæɑəɛɪɹʊʌ';
// Words newer than the word lists.
const NEW = {
  tiktok: 'tˈɪktˌɑk',
  capcut: 'kˈæpkˌʌt',
  vlogger: 'vlˈɑɡəɹ',
  vloggers: 'vlˈɑɡəɹz',
  github: 'ɡˈɪthˌʌb',
  reelmaker: 'ɹˈilmˌAkəɹ',
  chatgpt: 'ʧˈætʤˌipˌitˈi',
  selfie: 'sˈɛlfi',
};

// ---------- numbers
const ONES =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
    ' ',
  );
const TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
export function numberWords(n) {
  n = Math.abs(Math.trunc(n));
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numberWords(n % 100) : '');
  for (const [v, w] of [
    [1e12, 'trillion'],
    [1e9, 'billion'],
    [1e6, 'million'],
    [1e3, 'thousand'],
  ])
    if (n >= v) return numberWords(Math.floor(n / v)) + ' ' + w + (n % v ? ' ' + numberWords(n % v) : '');
}
const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const ordinal = (n) => {
  const p = numberWords(n).split(' '),
    l = p.pop();
  return [...p, ORD[l] ?? (l.endsWith('y') ? l.slice(0, -1) + 'ieth' : l + 'th')].join(' ');
};
const year = (n) => {
  const a = Math.floor(n / 100),
    b = n % 100;
  if ((n >= 2000 && n < 2010) || (!b && a % 10 === 0)) return numberWords(n);
  return numberWords(a) + ' ' + (b ? (b < 10 ? 'oh ' : '') + numberWords(b) : 'hundred');
};
const MONEY = {
  '₱': ['peso', 'pesos', 'centavos'],
  $: ['dollar', 'dollars', 'cents'],
  '€': ['euro', 'euros', 'cents'],
  '£': ['pound', 'pounds', 'pence'],
  '¥': ['yen', 'yen', ''],
  '₹': ['rupee', 'rupees', 'paise'],
};
const decimal = (s) => {
  const [a, b] = s.split('.');
  return numberWords(+a || 0) + (b ? ' point ' + [...b].map((c) => ONES[+c]).join(' ') : '');
};
const UNIT = {
  k: 'thousand',
  m: 'million',
  b: 'billion',
  x: 'times',
  '%': 'percent',
  s: 'seconds',
  kg: 'kilos',
  km: 'kilometers',
  mb: 'megabytes',
  gb: 'gigabytes',
  px: 'pixels',
  fps: 'frames per second',
  am: 'A M',
  pm: 'P M',
};

// Spells out anything with a digit in it. Returns null when there is none.
export function spellOut(tok) {
  let m;
  const t = tok.replace(/,(?=\d{3})/g, '');
  if (!/\d/.test(t)) return null;
  if ((m = t.match(/^(\d{1,2}):(\d\d)(am|pm)?$/i)))
    return [
      numberWords(+m[1]),
      +m[2] ? (+m[2] < 10 ? 'oh ' : '') + numberWords(+m[2]) : m[3] ? '' : "o'clock",
      m[3] ? UNIT[m[3].toLowerCase()] : '',
    ]
      .filter(Boolean)
      .join(' ');
  if (t === '24/7') return 'twenty four seven';
  if ((m = t.match(/^(\d+)\/(\d+)$/)))
    return `${numberWords(+m[1])} ${m[1] === '1' && m[2] === '2' ? 'half' : 'out of ' + numberWords(+m[2])}`;
  if ((m = t.match(/^([₱$€£¥₹])(\d*\.?\d+)([kmb])?$/i))) {
    const [one, many, small] = MONEY[m[1]],
      n = +m[2];
    if (m[3]) return `${decimal(m[2])} ${UNIT[m[3].toLowerCase()]} ${many}`;
    const whole = Math.floor(n),
      rest = Math.round((n - whole) * 100);
    return [
      whole || !rest ? `${numberWords(whole)} ${whole === 1 ? one : many}` : '',
      rest ? `${whole ? 'and ' : ''}${numberWords(rest)} ${small}` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
  if ((m = t.match(/^(\d+)(st|nd|rd|th)$/i))) return ordinal(+m[1]);
  if ((m = t.match(/^#(\d+)$/))) return 'number ' + numberWords(+m[1]);
  if ((m = t.match(/^(\d{4})(s)?$/)) && +m[1] > 1099 && +m[1] < 2100 && !/,/.test(tok)) {
    const y = year(+m[1]);
    return m[2] ? y.replace(/y$/, 'ies') : y;
  }
  if ((m = t.match(/^(\d*\.?\d+)([a-z%]+)?$/i))) {
    const u = (m[2] ?? '').toLowerCase();
    if (!u || UNIT[u]) return `${decimal(m[1])}${u ? ' ' + UNIT[u] : ''}`;
  }
  if ((m = t.match(/^(\d+)[–-](\d+)$/))) return `${numberWords(+m[1])} to ${numberWords(+m[2])}`;
  return t
    .split(/(\d+)/)
    .filter(Boolean)
    .map((p) => (/\d/.test(p) ? numberWords(+p) : p.replace(/[^\p{L}']/gu, ' ')))
    .join(' ');
}

// ---------- letters to sounds, for names and made-up words no list has
const LTS = [
  ['tion', 'ʃən'],
  ['sion', 'ʒən'],
  ['ough', 'O'],
  ['augh', 'ɔ'],
  ['igh', 'I'],
  ['tch', 'ʧ'],
  ['sch', 'sk'],
  ['ee', 'i'],
  ['ea', 'i'],
  ['oo', 'u'],
  ['ou', 'W'],
  ['ow', 'O'],
  ['oi', 'Y'],
  ['oy', 'Y'],
  ['ai', 'A'],
  ['ay', 'A'],
  ['au', 'ɔ'],
  ['aw', 'ɔ'],
  ['ey', 'i'],
  ['ie', 'i'],
  ['ch', 'ʧ'],
  ['sh', 'ʃ'],
  ['th', 'θ'],
  ['ph', 'f'],
  ['ck', 'k'],
  ['ng', 'ŋ'],
  ['qu', 'kw'],
  ['wh', 'w'],
  ['wr', 'ɹ'],
  ['kn', 'n'],
  ['gg', 'ɡ'],
  ['ce', 'sɛ'],
  ['ci', 'sɪ'],
  ['cy', 'si'],
  ['ge', 'ʤɛ'],
  ['ar', 'ɑɹ'],
  ['er', 'əɹ'],
  ['ir', 'ɜɹ'],
  ['or', 'ɔɹ'],
  ['ur', 'ɜɹ'],
  ['a', 'æ'],
  ['b', 'b'],
  ['c', 'k'],
  ['d', 'd'],
  ['e', 'ɛ'],
  ['f', 'f'],
  ['g', 'ɡ'],
  ['h', 'h'],
  ['i', 'ɪ'],
  ['j', 'ʤ'],
  ['k', 'k'],
  ['l', 'l'],
  ['m', 'm'],
  ['n', 'n'],
  ['o', 'ɑ'],
  ['p', 'p'],
  ['q', 'k'],
  ['r', 'ɹ'],
  ['s', 's'],
  ['t', 't'],
  ['u', 'ʌ'],
  ['v', 'v'],
  ['w', 'w'],
  ['x', 'ks'],
  ['y', 'j'],
  ['z', 'z'],
];
function guess(word) {
  let w = word
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^a-z]/g, ''),
    out = '';
  if (!w) return '';
  let magic = w.match(/^(.*[^aeiou])([aeiou])([^aeiouwxy])e$/),
    tail = '';
  if (magic) {
    w = magic[1];
    tail = { a: 'A', e: 'i', i: 'I', o: 'O', u: 'u' }[magic[2]] + (LTS.find(([k]) => k === magic[3])?.[1] ?? '');
  }
  while (w) {
    if (w === 'y') {
      out += out ? 'i' : 'j';
      break;
    }
    if (w === 'a' && out) {
      out += 'ə';
      break;
    }
    if (w === 'o' && out) {
      out += 'O';
      break;
    }
    if (w[0] === w[1] && !/[aeiou]/.test(w[0])) {
      w = w.slice(1);
      continue;
    }
    const [k, v] = LTS.find(([k]) => w.startsWith(k));
    out += v;
    w = w.slice(k.length);
  }
  out += tail;
  const i = [...out].findIndex((c) => VOWELS.includes(c));
  return i < 0 ? out : [...out].slice(0, i).join('') + 'ˈ' + [...out].slice(i).join('');
}

// ---------- looking words up
const AFTER_VERB = new Set(
  "to will can could would should must might may don't didn't doesn't can't won't you i we they let's please never always just and then".split(
    ' ',
  ),
);
const AFTER_NOUN = new Set(
  'a an the my your his her their our this that these those one each every some no any new good bad old first last own'.split(
    ' ',
  ),
);
const pick = (v, prev) => {
  if (typeof v === 'string' || v == null) return v;
  if (AFTER_NOUN.has(prev)) return v.NOUN ?? v.ADJ ?? v.DEFAULT;
  if (AFTER_VERB.has(prev)) return v.VERB ?? v.VB ?? v.DEFAULT;
  return v.DEFAULT;
};
const raw = (w) =>
  main.get(w) ??
  main.get(w.toLowerCase()) ??
  main.get(w[0]?.toUpperCase() + w.slice(1).toLowerCase()) ??
  more.get(w) ??
  more.get(w.toLowerCase()) ??
  more.get(w[0]?.toUpperCase() + w.slice(1).toLowerCase());
const known = (w) => w.length > 1 && raw(w) != null;
const get = (w, prev) => pick(raw(w), prev);
const addS = (p) => p + ('ptkfθ'.includes(p.at(-1)) ? 's' : 'szʃʒʧʤ'.includes(p.at(-1)) ? 'ᵻz' : 'z');
const addEd = (p) =>
  'pkfθʃsʧ'.includes(p.at(-1))
    ? p + 't'
    : p.at(-1) === 'd'
      ? p + 'ᵻd'
      : p.at(-1) !== 't'
        ? p + 'd'
        : TAP.includes(p.at(-2))
          ? p.slice(0, -1) + 'ɾᵻd'
          : p + 'ᵻd';
const addIng = (p) => (p.at(-1) === 't' && TAP.includes(p.at(-2)) ? p.slice(0, -1) + 'ɾɪŋ' : p + 'ɪŋ');
const letters = (w) => {
  const p = [...w]
    .map((c) => pick(main.get(c.toUpperCase()), ''))
    .join('')
    .replaceAll('ˈ', 'ˌ');
  const i = p.lastIndexOf('ˌ');
  return p.slice(0, i) + 'ˈ' + p.slice(i + 1);
};

function lookup(w, prev, nextVowel) {
  const l = w.toLowerCase();
  if (l === 'a') return 'ɐ';
  if (l === 'an') return 'ɐn';
  if (l === 'the') return nextVowel ? 'ði' : 'ðə';
  if (l === 'to') return nextVowel == null ? 'tu' : nextVowel ? 'tʊ' : 'tə';
  if (w === 'I') return 'ˌI';
  if (NEW[l]) return NEW[l];
  if (l === 'read' && /^(have|has|had|i've|already|was|were)$/.test(prev)) return 'ɹˈɛd';
  if (/^[A-Z]{2,5}$/.test(w) && !known(l) && !main.has(w)) return letters(w);
  if (/^[A-Z](\.[A-Z])+\.?$/.test(w)) return letters(w.replace(/\./g, ''));
  if (w.length === 1 && /[a-z]/i.test(w)) return pick(main.get(w.toUpperCase()), '');
  if (known(w)) return get(w, prev);
  const cut = (n, add = '') => w.slice(0, -n) + add;
  if (/[^s]s$/i.test(w) && known(cut(1))) return addS(get(cut(1), prev));
  if (/'s$|es$/i.test(w) && known(cut(2))) return addS(get(cut(2), prev));
  if (/ies$/i.test(w) && known(cut(3, 'y'))) return addS(get(cut(3, 'y'), prev));
  if (/[^d]d$/i.test(w) && known(cut(1))) return addEd(get(cut(1), prev));
  if (/ed$/i.test(w) && known(cut(2))) return addEd(get(cut(2), prev));
  if (/([a-z])\1ed$/i.test(w) && known(cut(3))) return addEd(get(cut(3), prev));
  if (/ied$/i.test(w) && known(cut(3, 'y'))) return addEd(get(cut(3, 'y'), prev));
  if (/ing$/i.test(w)) for (const s of [cut(3), cut(3, 'e'), cut(4)]) if (known(s)) return addIng(get(s, prev));
  if (/er$/i.test(w)) for (const s of [cut(2), cut(1), cut(3)]) if (known(s)) return get(s, prev) + 'əɹ';
  if (/ly$/i.test(w) && known(cut(2))) return get(cut(2), prev) + 'li';
  if (/n't$/i.test(w) && known(cut(3))) return get(cut(3), prev) + 'ᵊnt';
  for (let i = w.length - 3; i >= 3; i--)
    if (known(w.slice(0, i)) && known(w.slice(i))) return get(w.slice(0, i), '') + get(w.slice(i), '').replaceAll('ˈ', 'ˌ');
  return guess(w);
}

// Is this an everyday English word? Other languages use it for mixed sentences.
export const isEnglish = (w) => {
  ready();
  return w.length > 1 && typeof (main.get(w) ?? main.get(w.toLowerCase())) !== 'undefined';
};

export default {
  name: 'en',
  title: 'English',
  voices: {
    heart: 'af_heart',
    bella: 'af_bella',
    nicole: 'af_nicole',
    michael: 'am_michael',
    fenrir: 'am_fenrir',
    puck: 'am_puck',
    emma: 'bf_emma',
    george: 'bm_george',
  },
  defaultVoice: 'heart',
  // One entry per written word, in order: the sounds for that word plus its punctuation.
  sounds(words, sayAs = {}) {
    ready();
    const as = new Map(Object.entries(sayAs).map(([k, v]) => [k.toLowerCase(), v]));
    const out = new Array(words.length);
    let nextVowel = null;
    for (let i = words.length - 1; i >= 0; i--) {
      const w = words[i].replace(/[’‘]/g, "'").replace(/\*/g, '');
      const lead = w.match(/^["“(]*/)[0],
        end = w.match(/[.,!?;:…"”)—]*$/)[0];
      let core = w.slice(lead.length, w.length - end.length) || '';
      core = as.get(core.toLowerCase()) ?? core;
      const prev = (words[i - 1] ?? '').toLowerCase().replace(/[^a-z']/g, '');
      const text =
        core === '&'
          ? 'and'
          : core === '+'
            ? 'plus'
            : core === '='
              ? 'equals'
              : core === '×'
                ? 'times'
                : (spellOut(core) ?? core);
      const parts = text.split(/[\s/–-]+/).filter(Boolean);
      const bits = [];
      let nv = end && /[.,!?;:—…]/.test(end) ? null : nextVowel;
      for (let j = parts.length - 1; j >= 0; j--) {
        const p = lookup(parts[j].replace(/^'+|[^\p{L}'.]+$/gu, ''), j ? parts[j - 1].toLowerCase() : prev, nv) ?? '';
        bits.unshift(p);
        const first = [...p].find((c) => !'ˈˌ'.includes(c));
        nv = first ? VOWELS.includes(first) || first === 'ɐ' : nv;
      }
      nextVowel = nv;
      const mark = /[?]/.test(end)
        ? '?'
        : /[!]/.test(end)
          ? '!'
          : /…/.test(end)
            ? '…'
            : /[.]/.test(end)
              ? '.'
              : /[,]/.test(end)
                ? ','
                : /[;:]/.test(end)
                  ? end.match(/[;:]/)[0]
                  : /—/.test(w)
                    ? '—'
                    : '';
      out[i] = bits.filter(Boolean).join(' ') + mark;
    }
    return out;
  },
};
