// What happens to a line after the voice has read it: pitch, pauses, warmth and room.
// Everything here moves the word times along with the sound, so captions stay on the word.
import { goThrough } from './through.js';
const db = (v) => 10 ** (v / 20);

// Playing a line faster raises the voice. The line was read slower by the same amount first,
// so the talking speed comes out unchanged.
export function pitched({ audio, words }, by) {
  if (!by || by === 1) return { audio, words };
  const n = Math.floor(audio.length / by),
    out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * by,
      j = Math.floor(p),
      f = p - j;
    out[i] = (audio[j] ?? 0) * (1 - f) + (audio[j + 1] ?? 0) * f;
  }
  return { audio: out, words: words.map((w) => ({ ...w, start: w.start / by, end: w.end / by })) };
}

// Adds a breath after commas and full stops, at the quietest point between the two words.
// hold: words to rest on for a moment, whatever comes after them.
const bare = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
export function breaths({ audio, words }, rate, extra = 0, hold = []) {
  if (!extra && !hold.length) return { audio, words };
  const cuts = [];
  words.slice(0, -1).forEach((w, i) => {
    const mark = w.text.match(/[.,;:!?…]["”)]?$/)?.[0]?.[0],
      rest = hold.includes(bare(w.text)) ? 0.2 : 0;
    if (!(mark && extra) && !rest) return;
    const from = Math.floor(Math.max(w.start, w.end - 0.06) * rate),
      to = Math.min(audio.length - 1, Math.ceil((words[i + 1].start + 0.04) * rate)),
      n = Math.round(rate * 0.01);
    let at = from,
      low = Infinity;
    for (let k = from; k + n <= to; k += n >> 1) {
      let e = 0;
      for (let q = k; q < k + n; q++) e += audio[q] ** 2;
      if (e < low) [low, at] = [e, k + (n >> 1)];
    }
    if (Math.sqrt(low / n) < 0.02)
      cuts.push({ at, len: Math.round(rate * (rest + (mark ? extra * (',;:'.includes(mark) ? 0.7 : 1.3) : 0))), after: i });
  });
  const out = new Float32Array(audio.length + cuts.reduce((a, c) => a + c.len, 0)),
    ease = Math.round(rate * 0.004);
  let read = 0,
    write = 0;
  for (const c of [...cuts, { at: audio.length, len: 0 }]) {
    const part = audio.slice(read, c.at);
    if (c.len) for (let k = 0; k < ease && k < part.length; k++) part[part.length - 1 - k] *= k / ease;
    if (read) for (let k = 0; k < ease && k < part.length; k++) part[k] *= k / ease;
    out.set(part, write);
    write += part.length + c.len;
    read = c.at;
  }
  let moved = 0;
  const later = words.map((w, i) => {
    const r = { ...w, start: w.start + moved, end: w.end + moved };
    const c = cuts.find((q) => q.after === i);
    if (c) moved += c.len / rate;
    return r;
  });
  return { audio: out, words: later };
}

// Leans on a few words: a little louder, easing in and out so it never clicks.
export function lean({ audio, words }, rate, stress = []) {
  if (!stress.length) return { audio, words };
  const out = Float32Array.from(audio),
    ease = 0.05 * rate,
    up = db(3.2) - 1;
  for (const w of words)
    if (stress.includes(bare(w.text))) {
      const a = Math.floor(w.start * rate),
        b = Math.min(audio.length, Math.ceil(w.end * rate));
      for (let i = a; i < b; i++) out[i] *= 1 + up * Math.min(1, (i - a) / ease, (b - i) / ease);
    }
  return { audio: out, words };
}

// A shelf filter: lifts everything below (low) or above (high) a frequency.
function shelf(a, rate, freq, gain, high) {
  const A = 10 ** (gain / 40),
    w = (2 * Math.PI * freq) / rate,
    c = Math.cos(w),
    k = (Math.sin(w) / 2) * Math.SQRT2 * 2 * Math.sqrt(A) * 0.7071,
    s = high ? -1 : 1;
  const b0 = A * (A + 1 - s * (A - 1) * c + k),
    b1 = s * 2 * A * (A - 1 - s * (A + 1) * c),
    b2 = A * (A + 1 - s * (A - 1) * c - k),
    a0 = A + 1 + s * (A - 1) * c + k,
    a1 = s * -2 * (A - 1 + s * (A + 1) * c),
    a2 = A + 1 + s * (A - 1) * c - k;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return a.map((x) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  });
}
function squash(a, rate, much) {
  // turns loud moments down and brings the whole thing back up
  let env = 0;
  const up = Math.exp(-1 / (rate * 0.004)),
    down = Math.exp(-1 / (rate * 0.09)),
    line = 0.09;
  return a.map((v) => {
    const x = Math.abs(v);
    env = x > env ? x + (env - x) * up : x + (env - x) * down;
    const g = env > line ? (line / env) ** (0.65 * much) : 1;
    return v * g * db(5 * much);
  });
}
// A few quick echoes off nearby walls. The tail is short, so it never runs into the next line.
function room(a, rate, much) {
  const out = Float32Array.from(a);
  for (const [ms, g] of [
    [11, 0.34],
    [17, -0.27],
    [23, 0.24],
    [31, -0.2],
    [43, 0.17],
    [59, -0.12],
    [71, 0.09],
  ]) {
    const d = Math.round((rate * ms) / 1000);
    let low = 0;
    for (let i = d; i < a.length; i++) {
      low += (a[i - d] - low) * 0.45;
      out[i] += low * g * much * 1.6;
    }
  }
  return out;
}
export function shape(line, rate, style = {}, read = null) {
  let r = lean(breaths(pitched(line, style.pitch), rate, style.pause, read?.hold), rate, read?.stress),
    a = r.audio;
  if (style.warm) a = shelf(a, rate, 220, style.warm, false);
  if (style.bright) a = shelf(a, rate, 3400, style.bright, true);
  if (style.squash) a = squash(a, rate, style.squash);
  if (style.room) a = room(a, rate, style.room);
  if (style.through) a = goThrough(a, rate, style.through);
  let top = 0;
  for (const v of a) top = Math.max(top, Math.abs(v));
  if (top > 0.98) a = a.map((v) => (v * 0.98) / top);
  return { audio: a, words: r.words };
}
