// What a voice has been through: a phone, a megaphone, a cave. Each takes a line's sound and gives back a new one.
// None of them moves a word, so captions still land. A longer sound at the end is only an echo dying away.
const TAU = Math.PI * 2;

// a second-order filter that keeps what's below or above a frequency
function pass(a, rate, freq, high, q = 0.8) {
  const w = (TAU * Math.min(freq, rate * 0.45)) / rate,
    c = Math.cos(w),
    k = Math.sin(w) / (2 * q),
    a0 = 1 + k,
    b1 = (high ? -1 - c : 1 - c) / a0,
    b0 = (high ? (1 + c) / 2 : (1 - c) / 2) / a0,
    a1 = (-2 * c) / a0,
    a2 = (1 - k) / a0;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return a.map((x) => {
    const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  });
}
const band = (a, rate, low, high, q) =>
  pass(pass(pass(pass(a, rate, low, true, q), rate, low, true), rate, high, false, q), rate, high, false);
const level = (a) => {
  let e = 0,
    n = 0;
  for (const v of a) if (Math.abs(v) > 0.01) ((e += v * v), n++);
  return Math.sqrt(e / Math.max(1, n));
};
// back to the loudness it came in with
const same = (a, was) => {
  const g = was / Math.max(1e-4, level(a));
  return a.map((v) => v * g);
};
const bite = (a, much) => a.map((v) => Math.tanh(v * much) / Math.tanh(much));
// hiss only while someone is talking, so the gaps stay clean and cuts stay easy to find
function hiss(a, rate, much, crackle = 0) {
  let env = 0,
    seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return a.map((v) => {
    env = Math.max(Math.abs(v), env * (1 - 7 / rate));
    const pop = crackle && next() < crackle / rate ? (next() - 0.5) * 0.35 : 0;
    return v + ((next() - 0.5) * much + pop) * Math.min(1, env * 12);
  });
}
function echo(a, rate, taps, tail, soft = 0.4) {
  const out = new Float32Array(a.length + Math.round(tail * rate));
  out.set(a);
  for (const [ms, g] of taps) {
    const d = Math.round((ms / 1000) * rate);
    let low = 0;
    for (let i = d; i < out.length; i++) {
      low += ((a[i - d] ?? 0) - low) * soft;
      out[i] += low * g;
    }
  }
  return out;
}
// reads the sound a little early or late, following `at` (seconds)
function bend(a, rate, at) {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) {
    const p = i - at(i / rate) * rate,
      j = Math.floor(p),
      f = p - j;
    if (j >= 0 && j + 1 < a.length) out[i] = a[j] * (1 - f) + a[j + 1] * f;
  }
  return out;
}
const add = (a, ...more) => a.map((v, i) => v + more.reduce((s, [b, g]) => s + (b[i] ?? 0) * g, 0));
const ring = (a, rate, hz, mix) => a.map((v, i) => v * (1 - mix) + v * Math.sin((TAU * hz * i) / rate) * mix * 1.6);
// a big space: many echoes, each a bit softer and duller than the last
const space = (seconds, first, gain) =>
  Array.from({ length: 26 }, (_, i) => [first + i * (seconds * 38) + ((i * 7919) % 23), gain * 0.86 ** i * (i % 2 ? -1 : 1)]);

