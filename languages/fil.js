// Filipino, and the everyday mix of Filipino and English. EXPERIMENTAL.
// Kokoro has no Filipino voice, so Filipino words are spelled out in sounds the voice does know.
// It is understandable, but it has an accent. For a real Filipino voice, record your own lines in the app.
import en, { isEnglish } from './en.js';

const OURS = new Set(
  `ang ng sa na at ay mga ni si kay kina sina nina ako ka ko mo niya siya kami tayo kayo sila namin natin ninyo nila atin amin inyo kanila ito iyan iyon yan yun yon dito diyan doon to po opo ho ba pa din rin daw raw lang lamang naman nga man kasi dahil pero kung kapag pag para habang bago hanggang mula tungkol gaya tulad may mayroon meron wala walang hindi huwag wag oo sige ano anong sino sinong saan kailan bakit paano magkano ilan ilang alin lahat iba ibang isa isang dalawa tatlo apat lima anim pito walo siyam sampu piso pera bayad utang sweldo trabaho bahay tao bata nanay tatay kuya ate lola lolo aso pusa kain ulam kanin tubig gabi umaga araw bukas kahapon ngayon mamaya taon buwan linggo mahal mura ganda maganda pangit sarap masarap laki malaki liit maliit bilis mabilis bagal tama mali gusto ayaw alam kaya dapat pwede puwede talaga sobra lagi palagi minsan ulit muna agad basta baka siguro sana sayang salamat kumusta kamusta tara uwi alis dating bili bumili benta gawa ginawa sabi sinabi tanong sagot una huli dulo gitna taas baba loob labas harap likod buo hati tabi pila sari tindahan palengke jeep tricycle barangay kanto bang mang aba hay hoy ay eh ha e o i ta te be`.split(
    /\s+/,
  ),
);
const VOW = { a: 'a', e: 'ɛ', i: 'i', o: 'o', u: 'u' };
const CON = {
  b: 'b',
  c: 'k',
  d: 'd',
  f: 'f',
  g: 'ɡ',
  h: 'h',
  j: 'ʤ',
  k: 'k',
  l: 'l',
  m: 'm',
  n: 'n',
  p: 'p',
  q: 'k',
  r: 'ɾ',
  s: 's',
  t: 't',
  v: 'v',
  w: 'w',
  x: 'ks',
  y: 'j',
  z: 's',
};
const LAST =
  /(?:^(?:ako|siya|sila|kami|tayo|kayo|natin|namin|nila|niya|ngayon|bakit|hindi|kapag|dahil|maganda|mabilis|malaki|maliit|dalawa|walo|sampu|bumili|sinabi|ginawa|talaga|kaya|dapat|una|huli|ulit|agad|dito|doon|gabi|tama|mali|sana|muna|lagi|sige|isa|lima|ilan|sabi)$)/;
const NUM = 'isa dalawa tatlo apat lima anim pito walo siyam sampu'.split(' ');

const EXACT = { jeep: 'ʤˈip', jeepney: 'ʤˈipni' }; // borrowed words that aren't read the way they are spelled
export function filipinoSounds(word) {
  if (EXACT[word.toLowerCase()]) return EXACT[word.toLowerCase()];
  if (/^\p{L}{3,}-\p{L}{2,}$/u.test(word)) return word.split('-').map(filipinoSounds).join(''); // araw-araw: both halves keep their weight
  let w = word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z'-]/g, '')
    .replace(/^ng$/, 'nang')
    .replace(/^mga$/, 'manga')
    .replace(/^'?t$/, 'at');
  const out = [];
  const spots = [];
  for (let i = 0; i < w.length;) {
    const two = w.slice(i, i + 2);
    if (two === 'ng') {
      out.push('ŋ');
      i += 2;
    } else if (two === 'ts') {
      out.push('ʧ');
      i += 2;
    } else if (two === 'ay' && !'aeiou'.includes(w[i + 2] ?? '')) {
      spots.push(out.length);
      out.push('I');
      i += 2;
    } else if (two === 'aw' && !'aeiou'.includes(w[i + 2] ?? '')) {
      spots.push(out.length);
      out.push('W');
      i += 2;
    } else if (two === 'oy' && !'aeiou'.includes(w[i + 2] ?? '')) {
      spots.push(out.length);
      out.push('Y');
      i += 2;
    } else if (VOW[w[i]]) {
      spots.push(out.length);
      out.push(VOW[w[i]]);
      i++;
    } else {
      if (CON[w[i]]) out.push(CON[w[i]]);
      i++;
    }
  }
  if (spots.length) {
    const at = spots.length === 1 ? spots[0] : LAST.test(w) ? spots.at(-1) : spots.at(-2);
    out.splice(at, 0, 'ˈ');
  }
  return out.join('');
}
export default {
  name: 'fil',
  title: 'Filipino / Taglish (experimental)',
  voices: { dora: 'ef_dora', alex: 'em_alex', heart: 'af_heart', michael: 'am_michael' },
  defaultVoice: 'dora',
  sounds(words, sayAs = {}) {
    const as = new Map(Object.entries(sayAs).map(([k, v]) => [k.toLowerCase(), v])),
      clean = (w) => w.replace(/[^\p{L}\p{N}'₱$€£%-]/gu, ''),
      mark = (w) => w.match(/[.,!?;:…]+["”)]?$/)?.[0]?.[0] ?? '';
    const english = en.sounds(words, sayAs);
    return words.map((raw, i) => {
      const w = as.get(clean(raw).toLowerCase()) ?? clean(raw),
        l = w.toLowerCase();
      if (/\d/.test(w) && +w >= 1 && +w <= 10 && Number.isInteger(+w)) return filipinoSounds(NUM[+w - 1]) + mark(raw);
      if (/\d/.test(w)) return english[i];
      const root = l.split('-');
      if (root.length > 1 && root.some((p) => !OURS.has(p) && isEnglish(p) && p.length > 2))
        return (
          root.map((p) => (!OURS.has(p) && isEnglish(p) && p.length > 2 ? en.sounds([p])[0] : filipinoSounds(p))).join('') +
          mark(raw)
        ); // nag-edit, mag-post
      if (
        OURS.has(l) ||
        !isEnglish(w) ||
        (/^(nag|mag|pag|naka|maka|pinaka|ipa|kaka|mang|pang)[a-z]{3,}/.test(l) && !isEnglish(l))
      )
        return filipinoSounds(w) + mark(raw);
      return english[i];
    });
  },
};
