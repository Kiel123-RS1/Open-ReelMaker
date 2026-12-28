// Small synthesizers. All music and sound effects are made here from maths, so there is nothing to license.
import { rng } from '../draw/kit.js';
export const SR = 48000;
const hz = (n) =>
  typeof n === 'number'
    ? 440 * 2 ** ((n - 69) / 12)
    : (() => {
        const m = n.match(/^([A-G])([#b]?)(-?\d)$/);
        return hz(
          { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12,
        );
      })();

// A track you can play notes into. Times are in seconds.
export function track(seconds) {
  const n = Math.ceil(seconds * SR),
    L = new Float32Array(n),
    R = new Float32Array(n),
    r = rng('track');
  const add = (at, len, fn, vol = 0.3, pan = 0) => {
    const s = Math.max(0, Math.round(at * SR)),
      m = Math.min(n - s, Math.round(len * SR)),
      l = vol * Math.min(1, 1 - pan),
      rr = vol * Math.min(1, 1 + pan);
    for (let i = 0; i < m; i++) {
      const v = fn(i / SR, i);
      L[s + i] += v * l;
      R[s + i] += v * rr;
    }
  };
  const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
  const noise = (cut, high = 0) => {
    let a = 0,
      b = 0;
    return () => {
      const w = r() * 2 - 1;
      a += (w - a) * cut;
      b += (a - b) * high;
      return high ? a - b : a;
    };
  };
  const k = {
    L,
    R,
    seconds,
    add,
    env,
    noise,
    hz,
    rand: r,
    // a plucked string: ukulele, guitar, muted guitar, depending on ring and tone
    pluck(at, note, { len = 1.2, vol = 0.3, ring = 0.994, tone = 0.5, pan = 0 } = {}) {
      const p = Math.round(SR / hz(note)),
        b = new Float32Array(p);
      let z = 0;
      for (let i = 0; i < p; i++) {
        z += (r() * 2 - 1 - z) * tone;
        b[i] = z;
      }
      let j = 0;
      add(
        at,
        len,
        (t) => {
          const v = b[j],
            nx = b[(j + 1) % p];
          b[j] = (v + nx) * 0.5 * ring;
          j = (j + 1) % p;
          return v * Math.min(1, t * 900) * (t > len - 0.05 ? (len - t) / 0.05 : 1) * 1.6;
        },
        vol,
        pan,
      );
    },
    // warm electric piano
    keys(at, note, { len = 1.6, vol = 0.2, pan = 0, bright = 1.4 } = {}) {
      const f = hz(note);
      add(
        at,
        len,
        (t) =>
          Math.sin(6.2832 * f * t + bright * Math.exp(-t * 5) * Math.sin(6.2832 * f * t)) *
          env(t, 0.004, len * 0.33) *
          (t > len - 0.05 ? (len - t) / 0.05 : 1),
        vol,
        pan,
      );
    },
    bell(at, note, { len = 1.4, vol = 0.15, pan = 0 } = {}) {
      const f = hz(note);
      add(
        at,
        len,
        (t) =>
          (Math.sin(6.2832 * f * t) +
            0.5 * Math.sin(6.2832 * f * 2.76 * t) * Math.exp(-t * 6) +
            0.25 * Math.sin(6.2832 * f * 5.4 * t) * Math.exp(-t * 12)) *
          env(t, 0.002, len * 0.25),
        vol,
        pan,
      );
    },
    square(at, note, { len = 0.16, vol = 0.1, duty = 0.5, pan = 0, slide = 0 } = {}) {
      const f = hz(note);
      let ph = 0;
      add(
        at,
        len,
        (t) => {
          ph += (f * (1 + slide * t)) / SR;
          return (ph % 1 < duty ? 1 : -1) * (t > len - 0.01 ? (len - t) / 0.01 : 1);
        },
        vol,
        pan,
      );
    },
    bass(at, note, { len = 0.4, vol = 0.35 } = {}) {
      const f = hz(note);
      add(
        at,
        len,
        (t) =>
          Math.tanh(1.5 * (Math.sin(6.2832 * f * t) + 0.25 * Math.sin(12.566 * f * t))) *
          env(t, 0.006, len * 0.5) *
          (t > len - 0.03 ? (len - t) / 0.03 : 1),
        vol,
      );
    },
    pad(at, notes, { len = 4, vol = 0.06, cut = 0.04 } = {}) {
      notes.forEach((q, i) => {
        const f = hz(q);
        let z = 0;
        add(
          at,
          len,
          (t) => {
            const s = ((f * t) % 1) * 2 - 1 + (((f * 1.006 * t) % 1) * 2 - 1);
            z += (s - z) * cut;
            return z * Math.min(1, t / 0.7) * Math.min(1, (len - t) / 0.7);
          },
          vol,
          (i % 2 ? 1 : -1) * 0.4,
        );
      });
    },
    kick(at, vol = 0.6) {
      add(
        at,
        0.3,
        (t) => Math.sin(6.2832 * (48 * t + (26 * (1 - Math.exp(-t * 32))) / 8)) * Math.exp(-t * 11) + (t < 0.004 ? 0.3 : 0),
        vol,
      );
    },
    snare(at, vol = 0.3) {
      const z = noise(0.7, 0.12);
      add(at, 0.2, (t) => z() * 1.6 * Math.exp(-t * 22) + Math.sin(6.2832 * 190 * t) * Math.exp(-t * 28) * 0.5, vol);
    },
    rim(at, vol = 0.2, pan = 0.2) {
      add(at, 0.05, (t) => (Math.sin(6.2832 * 1720 * t) + Math.sin(6.2832 * 480 * t)) * Math.exp(-t * 130), vol, pan);
    },
    hat(at, vol = 0.1, len = 0.05, pan = 0.25) {
      const z = noise(0.95, 0.75);
      add(at, len + 0.02, (t) => z() * 2 * Math.exp(-t / (len * 0.35)), vol, pan);
    },
    shaker(at, vol = 0.07, pan = -0.25) {
      const z = noise(0.8, 0.5);
      add(at, 0.09, (t) => z() * 2 * Math.sin(Math.min(1, t / 0.09) * 3.14), vol, pan);
    },
    clap(at, vol = 0.25) {
      const z = noise(0.6, 0.2);
      add(at, 0.2, (t) => z() * 2.2 * (t < 0.03 ? (Math.floor(t * 100) % 2 ? 0.4 : 1) : Math.exp(-(t - 0.03) * 24)), vol);
    },
  };
  return k;
}
