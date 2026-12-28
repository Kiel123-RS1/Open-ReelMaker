// Fetches the voice once and keeps it on this computer (about 205 MB).
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import path from 'node:path';
import { HOME } from '../home.js';

const BASE = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/';
const FILES = {
  model: ['kokoro-v1.0.fp16.onnx', 177464787, 'c1610a859f3bdea01107e73e50100685af38fff88f5cd8e5c56df109ec880204'],
  voices: ['voices-v1.0.bin', 28214398, 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d'],
};
export const voiceDir = () => process.env.OPEN_REELMAKER_VOICES ?? path.join(HOME, 'voices');
export const haveVoice = () => Object.values(FILES).every(([f]) => existsSync(path.join(voiceDir(), f)));

let going;
export function voiceFiles(onProgress = () => {}) {
  return (going ??= get(onProgress).catch((e) => {
    going = null;
    throw e;
  }));
}
async function get(onProgress) {
  const dir = voiceDir(),
    out = {},
    total = Object.values(FILES).reduce((a, f) => a + f[1], 0);
  await mkdir(dir, { recursive: true });
  let done = 0;
  for (const [key, [name, size, sum]] of Object.entries(FILES)) {
    const to = (out[key] = path.join(dir, name));
    if (existsSync(to)) {
      done += size;
      continue;
    }
    const res = await fetch(BASE + name).catch(() => null);
    if (!res?.ok) throw new Error("Couldn't download the voice. Check your internet connection and try again.");
    const hash = createHash('sha256'),
      part = to + '.part',
      file = createWriteStream(part);
    for await (const chunk of Readable.fromWeb(res.body)) {
      hash.update(chunk);
      done += chunk.length;
      onProgress(done / total);
      if (!file.write(chunk)) await new Promise((r) => file.once('drain', r));
    }
    await new Promise((r, j) => file.end((e) => (e ? j(e) : r())));
    if (hash.digest('hex') !== sum) {
      await rm(part);
      throw new Error('The voice download was damaged. Try again.');
    }
    await rename(part, to);
  }
  return out;
}