export const through = {
  phone: (a, r) => hiss(bite(band(a, r, 380, 3100), 2.2), r, 0.006),
  headset: (a, r) => bite(band(a, r, 180, 5200), 1.8),
  intercom: (a, r) =>
    echo(
      bite(band(a, r, 420, 3600, 1.3), 1.6),
      r,
      [
        [24, 0.35],
        [47, 0.2],
      ],
      0.15,
    ),
  walkie: (a, r) => hiss(bite(band(a, r, 560, 2700, 1.4), 5), r, 0.03),
  megaphone: (a, r) =>
    echo(
      bite(band(a, r, 480, 4200, 1.6), 4),
      r,
      [
        [70, 0.22],
        [142, 0.12],
      ],
      0.2,
      0.7,
    ),
  speaker: (a, r) => bite(band(a, r, 300, 2900, 2.2), 3),
  radio: (a, r) => hiss(bite(band(a, r, 260, 4300, 1.1), 2.4), r, 0.012),
  gramophone: (a, r) =>
    hiss(
      band(
        bend(a, r, (t) => 0.0022 * (1 + Math.sin(TAU * 1.3 * t))),
        r,
        420,
        3700,
        1.5,
      ),
      r,
      0.02,
      34,
    ),
  tape: (a, r) =>
    hiss(
      pass(
        bend(a, r, (t) => 0.0016 * (1 + Math.sin(TAU * 0.9 * t)) + 0.00025 * (1 + Math.sin(TAU * 7.5 * t))),
        r,
        5200,
        false,
      ),
      r,
      0.008,
    ),
  robot: (a, r) => bite(add(ring(a, r, 62, 0.72), [bend(a, r, () => 0.0075), 0.55], [bend(a, r, () => 0.015), 0.35]), 1.5),
  computer: (a, r) =>
    add(a, [bend(a, r, () => 0.011), 0.42], [bend(a, r, (t) => 0.0045 + 0.0015 * Math.sin(TAU * 0.6 * t)), 0.5]),
  ship: (a, r) => echo(ring(band(a, r, 180, 6500), r, 31, 0.28), r, space(0.5, 26, 0.24), 0.35),
  alien: (a, r) => add(ring(a, r, 118, 0.5), [bend(a, r, (t) => 0.006 + 0.0045 * Math.sin(TAU * 4.6 * t)), 0.8]),
  metal: (a, r) =>
    echo(
      add(bite(a, 2.2), [ring(a, r, 44, 1), 0.5]),
      r,
      [
        [9, 0.5],
        [18, 0.36],
        [27, 0.26],
        [36, 0.18],
        [120, 0.16],
      ],
      0.3,
      0.8,
    ),
  cave: (a, r) => echo(a, r, space(1.6, 48, 0.3), 1.0, 0.24),
  church: (a, r) => echo(a, r, space(1.1, 30, 0.26), 0.8, 0.34),
  stadium: (a, r) =>
    echo(
      band(a, r, 220, 5200),
      r,
      [
        [185, 0.42],
        [370, 0.22],
        [555, 0.1],
      ],
      0.7,
      0.3,
    ),
  station: (a, r) =>
    echo(
      band(a, r, 360, 3900, 1.2),
      r,
      [
        [62, 0.4],
        [131, 0.3],
        [203, 0.2],
        [290, 0.12],
      ],
      0.45,
      0.4,
    ),
  water: (a, r) =>
    pass(
      pass(
        bend(a, r, (t) => 0.0035 * (1 + Math.sin(TAU * 1.9 * t))),
        r,
        900,
        false,
        1.2,
      ),
      r,
      1500,
      false,
    ),
  memory: (a, r) =>
    echo(
      add(pass(a, r, 4200, false), [bend(a, r, (t) => 0.014 + 0.003 * Math.sin(TAU * 0.5 * t)), 0.38]),
      r,
      space(0.8, 34, 0.2),
      0.6,
      0.3,
    ),
  together: (a, r) =>
    add(
      a,
      [bend(a, r, (t) => 0.022 + 0.004 * Math.sin(TAU * 0.7 * t)), 0.72],
      [bend(a, r, (t) => 0.036 + 0.005 * Math.sin(TAU * 0.53 * t + 1)), 0.62],
      [bend(a, r, (t) => 0.012 + 0.003 * Math.sin(TAU * 0.9 * t + 2)), 0.62],
    ),
};
export const goThrough = (a, rate, name) => (through[name] ? same(through[name](a, rate), level(a)) : a);
