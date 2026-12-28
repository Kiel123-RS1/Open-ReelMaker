// The person's own photos and clips. Clips are unpacked to pictures once, then read frame by frame.
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { loadImage } from '@napi-rs/canvas';
import { ffmpeg } from './ffmpeg.js';
import { ROOT, HOME } from './home.js';
export const MEDIA = process.env.OPEN_REELMAKER_MEDIA ?? path.join(ROOT, 'media');
const PHOTO = /\.(jpe?g|png|webp)$/i,
  CLIP = /\.(mp4|mov|m4v|webm)$/i;
export const listMedia = () =>
  existsSync(MEDIA)
    ? readdirSync(MEDIA)
        .filter((f) => PHOTO.test(f) || CLIP.test(f))
        .sort()
    : [];

export async function openMedia(names) {
  const out = {};
  for (const name of new Set(names.filter(Boolean))) {
    const f = path.join(MEDIA, path.basename(name));
    if (!existsSync(f)) throw new Error(`"${name}" isn't in the media folder.`);
    if (PHOTO.test(f)) {
      const img = await loadImage(f);
      out[name] = Object.assign(() => img, { ready: async () => {} });
      continue;
    }
    const dir = path.join(HOME, 'cache', 'clips', `${path.parse(f).name}-${statSync(f).size}`);
    if (!existsSync(path.join(dir, '00001.jpg'))) {
      mkdirSync(dir, { recursive: true });
      await ffmpeg([
        '-y',
        '-t',
        '30',
        '-i',
        f,
        '-an',
        '-vf',
        'fps=30,scale=1080:1920:force_original_aspect_ratio=increase',
        '-q:v',
        '3',
        path.join(dir, '%05d.jpg'),
      ]);
    }
    const frames = readdirSync(dir).sort(),
      kept = new Map(),
      at = (t) => Math.max(0, Math.floor(t * 30) % frames.length);
    out[name] = Object.assign((t) => kept.get(at(t)) ?? [...kept.values()].at(-1), {
      ready: async (t) => {
        const i = at(t);
        if (!kept.has(i)) {
          kept.set(i, await loadImage(path.join(dir, frames[i])));
          if (kept.size > 4) kept.delete(kept.keys().next().value);
        }
      },
    });
  }
  return out;
}
