// Gets every line spoken: by the built-in voice, or from the person's own recording.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { languages, voices } from '../pieces.js';
import { ffmpeg } from '../ffmpeg.js';
import { voiced } from '../timeline.js';
import { shape } from './tone.js';

const PAUSE = { ',': 0.5, ';': 0.6, ':': 0.6, '.': 1, '!': 1, '?': 1, '…': 1.1 };
// With a recording there are no exact word times, so share the talking parts out by word length.
// Silences are skipped, so a pause in the middle doesn't push the captions ahead.
export function guessWords(text, audio, rate) {
  const words = text.split(/\s+/).filter(Boolean),
    [a, b] = voiced(audio, rate),
    n = Math.round(rate * 0.02),
    talk = [];
  for (let t = Math.round(a * rate); t + n <= b * rate; t += n) {
    let e = 0;
    for (let k = t; k < t + n; k++) e += audio[k] ** 2;
    if (Math.sqrt(e / n) > 0.01) talk.push(t / rate);
  }
  const w = words.map((q) => 1.2 + q.replace(/[^\p{L}\p{N}]/gu, '').length),
    sum = w.reduce((x, y) => x + y, 0);
  let at = 0;
  return words.map((q, i) => {
    const s = talk[Math.min(talk.length - 1, Math.floor((at / sum) * talk.length))] ?? a;
    at += w[i];
    const e = talk[Math.min(talk.length - 1, Math.ceil((at / sum) * talk.length) - 1)] ?? b;
    return { text: q, start: s, end: Math.max(s + 0.05, e + 0.02) };
  });
}
export async function loadRecording(file) {
  const { out } = await ffmpeg(['-i', file, '-ac', '1', '-ar', '24000', '-f', 'f32le', '-'], { binary: true });
  const a = new Float32Array(out.buffer.slice(out.byteOffset, out.byteOffset + (out.length - (out.length % 4))));
  let top = 0;
  for (const v of a) top = Math.max(top, Math.abs(v));
  if (top < 0.02) throw new Error('That recording is silent.');
  const g = 0.7 / top;
  for (let i = 0; i < a.length; i++) a[i] *= g;
  return a;
}

// Who reads scene i, and how. A voice style brings its own voice, unless a voice was picked by name as well.
export function voiceFor(reel, style, i) {
  const L = languages[reel.language] ?? languages.en,
    own = voices[reel.scenes?.[i]?.voiceStyle];
  if (own) return { L, way: own, voice: own.blend[L.name] ?? own.blend.en };
  const other = Boolean(style.turns && i % 2),
    picked = reel.voiceStyle || (reel.voice ? null : style.voiceStyle), // nothing picked: the look has a voice that suits it
    way = voices[other ? (reel.voiceStyle2 ?? picked) : picked] ?? null;
  if (way && !(other ? reel.voice2 : reel.voice) && !(other && !reel.voiceStyle2))
    return { L, way, voice: way.blend[L.name] ?? way.blend.en };
  const first = reel.voice && L.voices[reel.voice] ? reel.voice : L.defaultVoice,
    names = Object.keys(L.voices);
  const second =
    reel.voice2 && L.voices[reel.voice2]
      ? reel.voice2
      : first === 'michael'
        ? 'heart'
        : names.includes('michael')
          ? 'michael'
          : (names.find((n) => n !== first) ?? first);
  return { L, way, voice: L.voices[other ? second : first] };
}
export async function speakLines(reel, style, cacheDir, onStep = () => {}) {
  mkdirSync(cacheDir, { recursive: true });
  const out = [];
  for (const [i, sc] of reel.scenes.entries()) {
    onStep(i / reel.scenes.length);
    if (!sc.say) {
      out.push(null);
      continue;
    }
    if (sc.recording) {
      const f = path.resolve(cacheDir, '..', path.basename(sc.recording));
      if (!existsSync(f))
        throw new Error(`Scene ${i + 1}: the recording is missing. Record it again, or use the built-in voice.`);
      const audio = await loadRecording(f);
      out.push({ audio, rate: 24000, words: guessWords(sc.say, audio, 24000) });
      continue;
    }
    const { L, voice, way } = voiceFor(reel, style, i),
      words = sc.say.split(/\s+/).filter(Boolean),
      sounds = L.sounds(words, reel.sayAs),
      read = sc.read,
      speed = (reel.speed ?? way?.speed ?? 1.08) * (read?.speed ?? 1);
    const key = createHash('sha1')
        .update(JSON.stringify([sounds, voice, speed, 2, ...(way ? [way] : []), ...(read ? [read] : [])]))
        .digest('hex')
        .slice(0, 16),
      f = path.join(cacheDir, key);
    if (existsSync(f + '.json') && existsSync(f + '.f32')) {
      const b = readFileSync(f + '.f32');
      out.push({
        audio: new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)),
        rate: 24000,
        gap: way?.gap ?? 0,
        words: JSON.parse(readFileSync(f + '.json', 'utf8')).map((w, k) => ({ ...w, text: words[k] })),
      });
      continue;
    }
    const { speak } = await import('./kokoro.js'),
      r = shape(await speak({ words, sounds, voice, speed: speed / (way?.pitch ?? 1) }), 24000, way ?? {}, read);
    writeFileSync(f + '.f32', Buffer.from(r.audio.buffer));
    writeFileSync(f + '.json', JSON.stringify(r.words));
    out.push({ audio: r.audio, rate: 24000, gap: way?.gap ?? 0, words: r.words });
  }
  return out;
}
// Rough timing without a voice, for previews that have to be quick.
export function quickLines(reel) {
  return reel.scenes.map((sc) => {
    if (!sc.say) return null;
    const words = sc.say.split(/\s+/).filter(Boolean),
      rate = 24000;
    let t = 0.05;
    const timed = words.map((q) => {
      const d = 0.14 + q.length * 0.05,
        w = { text: q, start: t, end: t + d };
      t += d + (PAUSE[q.at(-1)] ? 0.25 : 0.02);
      return w;
    });
    return { audio: new Float32Array(Math.ceil((t + 0.1) * rate)).fill(0.1, 0, Math.floor(t * rate)), rate, words: timed };
  });
}
// A short line in one voice, so people can listen before they pick.
export const SAMPLE = {
  en: 'The driver never asked why. But every morning, this boy paid for two seats.',
  fil: 'Araw-araw, dalawang upuan ang binabayaran ng bata sa jeep.',
};
export async function sample(voiceStyle, language = 'en', say = SAMPLE[language] ?? SAMPLE.en, dir) {
  const [l] = await speakLines({ voiceStyle, language, scenes: [{ say }] }, {}, dir);
  return l;
}
