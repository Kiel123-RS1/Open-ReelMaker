// The built-in voice: Kokoro (open weights, Apache 2.0), running on this computer.
// No account, no key, no per-minute cost, and nothing you write leaves the machine.
import ort from 'onnxruntime-node';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { voiceFiles } from './download.js';

export const RATE = 24000;
const STEP = 600; // the voice counts time in steps of 600 samples (25 ms)
const LENGTHS = '/encoder/Clip_output_0';
const symbols = JSON.parse(readFileSync(new URL('./symbols.json', import.meta.url), 'utf8'));

// The model works out how long each sound lasts but doesn't hand it over. A model file is a
// protobuf message, and appending one more "output" to a message is legal, so we do that in
// memory. That is how captions land on the exact word without a second, listening model.
function askForLengths(model) {
  const field = (n, b) => Buffer.concat([Buffer.from([(n << 3) | 2, b.length]), b]);
  const info = Buffer.concat([field(1, Buffer.from(LENGTHS)), field(2, field(1, Buffer.from([8, 1])))]);
  return Buffer.concat([model, field(7, field(12, info))]);
}

function readVoices(buf) {
  const out = new Map();
  let end = buf.length - 22;
  while (buf.readUInt32LE(end) !== 0x06054b50) end--;
  let p = buf.readUInt32LE(end + 16);
  const n = buf.readUInt16LE(end + 10);
  for (let i = 0; i < n; i++) {
    const method = buf.readUInt16LE(p + 10),
      size = buf.readUInt32LE(p + 20),
      nl = buf.readUInt16LE(p + 28),
      at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl);
    const start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28);
    out.set(name.replace(/\.npy$/, ''), () => {
      let d = buf.subarray(start, start + size);
      if (method === 8) d = inflateRawSync(d);
      const head = 10 + d.readUInt16LE(8),
        a = d.subarray(head);
      return new Float32Array(a.buffer.slice(a.byteOffset, a.byteOffset + a.length));
    });
    p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
}

let engine;
async function start() {
  const f = await voiceFiles();
  const session = await ort.InferenceSession.create(askForLengths(await readFile(f.model)), { logSeverityLevel: 3 });
  return { session, voices: readVoices(await readFile(f.voices)) };
}

// words: the written words. sounds: one string of sounds per word.
export async function speak({ words, sounds, voice, speed = 1 }) {
  engine ??= start();
  const { session, voices } = await engine;
  const mix = typeof voice === 'string' ? { [voice]: 1 } : voice; // one voice, or a blend: { af_heart: 0.7, af_river: 0.3 }
  for (const v of Object.keys(mix)) if (!voices.has(v)) throw new Error(`There is no voice called "${v}".`);
  const ids = [],
    owner = [];
  sounds.forEach((s, i) => {
    for (const c of (i ? ' ' : '') + s)
      if (symbols[c] != null) {
        ids.push(symbols[c]);
        owner.push(c === ' ' && owner.length && s && c + s !== ' ' + s ? owner.at(-1) : i);
      }
  });
  if (ids.length > 505) throw new Error('This line is too long for one breath. Split it into two scenes.');
  const tone = new Float32Array(256),
    whole = Object.values(mix).reduce((a, b) => a + b, 0);
  for (const [v, part] of Object.entries(mix)) {
    const table = voices.get(v)(),
      at = Math.min(ids.length, table.length / 256 - 1) * 256;
    for (let i = 0; i < 256; i++) tone[i] += (table[at + i] * part) / whole;
  }
  const r = await session.run({
    tokens: new ort.Tensor('int64', BigInt64Array.from([0, ...ids, 0].map(BigInt)), [1, ids.length + 2]),
    style: new ort.Tensor('float32', tone, [1, 256]),
    speed: new ort.Tensor('float32', [speed], [1]),
  });
  const audio = Float32Array.from(r.audio.data),
    lens = Array.from(r[LENGTHS].data, Number);
  const times = words.map((text) => ({ text, start: Infinity, end: 0 }));
  let t = lens[0];
  ids.forEach((id, k) => {
    const o = times[owner[k]],
      silent = id === symbols[' '];
    if (!silent) {
      o.start = Math.min(o.start, (t * STEP) / RATE);
      if (!/[.,!?;:…—]/.test(sounds[owner[k]].at(-1)) || k + 1 === ids.length || owner[k + 1] === owner[k])
        o.end = Math.max(o.end, ((t + lens[k + 1]) * STEP) / RATE);
    }
    t += lens[k + 1];
  });
  times.forEach((o, i) => {
    if (o.start === Infinity) {
      o.start = o.end = i ? times[i - 1].end : 0;
    }
    if (o.end < o.start) o.end = o.start + 0.05;
  });
  return { audio, words: times };
}
