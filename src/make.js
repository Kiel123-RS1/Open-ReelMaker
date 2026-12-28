// Makes one finished reel from a script: voice, timing, pictures, sound, checks.
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { styles } from './pieces.js';
import { speakLines, quickLines } from './voice/speak.js';
import { buildTimeline, captionChunks, FPS } from './timeline.js';
import { prepare, drawFrame } from './draw/stage.js';
import { mix, wav } from './sound/mix.js';
import { ffmpeg } from './ffmpeg.js';
import { openMedia, giveClips } from './media.js';
import { checkReel } from './check.js';

const stamp = (t) => {
  const ms = Math.round(t * 1000),
    p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
export const subtitles = (tl) =>
  tl.scenes
    .flatMap((s) =>
      captionChunks(s, 32).map((c) => [
        s.start + c.start,
        s.start + Math.min(c.until, c.end + 0.4),
        c.words.map((w) => w.text).join(' '),
      ]),
    )
    .map(([a, b, t], i) => `${i + 1}\n${stamp(a)} --> ${stamp(b)}\n${t}\n`)
    .join('\n');
export const fingerprint = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

// Everything up to the pictures. Also used for quick previews.
export async function plan(reel, dir, onStep, quick = false) {
  if (styles[reel.style]?.needsMedia) reel = giveClips(reel);
  const style = styles[reel.style] ?? Object.values(styles)[0],
    lines = quick ? quickLines(reel) : await speakLines(reel, style, path.join(dir, 'voice'), onStep),
    tl = buildTimeline(reel.scenes, lines);
  const media = await openMedia([
    ...reel.scenes.flatMap((s) => [s.show?.file, styles[reel.style]?.needsMedia && s.clip]),
    ...(reel.media ?? []),
  ]);
  return { ...prepare(reel, tl, media), lines };
}
export async function still(p, t) {
  const f = Math.min(p.timeline.frames - 1, Math.max(0, Math.round(t * FPS)));
  await loadFor(p, f);
  return drawFrame(p, f);
}
async function loadFor(p, f) {
  const all = Object.values(p.media);
  if (!all.length) return;
  const t = f / FPS,
    s = p.timeline.scenes.findLast((q) => t >= q.start - 1e-6) ?? p.timeline.scenes[0],
    step = p.style.step ?? 30;
  await Promise.all(all.flatMap((m) => [m.ready(t - s.start), m.ready(Math.floor((t - s.start) * step + 1e-6) / step)]));
}

async function film(p, file, sound, onStep, extra = []) {
  const { frames } = p.timeline;
  await ffmpeg(
    [
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1080x1920',
      '-r',
      String(FPS),
      '-i',
      '-',
      ...(sound ? ['-i', sound] : []),
      '-map',
      '0:v',
      ...(sound ? ['-map', '1:a'] : []),
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      process.env.OPEN_REELMAKER_PRESET ?? 'medium',
      '-crf',
      '18',
      '-maxrate',
      '12M',
      '-bufsize',
      '24M',
      '-g',
      '60',
      '-bf',
      '2',
      '-flags',
      '+cgop',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      ...(sound ? ['-c:a', 'aac', '-b:a', '128k', '-ar', '48000'] : []),
      '-movflags',
      '+faststart',
      '-use_editlist',
      '0',
      ...extra,
      file,
    ],
    {
      feed: async (write) => {
        for (let f = 0; f < frames; f++) {
          await loadFor(p, f);
          const w = write(Buffer.from(drawFrame(p, f).data()));
          if (w) await w;
          if (f % 15 === 0) {
            onStep(f / frames);
            await new Promise((r) => setImmediate(r));
          }
        }
      },
    },
  );
}
// Brings the finished mix to the loudness Instagram plays at, without squashing it.
async function level(src, dst) {
  const { err } = await ffmpeg(['-i', src, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']),
    m = JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1));
  await ffmpeg([
    '-y',
    '-i',
    src,
    '-af',
    `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,
    '-ar',
    '48000',
    dst,
  ]);
  return +m.input_i;
}

// A moment in the first scene when everything has landed, the camera isn't on someone's face and nobody is blinking.
function coverTime(p) {
  const s = p.timeline.scenes[0],
    ready = Math.max(...s.blocks.map((b) => b.at), 0) + 0.3,
    blinks = (t) => (p.style.host ? ['tala', 'ben', 'mingming'].some((n) => (t + n.length * 0.7) % 3.1 < 0.14) : false);
  for (let t = s.end - 0.15; t > Math.min(ready, s.end - 0.2); t -= 1 / 15) {
    const shot = s.shots.findLast((q) => t - s.start >= q.at) ?? s.shots[0];
    if (!shot.talk && !blinks(t)) return +t.toFixed(3);
  }
  return Math.max(0.5, s.end - 0.2);
}

export async function makeReel(reel, dir, onStep = () => {}) {
  mkdirSync(dir, { recursive: true });
  const at = (n) => path.join(dir, n),
    t0 = Date.now();
  onStep('voice', 0);
  const p = await plan(reel, dir, (v) => onStep('voice', v)),
    tl = p.timeline;
  onStep('sound', 0);
  const m = mix(tl, p.style, reel);
  writeFileSync(at('mix.wav'), wav([m.L, m.R], m.rate));
  writeFileSync(at('voice.wav'), wav([m.voice], m.rate));
  await level(at('mix.wav'), at('sound.wav'));
  rmSync(at('mix.wav'));
  onStep('picture', 0);
  await film(p, at('reel.mp4'), at('sound.wav'), (v) => onStep('picture', v));
  // the cover is a real moment from the video, so what you approve is what people see
  const coverAt = Math.min(tl.duration - 0.1, reel.coverAt ?? coverTime(p));
  writeFileSync(at('cover.jpg'), (await still(p, coverAt)).toBuffer('image/jpeg', 92));
  writeFileSync(at('captions.srt'), subtitles(tl));
  onStep('checks', 0);
  const checks = await checkReel(reel, p, m, at('reel.mp4'));
  return {
    duration: tl.duration,
    coverAt,
    cuts: tl.scenes.map((s) => [+s.start.toFixed(3), +s.end.toFixed(3)]),
    checks,
    made: Date.now(),
    took: Math.round((Date.now() - t0) / 1000),
    fingerprint: fingerprint(at('reel.mp4')),
  };
}
// For finishing by hand in Premiere Pro, After Effects or anything else: the same reel in separate parts.
export async function editorPack(reel, dir, onStep = () => {}) {
  const out = path.join(dir, 'editor-pack');
  mkdirSync(out, { recursive: true });
  const p = await plan({ ...reel, captions: false }, dir),
    m = mix(p.timeline, p.style, reel);
  await film(p, path.join(out, 'picture without captions.mp4'), null, onStep);
  for (const [n, c] of [
    ['voice', [m.voice]],
    ['music', [m.music.L, m.music.R]],
    ['effects', [m.effects.L, m.effects.R]],
  ])
    writeFileSync(path.join(out, `${n}.wav`), wav(c, m.rate));
  writeFileSync(path.join(out, 'captions.srt'), subtitles(p.timeline));
  writeFileSync(
    path.join(out, 'cuts.csv'),
    'scene,type,start,end,line\n' +
      p.timeline.scenes
        .map((s) => `${s.i + 1},${s.type},${s.start.toFixed(3)},${s.end.toFixed(3)},"${s.say.replace(/"/g, '""')}"`)
        .join('\n') +
      '\n',
  );
  return out;
}
// One picture per scene, near its end, when everything in it has landed.
export async function sceneStills(reel, dir, only) {
  const p = await plan(reel, dir, undefined, true),
    out = [];
  for (const s of p.timeline.scenes) {
    if (only != null && only !== s.i) continue;
    const late = s.end - Math.min(0.3, s.d * 0.2),
      word = s.words.at(-1); // a chosen caption style is gone once the last word is
    out.push(
      (await still(p, reel.captionStyle && word ? Math.min(late, s.start + word.end - 0.06) : late)).toBuffer('image/jpeg', 82),
    );
  }
  return out;
}
