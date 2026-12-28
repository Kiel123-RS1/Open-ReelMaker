// Sound effects by name. Each one plays itself into a track at a time.
const n = (k, at, len, cut, high, shape, vol) => {
  const z = k.noise(cut, high);
  k.add(at, len, (t) => z() * 2.2 * shape(t), vol);
};
const hit = (d) => (t) => Math.exp(-t * d),
  bump = (len) => (t) => Math.sin(Math.min(1, t / len) * Math.PI);
const strokes = (len, rate, d) => (t) =>
  Math.abs(Math.sin(t * rate)) ** 1.6 * (0.6 + 0.4 * Math.sin(t * 31)) * Math.min(1, (len - t) * d);
export const effects = {
  none() {},
  slap: (k, t) => {
    n(k, t, 0.12, 0.45, 0.05, hit(38), 0.5);
    k.add(t, 0.09, (q) => Math.sin(6.28 * 120 * q) * Math.exp(-q * 45), 0.5);
  },
  paper: (k, t) => n(k, t, 0.22, 0.75, 0.35, (q) => bump(0.22)(q) * (0.5 + 0.5 * Math.sin(q * 170)), 0.26),
  page: (k, t) => {
    n(k, t, 0.26, 0.6, 0.3, (q) => bump(0.26)(q) ** 2, 0.34);
    n(k, t + 0.2, 0.05, 0.5, 0.1, hit(70), 0.24);
  },
  rip: (k, t) => n(k, t, 0.3, 0.9, 0.5, (q) => (k.rand() > 0.45 ? 1 : 0.2) * bump(0.3)(q), 0.34),
  marker: (k, t) => {
    n(k, t, 0.34, 0.5, 0.28, strokes(0.34, 19, 12), 0.2);
  },
  chalk: (k, t) => {
    for (let i = 0; i < 4; i++) {
      n(k, t + i * 0.085, 0.06, 0.85, 0.55, hit(34), 0.24);
      k.add(t + i * 0.085, 0.012, (q) => Math.sin(6.28 * 2100 * q) * (1 - q / 0.012), 0.12);
    }
  },
  pen: (k, t) => n(k, t, 0.24, 0.8, 0.6, strokes(0.24, 26, 14), 0.13),
  scratch: (k, t) => {
    n(k, t, 0.12, 0.6, 0.35, bump(0.12), 0.34);
    n(k, t + 0.11, 0.13, 0.6, 0.35, bump(0.13), 0.34);
  },
  wipe: (k, t) => n(k, t, 0.36, 0.22, 0.04, bump(0.36), 0.3),
  print: (k, t) => {
    for (let i = 0; i < 7; i++) {
      n(k, t + i * 0.036, 0.022, 0.7, 0.3, () => 1, 0.15);
      k.add(t + i * 0.036, 0.022, (q) => Math.sign(Math.sin(6.28 * 215 * q)), 0.05);
    }
  },
  thud: (k, t) => {
    k.add(t, 0.32, (q) => Math.sin(6.28 * (54 * q + 5 * (1 - Math.exp(-q * 30)))) * Math.exp(-q * 11), 0.85);
    n(k, t, 0.05, 0.3, 0.02, hit(60), 0.35);
  },
  stamp: (k, t) => {
    k.add(t, 0.16, (q) => Math.sin(6.28 * 88 * q) * Math.exp(-q * 24), 0.7);
    n(k, t, 0.07, 0.35, 0.05, hit(55), 0.5);
  },
  bell: (k, t) => k.bell(t, 'E6', { len: 0.9, vol: 0.2 }),
  tick: (k, t) => k.rim(t, 0.16, 0),
  click: (k, t) => {
    k.rim(t, 0.2, 0);
    n(k, t, 0.02, 0.8, 0.3, hit(150), 0.2);
  },
  pop: (k, t) => k.add(t, 0.09, (q) => Math.sin(6.28 * (420 * q + 2600 * q * q)) * Math.exp(-q * 34), 0.42),
  boing: (k, t) => {
    let ph = 0;
    k.add(
      t,
      0.42,
      (q) => {
        ph += (185 + 70 * Math.sin(q * 46) * Math.exp(-q * 6)) / 48000;
        return Math.sin(6.28 * ph) * Math.exp(-q * 6.5) + 0.3 * Math.sin(12.57 * ph) * Math.exp(-q * 9);
      },
      0.4,
    );
  },
  send: (k, t) => k.add(t, 0.11, (q) => Math.sin(6.28 * (620 * q + 2400 * q * q)) * Math.exp(-q * 26), 0.26),
  keys: (k, t) => {
    for (let i = 0; i < 5; i++) {
      const at = t + i * 0.07 + k.rand() * 0.02;
      n(k, at, 0.03, 0.55, 0.2, hit(120), 0.28);
      k.add(at, 0.02, (q) => Math.sin(6.28 * 310 * q) * Math.exp(-q * 160), 0.2);
    }
  },
  typewriter: (k, t) => {
    for (let i = 0; i < 5; i++) {
      const at = t + i * 0.075;
      n(k, at, 0.035, 0.75, 0.3, hit(105), 0.34);
      k.add(at, 0.03, (q) => Math.sin(6.28 * 1450 * q) * Math.exp(-q * 170), 0.14);
    }
  },
  press: (k, t) => {
    effects.stamp(k, t);
    n(k, t + 0.07, 0.3, 0.3, 0.06, bump(0.3), 0.24);
  },
  beep: (k, t) => k.square(t, 'A5', { len: 0.09, vol: 0.06 }),
  blip: (k, t) => k.square(t, 'E5', { len: 0.06, vol: 0.08, duty: 0.25 }),
  coin: (k, t) => {
    k.square(t, 'B5', { len: 0.07, vol: 0.08 });
    k.square(t + 0.07, 'E6', { len: 0.26, vol: 0.07 });
  },
  hurt: (k, t) => k.square(t, 'C4', { len: 0.26, vol: 0.1, slide: -2.6 }),
  buzzer: (k, t) =>
    k.add(
      t,
      0.3,
      (q) => (Math.sign(Math.sin(6.28 * 233 * q)) + Math.sign(Math.sin(6.28 * 311 * q))) * 0.5 * Math.min(1, (0.3 - q) * 40),
      0.12,
    ),
  crowd: (k, t) => n(k, t, 1.2, 0.2, 0.05, (q) => Math.min(1, q * 7) * Math.exp(-q * 2.2) * (0.8 + 0.2 * Math.sin(q * 60)), 0.32),
  plate: (k, t) => {
    k.bell(t, 'G6', { len: 0.3, vol: 0.07 });
    k.bell(t + 0.004, 'C#7', { len: 0.22, vol: 0.05 });
    n(k, t, 0.04, 0.4, 0.08, hit(80), 0.3);
  },
  tape: (k, t) => {
    n(k, t, 0.2, 0.5, 0.15, (q) => (Math.floor(q * 60) % 3 ? 1 : 0.2) * bump(0.2)(q), 0.26);
    k.rim(t + 0.02, 0.2, 0);
  },
};
