// Puts the voice, the music and the effects together, with the voice always on top.
import { track, SR } from './instruments.js';
import { effects } from './effects.js';
import { music } from '../pieces.js';

const resample = (a, from) => {
  const n = Math.floor((a.length * SR) / from),
    o = new Float32Array(n),
    k = from / SR;
  for (let i = 0; i < n; i++) {
    const p = i * k,
      j = Math.floor(p),
      f = p - j,
      y0 = a[j - 1] ?? 0,
      y1 = a[j] ?? 0,
      y2 = a[j + 1] ?? 0,
      y3 = a[j + 2] ?? 0;
    o[i] = y1 + 0.5 * f * (y2 - y0 + f * (2 * y0 - 5 * y1 + 4 * y2 - y3 + f * (3 * (y1 - y2) + y3 - y0)));
  }
  return o;
};
const rms = (a) => {
  let e = 0,
    n = 0;
  for (const v of a)
    if (Math.abs(v) > 0.004) {
      e += v * v;
      n++;
    }
  return Math.sqrt(e / (n || 1));
};

export function voiceTrack(tl) {
  const out = new Float32Array(Math.ceil(tl.duration * SR));
  for (const s of tl.scenes)
    if (s.line) {
      const cut = s.line.audio.subarray(Math.round(s.line.from * s.line.rate), Math.round(s.line.to * s.line.rate)),
        a = resample(cut, s.line.rate),
        gain = 0.16 / rms(a),
        at = Math.round(s.line.at * SR),
        ease = SR * 0.012;
      for (let i = 0; i < a.length && at + i < out.length; i++)
        out[at + i] += a[i] * gain * Math.min(1, i / ease, (a.length - i) / ease);
    }
  return out;
}
export function musicTrack(name, seconds) {
  const m = music[name],
    out = track(seconds);
  if (!m) return out;
  const beat = 60 / m.bpm,
    len = m.bars * 4 * beat,
    loop = track(len + 2.5);
  m.play(loop, (n) => n * beat);
  const n = Math.round(len * SR);
  for (const c of ['L', 'R'])
    for (let i = 0; i < out[c].length; i++) for (let k = i % n; k < loop[c].length && k <= i; k += n) out[c][i] += loop[c][k]; // let the tails ring over into the next round
  return out;
}
export function effectsTrack(tl, style) {
  const k = track(tl.duration),
    play = (name, at, v = 1) => {
      if (!effects[name] || name === 'none') return;
      const l = k.L,
        tmp = track(2);
      effects[name](tmp, 0.0);
      const s = Math.round(at * SR);
      for (let i = 0; i < tmp.L.length && s + i < l.length; i++) {
        k.L[s + i] += tmp.L[i] * v;
        k.R[s + i] += tmp.R[i] * v;
      }
    };
  for (const s of tl.scenes) {
    if (s.i) play(style.sounds?.scene, s.start, 0.8);
    s.blocks?.forEach((b, i) => {
      if (i || (s.i && !style.sounds?.scene)) play(style.sounds?.[b.kind], s.start + b.at + 0.02);
    });
    const no = s.blocks?.find((b) => b.kind === 'no'),
      yes = s.blocks?.find((b) => b.kind === 'yes');
    if (no && yes) play(style.sounds?.cross, s.start + yes.at + 0.06, 0.8);
  }
  return k;
}
// levels are relative to the voice; music dips while someone is talking and lifts a little at the end
export function mix(tl, style, reel) {
  const v = voiceTrack(tl),
    m = musicTrack(reel.music ?? style.music, tl.duration),
    f = effectsTrack(tl, style),
    n = v.length,
    L = new Float32Array(n),
    R = new Float32Array(n);
  const loud = rms(m.L) || 1,
    mv = (0.03 * (reel.musicVolume ?? 1)) / loud;
  let env = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(v[i]);
    env = a > env ? env + (a - env) * 0.002 : env * 0.99993;
    const duck = 1.7 - Math.min(1, env * 9) * 0.9,
      fade = Math.min(1, i / (SR * 0.05), (n - i) / (SR * 0.9));
    L[i] = v[i] + m.L[i] * mv * duck * fade + f.L[i] * 0.42;
    R[i] = v[i] + m.R[i] * mv * duck * fade + f.R[i] * 0.42;
  }
  return { L, R, voice: v, music: m, effects: f, rate: SR };
}
export function wav(channels, rate) {
  const n = channels[0].length,
    c = channels.length,
    b = Buffer.alloc(44 + n * c * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * c * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(c, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * c * 2, 28);
  b.writeUInt16LE(c * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * c * 2, 40);
  for (let i = 0, p = 44; i < n; i++)
    for (let j = 0; j < c; j++, p += 2) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[j][i])) * 32767), p);
  return b;
}
